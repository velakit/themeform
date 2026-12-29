#!/usr/bin/env node
import { run } from './run.js';

// Node prints a long notice about every TypeScript config in a package without a "type" field.
process.removeAllListeners('warning');
process.on('warning', (warning: Error & { code?: string }) => {
  // The second one comes with an error that load-config explains better.
  const isHandled =
    warning.code === 'MODULE_TYPELESS_PACKAGE_JSON' ||
    warning.message.startsWith('Failed to load the ES module');

  if (!isHandled) {
    console.error(`${warning.name}: ${warning.message}`);
  }
});

// Stays if the configuration never finishes loading.
process.on('exit', (code) => {
  if (code === 13) {
    console.error('error  the configuration never finished loading');
    process.exitCode = 2;
  }
});

try {
  process.exitCode = await run(process.argv.slice(2), {
    cwd: process.cwd(),
    out: (text) => console.log(text),
    err: (text) => console.error(text),
  });
} catch (error) {
  // A bug in Themeform. Exit code 1 would look like an outdated file.
  console.error(error);
  process.exitCode = 2;
}
