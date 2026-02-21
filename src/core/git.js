import fs from "node:fs";
import path from "node:path";
import { CliError } from "../utils/errors.js";
import { runCommand } from "../utils/exec.js";

export function getRepoRoot(cwd = process.cwd()) {
  const probe = runCommand("git", ["rev-parse", "--show-toplevel"], {
    cwd,
    allowFailure: true
  });

  if (probe.status !== 0) {
    throw new CliError("This command must be run inside a git repository.");
  }

  return probe.stdout;
}

export function getGitCommonDir(repoRoot) {
  const probe = runCommand("git", ["rev-parse", "--git-common-dir"], {
    cwd: repoRoot
  });

  if (path.isAbsolute(probe.stdout)) {
    return probe.stdout;
  }

  return path.resolve(repoRoot, probe.stdout);
}

export function getCurrentBranch(repoRoot) {
  const probe = runCommand("git", ["symbolic-ref", "--quiet", "--short", "HEAD"], {
    cwd: repoRoot,
    allowFailure: true
  });

  if (probe.status === 0 && probe.stdout) {
    return probe.stdout;
  }

  return "HEAD";
}

export function getWorktreeBase(repoRoot) {
  const probe = runCommand("git", ["config", "--get", "worktree.base"], {
    cwd: repoRoot,
    allowFailure: true
  });

  if (probe.status !== 0 || !probe.stdout) {
    return null;
  }

  return probe.stdout;
}

export function branchExists(repoRoot, branch) {
  const probe = runCommand("git", ["show-ref", "--verify", "--quiet", `refs/heads/${branch}`], {
    cwd: repoRoot,
    allowFailure: true
  });

  return probe.status === 0;
}

export function deleteBranch(repoRoot, branch) {
  if (branchExists(repoRoot, branch)) {
    runCommand("git", ["branch", "-D", branch], { cwd: repoRoot });
  }
}

export function addWorktree(repoRoot, branch, worktreePath) {
  runCommand("git", ["worktree", "add", "-b", branch, worktreePath], {
    cwd: repoRoot
  });
}

export function removeWorktree(repoRoot, worktreePath) {
  if (!worktreePath || !fs.existsSync(worktreePath)) {
    return;
  }

  runCommand("git", ["worktree", "remove", worktreePath, "--force"], {
    cwd: repoRoot,
    allowFailure: true
  });
}
