import { CliError } from "../utils/errors.js";
import { commandExists, runCommand } from "../utils/exec.js";

function parseJson(stdout, commandName) {
  try {
    return JSON.parse(stdout);
  } catch {
    throw new CliError(`Failed to parse JSON output from ${commandName}.`);
  }
}

export function ensureGhInstalled() {
  if (!commandExists("gh")) {
    throw new CliError("GitHub CLI 'gh' is required for this command.");
  }
}

export function ensureOriginRemote(repoRoot) {
  const remoteProbe = runCommand("git", ["remote", "get-url", "origin"], {
    cwd: repoRoot,
    allowFailure: true
  });

  if (remoteProbe.status !== 0) {
    throw new CliError("No 'origin' remote configured. Cannot continue with PR automation.");
  }
}

export function ensureBranchPushed(repoRoot, branch) {
  ensureOriginRemote(repoRoot);

  const remoteProbe = runCommand("git", ["ls-remote", "--exit-code", "--heads", "origin", branch], {
    cwd: repoRoot,
    allowFailure: true
  });

  if (remoteProbe.status !== 0) {
    runCommand("git", ["push", "-u", "origin", branch], {
      cwd: repoRoot,
      stdio: "inherit"
    });
  }
}

export function findPrByBranch(repoRoot, branch) {
  const query = runCommand(
    "gh",
    ["pr", "list", "--head", branch, "--json", "number,title,url,isDraft", "--limit", "1"],
    { cwd: repoRoot }
  );

  const parsed = parseJson(query.stdout || "[]", "gh pr list");
  if (!Array.isArray(parsed) || parsed.length === 0) {
    return null;
  }

  return parsed[0];
}

export function createPr(repoRoot, input) {
  const result = runCommand(
    "gh",
    [
      "pr",
      "create",
      "--head",
      input.head,
      "--base",
      input.base,
      "--title",
      input.title,
      "--body",
      input.body
    ],
    { cwd: repoRoot }
  );

  return result.stdout;
}

export function editPrTitle(repoRoot, number, title) {
  runCommand("gh", ["pr", "edit", String(number), "--title", title], { cwd: repoRoot });
}

export function markPrReady(repoRoot, number) {
  runCommand("gh", ["pr", "ready", String(number)], { cwd: repoRoot });
}

export function closePr(repoRoot, number) {
  runCommand("gh", ["pr", "close", String(number), "--delete-branch"], {
    cwd: repoRoot,
    allowFailure: true
  });
}

export function ensurePrChecksPass(repoRoot, number) {
  runCommand("gh", ["pr", "checks", String(number), "--required"], {
    cwd: repoRoot
  });
}

export function mergePrSquash(repoRoot, number) {
  runCommand("gh", ["pr", "merge", String(number), "--squash", "--delete-branch"], {
    cwd: repoRoot
  });
}
