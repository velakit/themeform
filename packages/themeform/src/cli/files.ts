// Reading and writing generated files (CONTRACT §10).

import {
  accessSync,
  chmodSync,
  constants,
  lstatSync,
  mkdirSync,
  readFileSync,
  readlinkSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { CliError, reason } from './errors.js';
import { MARKER } from './project.js';

export type FileState = 'current' | 'missing' | 'stale' | 'reformatted' | 'foreign';

export interface TextFile {
  readonly path: string;
  readonly content: string;
}

const clean = (text: string): string => text.replace(/^\uFEFF/, '').replaceAll('\r\n', '\n');
const dense = (text: string): string => text.replaceAll(/\s+/g, '');

const isMissing = (error: unknown): boolean => (error as { code?: string }).code === 'ENOENT';

export function inspect({ path, content }: TextFile): FileState {
  let existing: string;

  try {
    existing = clean(readFileSync(path, 'utf8'));
  } catch (error) {
    if (isMissing(error)) {
      return 'missing';
    }

    throw new CliError(`cannot read ${path}: ${reason(error)}`);
  }

  if (existing === content) {
    return 'current';
  }

  // Up to and including the marker, so CSS never passes for a page or the other way round.
  const header = content.slice(0, content.indexOf(MARKER) + MARKER.length);

  if (!existing.startsWith(header)) {
    return existing.trim() === '' ? 'stale' : 'foreign';
  }

  return dense(existing) === dense(content) ? 'reformatted' : 'stale';
}

/** Where a write to `path` ends up once every link is followed, even if nothing is there yet. */
export function locate(path: string, depth = 0): string {
  try {
    return realpathSync(path);
  } catch (error) {
    if (!isMissing(error) || depth > 40) {
      throw new CliError(`cannot write ${path}: ${reason(error)}`);
    }
  }

  const link = lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink();

  return link
    ? locate(resolve(dirname(path), readlinkSync(path)), depth + 1)
    : join(locate(dirname(path), depth), basename(path));
}

/** Prepares every file before replacing any, and never leaves half a file behind. */
export function writeAll(files: readonly TextFile[]): void {
  const staged: { temporary: string; target: string }[] = [];
  let current = '';

  try {
    for (const { path, content } of files) {
      current = path;

      const target = locate(path);
      const temporary = `${target}.${process.pid}.tmp`;
      const existing = statSync(target, { throwIfNoEntry: false });

      if (existing) {
        accessSync(target, constants.W_OK);
      }

      mkdirSync(dirname(target), { recursive: true });
      staged.push({ temporary, target });
      writeFileSync(temporary, content);

      if (existing) {
        chmodSync(temporary, existing.mode);
      }
    }

    for (const { temporary, target } of staged) {
      current = target;
      renameSync(temporary, target);
    }
  } catch (error) {
    for (const { temporary } of staged) {
      rmSync(temporary, { force: true });
    }

    throw error instanceof CliError
      ? error
      : new CliError(`cannot write ${current}: ${reason(error)}`);
  }
}
