import { afterAll, describe, expect, it } from 'bun:test';
import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { format } from 'prettier';
import { createDesignSystem, toCss, toTailwind } from '../src/index.js';
import { toShadcn } from '../src/shadcn.js';
import { run } from '../src/cli/run.js';

const root = mkdtempSync(join(tmpdir(), 'themeform-test-'));
let count = 0;

afterAll(() => {
  rmSync(root, { recursive: true, force: true });
});

interface Result {
  readonly code: number;
  readonly out: string;
  readonly err: string;
}

interface Project {
  readonly path: (name: string) => string;
  readonly read: (name: string) => string;
  readonly put: (name: string, text: string) => void;
  readonly run: (...argv: string[]) => Promise<Result>;
}

/** A new directory each time, because a runtime loads the same config file only once. */
function project(files: Readonly<Record<string, string>> = {}): Project {
  const cwd = join(root, String(count++));
  const path = (name: string): string => join(cwd, name);
  const put = (name: string, text: string): void => {
    mkdirSync(dirname(path(name)), { recursive: true });
    writeFileSync(path(name), text);
  };

  mkdirSync(cwd);

  for (const [name, text] of Object.entries(files)) {
    put(name, text);
  }

  return {
    path,
    put,
    read: (name) => readFileSync(path(name), 'utf8'),
    run: async (...argv) => {
      const out: string[] = [];
      const err: string[] = [];
      const code = await run(argv, { cwd, out: (t) => out.push(t), err: (t) => err.push(t) });

      return { code, out: out.join('\n'), err: err.join('\n') };
    },
  };
}

const config = (fields: string, primary = '#2563eb'): Record<string, string> => ({
  'themeform.config.ts': `export default { brand: { primary: '${primary}' }, ${fields} };`,
});
const CSS = config(`outputs: [{ format: 'css', path: 'styles/theme.css' }]`);

describe('usage', () => {
  it('prints help and the version', async () => {
    const { run: cli } = project();

    expect((await cli('--help')).out).toContain('Usage: themeform');
    expect((await cli('-v')).out).toMatch(/^\d+\.\d+\.\d+/);
  });

  it.each([
    [[], 'missing command'],
    [['bogus'], "unknown command 'bogus'"],
    [['toString'], "unknown command 'toString'"],
    [['check', '--bogus'], '--bogus'],
    [['check', '--force'], "'check' does not take --force"],
    [['generate', 'extra'], "unexpected argument 'extra'"],
    [['generate'], 'themeform init'],
    [['generate', '-c', 'nope.ts'], 'does not exist'],
  ])('%p fails with exit code 2', async (argv: string[], message: string) => {
    const { code, err } = await project().run(...argv);

    expect(code).toBe(2);
    expect(err).toContain(message);
  });
});

