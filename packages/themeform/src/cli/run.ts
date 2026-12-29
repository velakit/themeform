// Command dispatch (CONTRACT §10). Returns the exit code and never ends the process itself.

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { type ParseArgsConfig, parseArgs, styleText } from 'node:util';
import { CliError, reason } from './errors.js';
import { type FileState, inspect, locate, writeAll } from './files.js';
import { init } from './init.js';
import { findConfig, loadConfig } from './load-config.js';
import { renderPreview } from './preview.js';
import { EXACT_PRIMARY, type Project, resolveProject } from './project.js';

export interface Io {
  readonly cwd: string;
  readonly out: (text: string) => void;
  readonly err: (text: string) => void;
}

const HELP = `Turns your brand colors into accessible CSS variables.

Usage: themeform <command> [options]

Commands
  init [color]   Write a configuration file, for example: themeform init "#2563eb"
  generate       Write the files listed in the configuration
  check          Fail if those files are missing or out of date. Writes nothing
  preview        Write an HTML page that shows the theme

Options
  -c, --config <file>   Use this configuration file
      --force           generate, preview: replace files Themeform did not write
      --strict          check: also fail on contrast problems
      --open            preview: open the page in your browser
      --out <file>      preview: where to write the page
  -h, --help            Show this help
  -v, --version         Show the version
`;

const OPTIONS = {
  config: { type: 'string', short: 'c' },
  force: { type: 'boolean' },
  strict: { type: 'boolean' },
  open: { type: 'boolean' },
  out: { type: 'string' },
  help: { type: 'boolean', short: 'h' },
  version: { type: 'boolean', short: 'v' },
} as const satisfies ParseArgsConfig['options'];

type Option = keyof typeof OPTIONS;
type Values = {
  readonly [K in Option]?: (typeof OPTIONS)[K]['type'] extends 'string' ? string : boolean;
};

const COMMANDS: Readonly<Record<string, readonly Option[]>> = {
  init: [],
  generate: ['config', 'force'],
  check: ['config', 'strict'],
  preview: ['config', 'force', 'open', 'out'],
};

const plural = (count: number, one: string, many = `${one}s`): string =>
  `${count} ${count === 1 ? one : many}`;
const good = (text: string): string => styleText('green', text);
const bad = (text: string): string => styleText('red', text, { stream: process.stderr });

function parse(argv: readonly string[]): { command: string; rest: string[]; values: Values } {
  let parsed;

  try {
    parsed = parseArgs({ args: [...argv], options: OPTIONS, allowPositionals: true });
  } catch (error) {
    throw new CliError(`${reason(error)}\nRun "themeform --help" for usage.`);
  }

  const { values, positionals } = parsed;
  const [command = '', ...rest] = positionals;

  if (values.help || values.version) {
    return { command, rest, values };
  }

  const allowed = Object.hasOwn(COMMANDS, command) ? COMMANDS[command] : undefined;

  if (allowed === undefined) {
    const problem = command === '' ? 'missing command' : `unknown command '${command}'`;

    throw new CliError(`${problem}\nRun "themeform --help" for usage.`);
  }

  const extra = Object.keys(values).find((name) => !allowed.includes(name as Option));

  if (extra !== undefined) {
    throw new CliError(`'${command}' does not take --${extra}`);
  }

  if (rest.length > (command === 'init' ? 1 : 0)) {
    throw new CliError(`unexpected argument '${rest.at(-1)}'`);
  }

  return { command, rest, values };
}

interface Loaded extends Project {
  readonly directory: string;
}

async function load({ cwd }: Io, { config }: Values): Promise<Loaded> {
  const path = findConfig(cwd, config);
  const directory = dirname(path);

  const project = resolveProject(await loadConfig(path), directory);
  // Compared without case, because many file systems ignore it.
  const targets = project.outputs.map((output) => locate(output.path).toLowerCase());
  const repeated = project.outputs.find((_, i) => targets.indexOf(targets[i] as string) !== i);

  if (repeated) {
    throw new CliError(`two outputs write to ${relative(cwd, repeated.path)}`);
  }

  return { ...project, directory };
}

/** Prints contrast problems and returns how many there are. */
function reportContrast({ system, outputs }: Project, io: Io, detailed: boolean): number {
  const errors = system.issues.filter(({ severity }) => severity === 'error');
  let count = errors.length;

  for (const { severity, message } of system.issues) {
    io.err(`${severity === 'error' ? bad('contrast') : 'note'}  ${message}`);
  }

  for (const { path, failing, exactPrimary, kit } of outputs) {
    if (failing.length === 0) {
      continue;
    }

    count += failing.length;
    io.err(
      `${bad('contrast')}  ${relative(io.cwd, path)}: ${plural(failing.length, `${kit?.name} color pair`)} below WCAG AA${detailed ? '' : '. Run "themeform check" for the list'}`,
    );

    if (detailed) {
      for (const { mode, id, foreground, background, ratio, minimum } of failing) {
        io.err(
          `  ${(Math.floor(ratio * 100) / 100).toFixed(2)} of ${minimum}  ${mode} ${id}: ${foreground} on ${background}`,
        );
      }
    }

    if (exactPrimary) {
      io.err(`  ${EXACT_PRIMARY}`);
    }
  }

  return count;
}

