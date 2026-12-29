// Installs the packed package in new projects and runs its command the way a user would.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = mkdtempSync(join(tmpdir(), 'themeform-cli-'));
const shell = process.platform === 'win32';

try {
  const packed = execFileSync('npm', ['pack', '--json', '--pack-destination', root], {
    encoding: 'utf8',
    shell,
  });
  const tarball = join(root, JSON.parse(packed)[0].filename);

  for (const type of ['module', 'commonjs', undefined]) {
    const cwd = join(root, String(type));
    const themeform = (code, ...args) => {
      const result = spawnSync('npx', ['--no-install', 'themeform', ...args], {
        cwd,
        encoding: 'utf8',
        shell,
      });

      if (result.status !== code) {
        throw new Error(
          `type ${type}: themeform ${args.join(' ')} exited with ${result.status}\n${result.stdout}${result.stderr}`,
        );
      }

      return result;
    };

    mkdirSync(cwd);
    writeFileSync(join(cwd, 'package.json'), JSON.stringify({ private: true, type }));
    execFileSync('npm', ['install', '--offline', '--no-audit', '--no-fund', tarball], {
      cwd,
      shell,
      stdio: 'ignore',
    });
    themeform(0, 'init', '2563eb');
    themeform(1, 'check');

    const { stderr } = themeform(0, 'generate');

    if (stderr !== '') throw new Error(`type ${type}: unexpected output\n${stderr}`);

    themeform(0, 'check');
    themeform(0, 'preview');
    themeform(2, 'check', '--stric');

    if (!readFileSync(join(cwd, 'theme.css'), 'utf8').includes('--tf-primary-solid')) {
      throw new Error(`type ${type}: no variables`);
    }
  }

  console.log('cli smoke ok');
} finally {
  rmSync(root, { recursive: true, force: true });
}