describe('configuration', () => {
  it.each([
    [`outputs: []`, 'outputs must list at least one file'],
    [`outputs: [{ format: 'scss', path: 'a.css' }]`, 'outputs[0].format must be'],
    [`outputs: [{ format: 'css' }]`, 'outputs[0].path'],
    [`outputs: [{ format: 'css', path: 'package.json' }]`, 'ends in .css'],
    [
      `outputs: [{ format: 'css', path: 'a.css', style: 'nova' }]`,
      'unknown option outputs[0].style',
    ],
    [`outputs: [{ format: 'shadcn', path: 'a.css', style: 'neo' }]`, 'style must be'],
    [
      `outputs: [{ format: 'css', path: 'a.css' }, { format: 'css', path: './A.css' }]`,
      'two outputs',
    ],
    [
      `outputs: [{ format: 'css', path: 'a.css' }], apearance: 'neutral'`,
      'unknown option apearance',
    ],
  ])('rejects %p and writes nothing', async (fields: string, message: string) => {
    const it = project(config(fields));
    const { code, err } = await it.run('generate');

    expect(code).toBe(2);
    expect(err).toContain(message);
    expect(existsSync(it.path('a.css'))).toBe(false);
  });

  it.each([
    ['export default [];', 'outputs must list'],
    ['export default () => ({});', 'must export a configuration object'],
    ['export const a = 1;', 'must export a configuration object'],
    ["throw new Error('boom');", 'boom'],
  ])('rejects the module %p', async (text: string, message: string) => {
    const { code, err } = await project({ 'themeform.config.mjs': text }).run('generate');

    expect(code).toBe(2);
    expect(err).toContain(message);
  });

  it('accepts a promise, and resolves paths from the configuration file', async () => {
    const it = project({
      'design/my.config.mjs': `export default Promise.resolve({ brand: { primary: '#2563eb' }, outputs: [{ format: 'css', path: '../out/theme.css' }] });`,
    });

    expect((await it.run('generate', '--config', 'design/my.config.mjs')).code).toBe(0);
    expect(existsSync(it.path('out/theme.css'))).toBe(true);
  });

  it('asks which file to use when there are several', async () => {
    const it = project({ ...CSS, 'themeform.config.mjs': 'export default {};' });

    expect((await it.run('generate')).err).toContain('several');
  });
});

