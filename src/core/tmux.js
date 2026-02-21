import { commandExists, runCommand } from "../utils/exec.js";

function createOrReuseSession(sessionName, cwd) {
  const exists = runCommand("tmux", ["has-session", "-t", sessionName], {
    allowFailure: true
  });

  if (exists.status !== 0) {
    runCommand("tmux", ["new-session", "-d", "-s", sessionName, "-c", cwd]);
  }
}

function runWindowLayout(sessionName, cwd, commands) {
  commands.forEach((command, index) => {
    if (index === 0) {
      runCommand("tmux", ["send-keys", "-t", `${sessionName}:0`, command, "C-m"]);
      return;
    }

    const created = runCommand("tmux", ["new-window", "-t", sessionName, "-c", cwd, "-P", "-F", "#{window_index}"]);
    const windowIndex = created.stdout || String(index);
    runCommand("tmux", ["send-keys", "-t", `${sessionName}:${windowIndex}`, command, "C-m"]);
  });
}

function runColumnsLayout(sessionName, cwd, commands) {
  commands.forEach((command, index) => {
    if (index === 0) {
      runCommand("tmux", ["send-keys", "-t", `${sessionName}:0.0`, command, "C-m"]);
      return;
    }

    const split = runCommand("tmux", [
      "split-window",
      "-h",
      "-t",
      `${sessionName}:0`,
      "-c",
      cwd,
      "-P",
      "-F",
      "#{pane_index}"
    ]);

    const paneIndex = split.stdout || String(index);
    runCommand("tmux", ["select-layout", "-t", `${sessionName}:0`, "tiled"]);
    runCommand("tmux", ["send-keys", "-t", `${sessionName}:0.${paneIndex}`, command, "C-m"]);
  });
}

export function setupTmuxSession(options) {
  if (!options.enabled) {
    return null;
  }

  if (!commandExists("tmux")) {
    return {
      skipped: true,
      reason: "tmux is not installed"
    };
  }

  const sessionName = `sf-${options.featureId}`;
  createOrReuseSession(sessionName, options.cwd);

  const commands = options.commands.filter((command) => typeof command === "string" && command.trim().length > 0);
  if (commands.length > 0) {
    if (options.layout === "columns") {
      runColumnsLayout(sessionName, options.cwd, commands);
    } else {
      runWindowLayout(sessionName, options.cwd, commands);
    }
  }

  if (options.autoAttach && process.stdout.isTTY) {
    runCommand("tmux", ["attach-session", "-t", sessionName], {
      stdio: "inherit",
      allowFailure: true
    });
  }

  return {
    skipped: false,
    sessionName
  };
}
