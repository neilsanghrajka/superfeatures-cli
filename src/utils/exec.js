import { spawnSync } from "node:child_process";
import { CliError } from "./errors.js";

export function runCommand(command, args = [], options = {}) {
  const result = spawnSync(command, args, {
    cwd: options.cwd,
    env: options.env,
    encoding: "utf8",
    stdio: options.stdio ?? "pipe",
    shell: options.shell ?? false
  });

  if (result.error) {
    throw new CliError(`Failed to run '${command}': ${result.error.message}`);
  }

  const stdout = (result.stdout ?? "").trim();
  const stderr = (result.stderr ?? "").trim();

  if ((result.status ?? 1) !== 0 && !options.allowFailure) {
    const details = stderr || stdout || "No command output.";
    throw new CliError(`Command failed: ${command} ${args.join(" ")}\n${details}`);
  }

  return {
    status: result.status ?? 1,
    stdout,
    stderr
  };
}

export function commandExists(command) {
  const probe = runCommand("which", [command], { allowFailure: true });
  return probe.status === 0;
}

export function runShellCommand(script, options = {}) {
  return runCommand("sh", ["-lc", script], {
    cwd: options.cwd,
    env: options.env,
    allowFailure: options.allowFailure ?? false,
    stdio: options.stdio ?? "inherit"
  });
}