describe('generate and check', () => {
  it('writes what the library returns, then has nothing to do', async () => {
    const it = project(CSS);

    expect((await it.run('check')).err).toContain('styles/theme.css does not exist');
    expect(existsSync(it.path('styles'))).toBe(false);
    expect((await it.run('generate')).out).toContain('styles/theme.css');

    const text = it.read('styles/theme.css');
    const { mtimeMs } = statSync(it.path('styles/theme.css'));

    expect(text.startsWith('/* Generated by Themeform.')).toBe(true);
    expect(text.endsWith(toCss(createDesignSystem({ brand: { primary: '#2563eb' } })))).toBe(true);
    expect((await it.run('generate')).out).toContain('unchanged');
    expect(statSync(it.path('styles/theme.css')).mtimeMs).toBe(mtimeMs);
    expect((await it.run('check')).code).toBe(0);
    expect(readdirSync(it.path('styles'))).toEqual(['theme.css']);
  });

  it('tells an old file from a reformatted one, and ignores line endings', async () => {
    const it = project(CSS);

    await it.run('generate');

    const text = it.read('styles/theme.css');

    it.put('styles/theme.css', text.replaceAll('\n', '\r\n'));
    expect((await it.run('check')).code).toBe(0);

    it.put('styles/theme.css', text.replaceAll('  --', '\t--'));

    const reformatted = await it.run('check');

    expect(reformatted.code).toBe(1);
    expect(reformatted.err).toContain('was reformatted');

    it.put('styles/theme.css', text.replace('#2563eb', '#2563ec'));

    const stale = await it.run('check');

    expect(stale.code).toBe(1);
    expect(stale.err).toContain('is out of date');
  });

  it('writes nothing when any target belongs to someone else', async () => {
    const it = project({
      ...config(
        `outputs: [{ format: 'css', path: 'new.css' }, { format: 'css', path: 'own.css' }]`,
      ),
      'own.css': 'body {}\n',
    });
    const refused = await it.run('generate');

    expect(refused.code).toBe(2);
    expect(refused.err).toContain('own.css exists and was not written by Themeform');
    expect(existsSync(it.path('new.css'))).toBe(false);
    expect(it.read('own.css')).toBe('body {}\n');
    expect((await it.run('generate', '--force')).code).toBe(0);
    expect((await it.run('check')).code).toBe(0);
  });

  it('writes through a link instead of replacing it', async () => {
    const it = project({
      ...config(`outputs: [{ format: 'css', path: 'link.css' }]`),
      'real.css': '',
    });

    symlinkSync(it.path('real.css'), it.path('link.css'));

    expect((await it.run('generate')).code).toBe(0);
    expect(lstatSync(it.path('link.css')).isSymbolicLink()).toBe(true);
    expect(it.read('real.css')).toContain('--tf-primary-solid');
  });

  it('does not mistake a file that mentions Themeform for its own', async () => {
    const mine = '/* My styles. theme.css is Generated by Themeform. */\n';
    const it = project({
      ...config(`outputs: [{ format: 'css', path: 'main.css' }]`),
      'main.css': mine,
    });

    expect((await it.run('generate')).code).toBe(2);
    expect(it.read('main.css')).toBe(mine);
    expect((await it.run('check')).err).not.toContain('Run "themeform generate"');
  });

  it('refuses two outputs that lead to one file', async () => {
    const it = project(
      config(`outputs: [{ format: 'css', path: 'r/a.css' }, { format: 'css', path: 'l/a.css' }]`),
    );

    mkdirSync(it.path('r'));
    symlinkSync(it.path('r'), it.path('l'));

    expect((await it.run('generate')).err).toContain('two outputs');
  });

  it('replaces nothing when one file cannot be written, and keeps permissions', async () => {
    const it = project({
      ...config(`outputs: [{ format: 'css', path: 'a.css' }, { format: 'css', path: 'b.css' }]`),
      'a.css': '',
      'b.css': '',
    });

    chmodSync(it.path('a.css'), 0o666);
    chmodSync(it.path('b.css'), 0o444);

    expect((await it.run('generate')).code).toBe(2);
    expect(it.read('a.css')).toBe('');
    expect(readdirSync(it.path('.')).toSorted()).toEqual(['a.css', 'b.css', 'themeform.config.ts']);

    chmodSync(it.path('b.css'), 0o644);

    expect((await it.run('generate')).code).toBe(0);
    expect(statSync(it.path('a.css')).mode & 0o777).toBe(0o666);
  });

  it('writes to the target of a link that leads nowhere yet', async () => {
    const it = project(config(`outputs: [{ format: 'css', path: 'link.css' }]`));

    symlinkSync('later/real.css', it.path('link.css'));

    expect((await it.run('generate')).code).toBe(0);
    expect(it.read('later/real.css')).toContain('--tf-primary-solid');
  });

  it('reports contrast problems, and fails on them only with --strict', async () => {
    const it = project(
      config(`outputs: [{ format: 'shadcn', path: 'theme.css', style: 'nova' }]`, '#a6d00b'),
    );
    const generated = await it.run('generate');

    expect(generated.code).toBe(0);
    expect(generated.err).toContain('below WCAG AA');
    expect(generated.err).toContain("primary: 'readable' avoids them");

    const checked = await it.run('check');

    expect(checked.code).toBe(0);
    expect(checked.err).toContain('light link.text: primary on background');
    expect((await it.run('check', '--strict')).code).toBe(1);
  });

  it.each(['shadcn', 'spartan'])('passes --strict when nothing is wrong: %s', async (format) => {
    const it = project(
      config(
        `outputs: [{ format: '${format}', path: 'a.css', style: 'nova', primary: 'readable' }]`,
      ),
    );

    await it.run('generate');

    const { code, err } = await it.run('check', '--strict');

    expect(err).toBe('');
    expect(code).toBe(0);
  });
});

