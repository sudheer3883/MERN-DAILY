import { execFile } from 'child_process';
import { promisify } from 'util';
import { redactSecrets } from './safety.js';

const execFileAsync = promisify(execFile);

async function runGit(args, cwd) {
  const { stdout, stderr } = await execFileAsync('git', args, {
    cwd,
    maxBuffer: 2 * 1024 * 1024
  });
  return {
    stdout: redactSecrets(stdout).trim(),
    stderr: redactSecrets(stderr).trim()
  };
}

export async function getGitStatus(cwd) {
  const { stdout } = await runGit(['status', '--porcelain'], cwd);
  if (!stdout) return [];
  return stdout
    .split('\n')
    .map((line) => line.slice(3).trim())
    .filter(Boolean);
}

export async function getGitDiffSummary(cwd) {
  const { stdout } = await runGit(['diff', '--stat'], cwd);
  return stdout;
}

export async function configureGitAuthor(
  cwd,
  name = process.env.GIT_AUTHOR_NAME || 'Sudheer Kumar',
  email = process.env.GIT_AUTHOR_EMAIL || 'rsk205096@gmail.com'
) {
  await runGit(['config', 'user.name', name], cwd);
  await runGit(['config', 'user.email', email], cwd);
}

export async function rollbackWorkspace(cwd, files = []) {
  try {
    await runGit(['checkout', '--', '.'], cwd);
    if (files.length > 0) {
      await runGit(['clean', '-fd', '--', ...files], cwd);
    }
  } catch {
    // ignore cleanup errors on uninitialized repos
  }
}

export function formatDayCommitMessage(dayNumber, summary) {
  const dayStr = String(dayNumber).padStart(2, '0');
  const cleanSummary = String(summary || 'Complete daily MERN60 coding task')
    .replace(/^day\s*\d+\s*:\s*/i, '')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, 72);
  return `Day ${dayStr}: ${cleanSummary}`;
}

export async function commitAndPush({
  cwd,
  filesToStage,
  commitMessage,
  targetBranch = 'main',
  commitMode = 'direct',
  dayNumber
}) {
  if (!filesToStage || filesToStage.length === 0) {
    throw new Error('Cannot create empty commit: no files staged.');
  }

  let branchUsed = targetBranch;
  if (commitMode === 'automation_branch' || commitMode === 'pr') {
    const dayStr = String(dayNumber).padStart(2, '0');
    branchUsed = `automation/day-${dayStr}`;
    try {
      await runGit(['checkout', '-B', branchUsed], cwd);
    } catch (err) {
      throw new Error(`Failed to checkout automation branch ${branchUsed}: ${err.message}`);
    }
  }

  await runGit(['add', '--', ...filesToStage], cwd);
  const { stdout: staged } = await runGit(['diff', '--cached', '--name-only'], cwd);
  if (!staged) {
    throw new Error('Empty commit prevented: nothing staged after git add.');
  }

  await runGit(['commit', '-m', commitMessage], cwd);
  const { stdout: sha } = await runGit(['rev-parse', 'HEAD'], cwd);
  await runGit(['push', 'origin', `HEAD:${branchUsed}`], cwd);

  return {
    sha,
    branch: branchUsed,
    commitMessage,
    stagedFiles: staged.split('\n').filter(Boolean)
  };
}
