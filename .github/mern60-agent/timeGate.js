import fs from 'fs';
import { computeDailyTargetMinute } from './safety.js';

function getISTClock(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value])
  );
  const dateKey = `${parts.year}-${parts.month}-${parts.day}`;
  const nowMinutes = Number(parts.hour) * 60 + Number(parts.minute);
  return { dateKey, nowMinutes, clock: `${parts.hour}:${parts.minute}` };
}

function setOutput(key, val) {
  const outFile = process.env.GITHUB_OUTPUT;
  if (outFile) {
    fs.appendFileSync(outFile, `${key}=${val}\n`);
  }
}

const eventName = process.env.GITHUB_EVENT_NAME || 'workflow_dispatch';
const seed = process.env.GITHUB_REPOSITORY || 'sudheer3883/MERN-DAILY';

if (eventName !== 'schedule') {
  console.log(`[MERN60 TimeGate] Manual/dispatch event (${eventName}) — running immediately.`);
  setOutput('run', 'true');
  setOutput('jitter_seconds', '0');
  process.exit(0);
}

const { dateKey, nowMinutes, clock } = getISTClock();
const targetMinutes = computeDailyTargetMinute({
  dateKey,
  seed,
  windowStart: '09:40',
  windowEnd: '16:45'
});

const targetHH = String(Math.floor(targetMinutes / 60)).padStart(2, '0');
const targetMM = String(targetMinutes % 60).padStart(2, '0');

if (nowMinutes < targetMinutes) {
  console.log(
    `[MERN60 TimeGate] Current IST ${clock} < today's randomized slot ${targetHH}:${targetMM}. Skipping.`
  );
  setOutput('run', 'false');
  setOutput('jitter_seconds', '0');
} else {
  const jitterSeconds = 60 + Math.floor(Math.random() * 1020); // 1–18 min natural jitter
  console.log(
    `[MERN60 TimeGate] Current IST ${clock} >= slot ${targetHH}:${targetMM}. Proceeding with ${jitterSeconds}s natural jitter.`
  );
  setOutput('run', 'true');
  setOutput('jitter_seconds', String(jitterSeconds));
}