describe('init', () => {
  const start = async (files: Record<string, string>, ...argv: string[]): Promise<string> => {
    const it = project(files);
    const { code } = await it.run('init', ...argv);
    const name = readdirSync(it.path('.')).find((file) => file.startsWith('themeform.config'));

    expect(code).toBe(0);

    return `${name}\n${it.read(name as string)}`;
  };

  it('chooses the output from the project', async () => {
    const esm = '"type": "module"';
    const shadcn = await start({
      'package.json': `{ ${esm} }`,
      'components.json': '{ "style": "base-luma", "tailwind": { "css": "./app/globals.css" } }',
    });

    expect(shadcn).toContain('themeform.config.ts\n');
    expect(shadcn).toContain("{ format: 'shadcn', path: 'app/theme.css', style: 'luma' }");

    const tailwind = await start({
      'package.json': `{ ${esm}, "devDependencies": { "tailwindcss": "^4.1.0" } }`,
      'src/a': '',
    });

    expect(tailwind).toContain("{ format: 'tailwind', path: 'src/theme.css' }");

    const spartan = await start({
      'package.json': `{ "dependencies": { "@spartan-ng/brain": "^1.11.3" } }`,
      'components.json': '{ "componentsPath": "libs/ui", "style": "luma" }',
      'src/styles.css': '',
    });

    expect(spartan).toContain("{ format: 'spartan', path: 'src/theme.css', style: 'luma' }");

    // Both kits installed, and no style: the Spartan CLI reads that as vega.
    const both = await start({
      'package.json': `{ "devDependencies": { "@spartan-ng/cli": "^1.11.3", "shadcn": "^4.0.0", "tailwindcss": "^4.1.0" } }`,
      'components.json': '{ "componentsPath": "libs/ui" }',
    });

    expect(both).toContain("{ format: 'spartan', path: 'theme.css', style: 'vega' }");

    const oldSpartan = await start({
      'package.json': `{ "dependencies": { "@spartan-ng/brain": "^0.0.1", "tailwindcss": "^3.4.0" } }`,
    });

    expect(oldSpartan).toContain("{ format: 'css', path: 'theme.css' }");

    const old = await start({
      'package.json': `{ "dependencies": { "tailwindcss": "^3.4.0" } }`,
      'components.json': '{ "style": "default" }',
    });

    // Tailwind CSS 3 is not supported, and .mts works in a CommonJS package.
    expect(old).toContain('themeform.config.mts\n');
    expect(old).toContain("{ format: 'css', path: 'theme.css' }");
  });

  it('says when it cannot tell the style', async () => {
    for (const manifest of ['{ "dependencies": { "@spartan-ng/brain": "^1.11.3" } }', '{}']) {
      const { out } = await project({
        'package.json': manifest,
        'components.json': '{ "style": "custom" }',
      }).run('init');

      expect(out).toContain('names no style that Themeform knows');
    }
  });

  it('takes a color, with or without #, and refuses anything else', async () => {
    expect(await start({}, 'A6D00B')).toContain("primary: '#a6d00b'");
    expect(await start({}, '#fff')).toContain("primary: '#ffffff'");
    expect((await project().run('init', 'red')).code).toBe(2);
  });

  it('never replaces a configuration', async () => {
    const it = project(CSS);

    expect((await it.run('init')).code).toBe(2);
    expect(readdirSync(it.path('.'))).toEqual(['themeform.config.ts']);
  });
});

describe('preview', () => {
  it('writes one page without scripts or requests', async () => {
    const it = project({ ...CSS, 'node_modules/a': '', 'mine.html': '<p>mine</p>' });

    expect((await it.run('preview')).code).toBe(0);

    const html = it.read('node_modules/.cache/themeform/preview.html');

    expect(html).toContain("default-src 'none'");
    expect(/<script|src=|url\(|https?:/.test(html)).toBe(false);
    expect((await it.run('preview')).code).toBe(0);
    expect((await it.run('preview', '--out', 'mine.html')).code).toBe(2);
    expect((await it.run('preview', '--out', 'theme.css', '--force')).code).toBe(2);
    expect(it.read('mine.html')).toBe('<p>mine</p>');
  });
});

describe('formatting', () => {
  it('survives Prettier, so a format step does not break the check', async () => {
    const system = createDesignSystem({
      brand: { primary: '#facc15' },
      colors: { 'deep-ocean': '#0891b2' },
    });

    for (const css of [toCss(system), toTailwind(system), toShadcn(system)]) {
      for (const singleQuote of [true, false]) {
        expect(await format(css, { parser: 'css', singleQuote })).toBe(css);
      }
    }
  });
});
