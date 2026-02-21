export class CliError extends Error {
  constructor(message, options = {}) {
    super(message);
    this.name = "CliError";
    this.exitCode = options.exitCode ?? 1;
  }
}

export function assertOrThrow(condition, message, exitCode = 1) {
  if (!condition) {
    throw new CliError(message, { exitCode });
  }
}
