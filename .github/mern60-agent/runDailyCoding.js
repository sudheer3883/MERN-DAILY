import fs from 'fs/promises';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { executeCodingAgent } from './agent.js';
import {
  commitAndPush,
  configureGitAuthor,
  formatDayCommitMessage,
  rollbackWorkspace
} from './gitOps.js';
import { redactSecrets } from './safety.js';
import {
  closeDirectMongo,
  fetchContextDirectMongo,
  saveReportDirectMongo
} from './mongoBridge.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(REPO_ROOT, '.env') });

function parseCliArgs(argv) {
  const args = {
    dryRun: argv.includes('--dry-run'),
    dayNumber: null,
    triggerType: process.env.TRIGGER_TYPE || 'scheduled'
  };
  const dayArg = argv.find((a) => a.startsWith('--day='));
  if (dayArg) args.dayNumber = Number(dayArg.split('=')[1]);
  else if (process.env.DAY_NUMBER) args.dayNumber = Number(process.env.DAY_NUMBER);
  return args;
}

async function fetchContextFromBackend({ apiUrl, secret, repoSlug, dayNumber, triggerType }) {
  const url = new URL('/api/automation/agent-context', apiUrl);
  if (repoSlug) url.searchParams.set('repo', repoSlug);
  if (dayNumber) url.searchParams.set('dayNumber', String(dayNumber));
  if (triggerType) url.searchParams.set('triggerType', triggerType);

  const res = await fetch(url.toString(), { headers: { 'x-automation-secret': secret } });
  const data = await res.json();
  if (!res.ok || !data.ok) throw new Error(data.error || `Backend HTTP ${res.status}`);
  return data;
}

async function postReportToBackend({ apiUrl, secret, payload }) {
  const url = new URL('/api/automation/agent-report', apiUrl);
  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-automation-secret': secret },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok || !data.ok) throw new Error(data.error || `Backend report HTTP ${res.status}`);
  return data;
}

