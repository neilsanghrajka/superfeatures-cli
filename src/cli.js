import { runBuild } from "./commands/build.js";
import { runCleanup } from "./commands/cleanup.js";
import { runHelp } from "./commands/help.js";
import { runInit } from "./commands/init.js";
import { runList } from "./commands/list.js";
import { runNew } from "./commands/new.js";
import { runSpec } from "./commands/spec.js";
import { runStatus } from "./commands/status.js";
import { runSwitch } from "./commands/switch.js";
import { parseArgv } from "./utils/args.js";

const COMMANDS = {
  init: runInit,
  new: runNew,
  spec: runSpec,
  build: runBuild,
  cleanup: runCleanup,
  list: runList,
  switch: runSwitch,
  status: runStatus,
  help: runHelp
};

export function runCli(argv) {
  try {
    const parsed = parseArgv(argv);

    if (parsed.command === "--help" || parsed.command === "-h") {
      runHelp();
      return;
    }

    const command = COMMANDS[parsed.command];
    if (!command) {
      console.error(`Unknown command '${parsed.command}'.`);
      runHelp();
      process.exitCode = 1;
      return;
    }

    command(parsed.rest);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Error: ${message}`);
    process.exitCode = typeof error === "object" && error != null && "exitCode" in error ? Number(error.exitCode) || 1 : 1;
  }
}