function generate(project: Loaded, { force }: Values, io: Io): number {
  const states = project.outputs.map((output) => ({ ...output, state: inspect(output) }));
  const foreign = states.find(({ state }) => state === 'foreign');

  if (foreign && !force) {
    throw new CliError(
      `${relative(io.cwd, foreign.path)} exists and was not written by Themeform. Nothing was changed.\nChoose another path, or replace it with --force.`,
    );
  }

  writeAll(states.filter(({ state }) => state !== 'current'));

  for (const { path, state } of states) {
    io.out(`${state === 'current' ? 'unchanged' : good('written')}  ${relative(io.cwd, path)}`);
  }

  reportContrast(project, io, false);

  return 0;
}

const PROBLEMS: Readonly<Record<Exclude<FileState, 'current'>, string>> = {
  missing: 'does not exist',
  stale: 'is out of date',
  reformatted: 'was reformatted. Add it to the ignore list of your formatter',
  foreign: 'was not written by Themeform',
};

function check(project: Loaded, { strict }: Values, io: Io): number {
  let outdated = 0;
  let foreign = 0;

  for (const output of project.outputs) {
    const { path } = output;
    const state = inspect(output);

    if (state === 'current') {
      io.out(`${good('ok')}  ${relative(io.cwd, path)}`);
    } else {
      outdated++;
      foreign += state === 'foreign' ? 1 : 0;
      io.err(`${bad('failed')}  ${relative(io.cwd, path)} ${PROBLEMS[state]}`);
    }
  }

  const problems = reportContrast(project, io, true);

  if (outdated > foreign) {
    io.err('Run "themeform generate" and commit the result.');
  }

  return outdated > 0 || (strict && problems > 0) ? 1 : 0;
}

function openInBrowser(path: string, io: Io): void {
  const [command, args] =
    process.platform === 'darwin'
      ? ['open', [path]]
      : process.platform === 'win32'
        ? ['explorer.exe', [path]]
        : ['xdg-open', [path]];
  const child = spawn(command, args as string[], { detached: true, stdio: 'ignore' });

  child.on('error', () => io.err(`could not open a browser; open ${path} yourself`));
  child.unref();
}

function preview(project: Loaded, { out, open, force }: Values, io: Io): number {
  const modules = join(project.directory, 'node_modules');
  // Next to other caches when possible: ignored by git, and the same file each time.
  const path =
    out === undefined
      ? join(
          existsSync(modules)
            ? join(modules, '.cache', 'themeform')
            : mkdtempSync(join(tmpdir(), 'themeform-')),
          'preview.html',
        )
      : resolve(io.cwd, out);
  const page = { path, content: renderPreview(project) };

  if (!path.endsWith('.html')) {
    throw new CliError('--out must end in .html');
  }

  if (inspect(page) === 'foreign' && !force) {
    throw new CliError(
      `${relative(io.cwd, path)} exists and was not written by Themeform. Replace it with --force.`,
    );
  }

  writeAll([page]);
  io.out(`${good('written')}  ${pathToFileURL(path).href}`);

  if (open) {
    openInBrowser(path, io);
  }

  return 0;
}

function version(): string {
  const manifest = readFileSync(new URL('../../package.json', import.meta.url), 'utf8');

  return (JSON.parse(manifest) as { version: string }).version;
}

export async function run(argv: readonly string[], io: Io): Promise<number> {
  try {
    const { command, rest, values } = parse(argv);

    if (values.help) {
      io.out(HELP);

      return 0;
    }

    if (values.version) {
      io.out(version());

      return 0;
    }

    if (command === 'init') {
      const { path, next } = init(io.cwd, rest[0]);

      io.out(
        `${good('written')}  ${relative(io.cwd, path)}\n\nNext: run "themeform generate".\n${next}`,
      );

      return 0;
    }

    const project = await load(io, values);

    if (command === 'generate') {
      return generate(project, values, io);
    }

    return command === 'check' ? check(project, values, io) : preview(project, values, io);
  } catch (error) {
    if (!(error instanceof CliError)) {
      throw error;
    }

    io.err(`${bad('error')}  ${error.message}`);

    return 2;
  }
}