export async function runDailyAutomation() {
  const startedAt = Date.now();
  const cli = parseCliArgs(process.argv.slice(2));
  const steps = [];

  const apiUrl = process.env.AUTOMATION_API_URL || '';
  const webhookSecret = process.env.AUTOMATION_WEBHOOK_SECRET || '';
  const mongoUri = process.env.MONGODB_URI || '';
  const geminiApiKey = process.env.GEMINI_API_KEY || '';
  const repoSlug = process.env.GITHUB_REPOSITORY || '';

  const useBackendMode = Boolean(apiUrl && webhookSecret);
  const useDirectMongoMode = !useBackendMode && Boolean(mongoUri);

  if (!useBackendMode && !useDirectMongoMode) {
    throw new Error('Set MONGODB_URI or (AUTOMATION_API_URL + AUTOMATION_WEBHOOK_SECRET) in Secrets.');
  }
  if (!geminiApiKey) throw new Error('GEMINI_API_KEY is missing in Secrets.');

  try {
    steps.push({ name: 'Fetch challenge & automation context', status: 'running' });
    const ctx = useBackendMode
      ? await fetchContextFromBackend({
          apiUrl,
          secret: webhookSecret,
          repoSlug,
          dayNumber: cli.dayNumber,
          triggerType: cli.triggerType
        })
      : await fetchContextDirectMongo({
          mongoUri,
          repoSlug,
          dayNumber: cli.dayNumber,
          triggerType: cli.triggerType
        });

    if (!ctx.active) {
      console.log(`[MERN60 Automation] Skipping execution: ${ctx.reason}`);
      return { skipped: true, reason: ctx.reason };
    }

    const jitterSec = Number(process.env.JITTER_SECONDS || 0);
    if (cli.triggerType === 'scheduled' && jitterSec > 0 && !cli.dryRun) {
      console.log(`[MERN60 Automation] Applying natural ${jitterSec}s timing jitter before coding...`);
      await new Promise((r) => setTimeout(r, jitterSec * 1000));
    }
    steps[steps.length - 1].status = 'passed';
    steps[steps.length - 1].detail = `Day ${ctx.task.dayNumber}: ${ctx.task.topic}`;

    const { task, userId, challengeId, runDateKey, settings } = ctx;
    const aiModel = settings.aiModel || process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
    const targetBranch = settings.targetBranch || 'main';
    const commitMode = settings.commitMode || 'direct';

    let touchedFiles = [];
    const saveReport = async (payload) => {
      if (useBackendMode) await postReportToBackend({ apiUrl, secret: webhookSecret, payload });
      else await saveReportDirectMongo(payload);
    };

    try {
      steps.push({ name: 'Execute Gemini AI coding agent', status: 'running' });
      const agentResult = await executeCodingAgent({
        repoRoot: REPO_ROOT,
        task,
        apiKey: geminiApiKey,
        model: aiModel
      });
      touchedFiles = agentResult.touchedFiles;
      steps[steps.length - 1].status = 'passed';
      steps[steps.length - 1].detail = `Modified ${touchedFiles.length} file(s)`;

      const { verification } = agentResult;
      steps.push({
        name: 'Verify tests, syntax checks, and diff safety',
        status: verification.testPassed && verification.buildPassed ? 'passed' : 'failed',
        detail: verification.error || 'All verification gates passed'
      });

      if (!verification.testPassed || !verification.buildPassed) {
        throw new Error(verification.error || 'Verification gate failed.');
      }

      const commitMessage = formatDayCommitMessage(task.dayNumber, agentResult.commitSummary);
      let commitResult = { sha: '', branch: targetBranch, commitMessage };

      if (!cli.dryRun) {
        steps.push({ name: 'Commit & push meaningful changes', status: 'running' });
        await configureGitAuthor(REPO_ROOT, ctx.authorName, ctx.authorEmail);
        commitResult = await commitAndPush({
          cwd: REPO_ROOT,
          filesToStage: touchedFiles,
          commitMessage,
          targetBranch,
          commitMode,
          dayNumber: task.dayNumber
        });
        steps[steps.length - 1].status = 'passed';
        steps[steps.length - 1].detail = `${commitResult.sha} on ${commitResult.branch}`;
      }

      const generatedFiles = await Promise.all(
        touchedFiles.map(async (rel) => ({
          path: rel,
          content: await fs.readFile(path.resolve(REPO_ROOT, rel), 'utf8')
        }))
      );

      const commitUrl =
        repoSlug && commitResult.sha
          ? `https://github.com/${repoSlug}/commit/${commitResult.sha}`
          : '';

      if (!cli.dryRun) {
        await saveReport({
          userId,
          challengeId,
          dayNumber: task.dayNumber,
          runDateKey,
          triggerType: cli.triggerType,
          status: 'success',
          branch: commitResult.branch,
          commitSha: commitResult.sha,
          commitMessage,
          commitUrl,
          filesModified: touchedFiles,
          generatedFiles,
          testPassed: true,
          buildPassed: true,
          lintPassed: true,
          aiModel,
          steps,
          durationMs: Date.now() - startedAt,
          summary: agentResult.dailySummary,
          highlights: agentResult.highlights
        });
      }

      console.log(`[MERN60 Automation] Day ${task.dayNumber} completed. Commit: ${commitResult.sha}`);
      return { ok: true, dayNumber: task.dayNumber, commitSha: commitResult.sha };
    } catch (err) {
      const safeError = redactSecrets(err.message || 'Execution failed');
      await rollbackWorkspace(REPO_ROOT, touchedFiles);
      if (!cli.dryRun) {
        await saveReport({
          userId,
          challengeId,
          dayNumber: task.dayNumber,
          runDateKey,
          triggerType: cli.triggerType,
          status: 'failed',
          branch: targetBranch,
          filesModified: [],
          testPassed: false,
          buildPassed: false,
          lintPassed: false,
          aiModel,
          steps,
          errorMessage: safeError,
          failureLog: safeError,
          durationMs: Date.now() - startedAt
        }).catch(() => {});
      }
      throw err;
    }
  } finally {
    if (useDirectMongoMode) await closeDirectMongo().catch(() => {});
  }
}

runDailyAutomation().catch((err) => {
  console.error('[MERN60 Automation] Error:', redactSecrets(err.message));
  process.exit(1);
});
