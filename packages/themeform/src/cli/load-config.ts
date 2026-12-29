// Finds and loads the configuration file with Node's own TypeScript support (CONTRACT §10).

import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CliError, reason } from './errors.js';

export const CONFIG_NAMES = ['ts', 'mts', 'js', 'mjs'].map((ext) => `themeform.config.${ext}`);

export function findConfig(cwd: string, given: string | undefined): string {
  if (given !== undefined) {
    const path = resolve(cwd, given);

    if (!existsSync(path)) {
      throw new CliError(`${path} does not exist`);
    }

    return path;
  }

  const found = CONFIG_NAMES.map((name) => resolve(cwd, name)).filter((path) => existsSync(path));

  if (found.length > 1) {
    throw new CliError(`found several configuration files; choose one with --config`);
  }

  if (found[0] === undefined) {
    throw new CliError(
      `no themeform.config.ts, .mts, .js or .mjs in ${cwd}\nCreate one with "themeform init", or pass --config <file>.`,
    );
  }

  return found[0];
}

function explain(error: unknown, path: string): string {
  const { code } = (error ?? {}) as { code?: string };
  const message = reason(error);

  if (code === 'ERR_UNKNOWN_FILE_EXTENSION') {
    return `Node.js ${process.versions.node} cannot load TypeScript. Use 22.18 or later, or a .mjs file.`;
  }

  if (code === 'ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX') {
    return `${message}\nNode.js only removes types. Avoid enums, namespaces and parameter properties here.`;
  }

  if (code === 'ERR_MODULE_NOT_FOUND') {
    return `${message}\nInstall the package, or for your own files include the extension: './colors.ts'.`;
  }

  if (/import statement outside a module|Unexpected token 'export'/.test(message)) {
    return `This project's package.json makes it CommonJS. Rename the file to ${path.endsWith('ts') ? '.mts' : '.mjs'}.`;
  }

  return message;
}

export async function loadConfig(path: string): Promise<object> {
  let module: { default?: unknown };

  try {
    module = (await import(pathToFileURL(path).href)) as { default?: unknown };
    module = { default: await module.default };
  } catch (error) {
    throw new CliError(`cannot load ${path}\n${explain(error, path)}`);
  }

  if (typeof module.default !== 'object' || module.default === null) {
    throw new CliError(`${path} must export a configuration object as its default export`);
  }

  return module.default;
}
