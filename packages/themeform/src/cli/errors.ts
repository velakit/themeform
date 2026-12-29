/** A problem the user can fix. Printed without a stack trace. */
export class CliError extends Error {}

/** Why something failed, in words. */
export const reason = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);
