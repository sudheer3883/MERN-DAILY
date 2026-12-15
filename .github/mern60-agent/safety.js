import path from 'path';
import crypto from 'crypto';

const FORBIDDEN_PATHS = [
  '.env',
  '.env.local',
  '.env.production',
  '.git',
  '.github',
  'server',
  'client',
  'automation',
  'node_modules'
];

const SECRET_PATTERNS = [
  /ghp_[A-Za-z0-9]{20,}/,
  /github_pat_[A-Za-z0-9_]{20,}/,
  /AIza[0-9A-Za-z\-_]{30,}/,
  /AQ\.[A-Za-z0-9\-_]{30,}/,
  /mongodb\+srv:\/\/[^:\s]+:[^@\s]+@/i,
  /-----BEGIN [A-Z ]+PRIVATE KEY-----/,
  /Bearer\s+[A-Za-z0-9\-._~+/]+=*/
];

const DESTRUCTIVE_CMD_PATTERNS = [
  /\brm\s+-rf\b/i,
  /\bdel\s+\/f\b/i,
  /\bgit\s+push\s+--force\b/i,
  /\bgit\s+reset\s+--hard\b/i,
  /\bformat\b/i,
  /\bshutdown\b/i,
  /\bcurl\b.*\|\s*(sh|bash|pwsh)/i,
  /\bpowershell\b/i,
  /\benv\b/i,
  /\bprintenv\b/i
];

export function redactSecrets(text = '') {
  let out = String(text);
  for (const rx of SECRET_PATTERNS) {
    out = out.replace(new RegExp(rx.source, rx.flags.includes('g') ? rx.flags : `${rx.flags}g`), '[REDACTED_SECRET]');
  }
  return out;
}

export function containsSecret(text = '') {
  const str = String(text);
  return SECRET_PATTERNS.some((rx) => rx.test(str));
}

export function assertAllowedWritePath(repoRoot, relPath, allowedRootRel) {
  const normalizedRel = String(relPath || '').replace(/\\/g, '/').replace(/^\/+/, '');
  if (!normalizedRel || normalizedRel.includes('..')) {
    throw new Error(`Unsafe relative path rejected: "${relPath}"`);
  }

  const firstSegment = normalizedRel.split('/')[0];
  if (FORBIDDEN_PATHS.includes(firstSegment) || normalizedRel.endsWith('.env')) {
    throw new Error(`Write blocked to protected path: "${normalizedRel}"`);
  }

  const allowedPrefix = allowedRootRel.replace(/\\/g, '/').replace(/\/+$/, '') + '/';
  if (!normalizedRel.startsWith(allowedPrefix)) {
    throw new Error(
      `Write outside task scope "${allowedPrefix}" is not allowed: "${normalizedRel}"`
    );
  }

  const absTarget = path.resolve(repoRoot, normalizedRel);
  const absRoot = path.resolve(repoRoot);
  if (!absTarget.startsWith(absRoot + path.sep)) {
    throw new Error(`Path escapes repository root: "${relPath}"`);
  }

  return { normalizedRel, absTarget };
}

export function assertSafeCommand(command) {
  const trimmed = String(command || '').trim();
  if (!trimmed) throw new Error('Empty command rejected.');
  for (const rx of DESTRUCTIVE_CMD_PATTERNS) {
    if (rx.test(trimmed)) {
      throw new Error(`Blocked unsafe command: "${trimmed}"`);
    }
  }
  const allowedPrefixes = ['node ', 'npm test', 'npm run '];
  if (!allowedPrefixes.some((p) => trimmed.startsWith(p))) {
    throw new Error(
      `Only safe Node/npm verification commands (node, npm test, npm run) are permitted. Got: "${trimmed}"`
    );
  }
  return trimmed;
}

export function validateDiffAndFiles(changedFiles, fileContentsByPath) {
  if (!Array.isArray(changedFiles) || changedFiles.length === 0) {
    return { valid: false, reason: 'Empty diff: no files were created or modified.' };
  }

  const codeFiles = changedFiles.filter((f) => /\.(js|mjs|cjs|jsx|ts|tsx)$/i.test(f));
  if (codeFiles.length === 0) {
    return {
      valid: false,
      reason: 'Meaningless commit blocked: at least one real source code file (.js/.jsx/.mjs) must be produced.'
    };
  }

  for (const filePath of changedFiles) {
    if (filePath.includes('.env') || filePath.startsWith('.github/')) {
      return { valid: false, reason: `Protected file in diff: ${filePath}` };
    }
    const content = fileContentsByPath[filePath] || '';
    if (containsSecret(content)) {
      return { valid: false, reason: `Secret pattern detected in ${filePath}` };
    }
  }

  return { valid: true, codeFiles };
}

export function parseHHMMToMinutes(hhmm = '09:30') {
  const [h, m] = String(hhmm).split(':').map(Number);
  return (Number.isFinite(h) ? h : 9) * 60 + (Number.isFinite(m) ? m : 30);
}

export function computeDailyTargetMinute({
  dateKey,
  seed = 'mern60',
  windowStart = '09:30',
  windowEnd = '18:15'
}) {
  const startMin = parseHHMMToMinutes(windowStart);
  const endMin = Math.max(startMin + 15, parseHHMMToMinutes(windowEnd));
  const span = endMin - startMin;
  const hash = crypto.createHash('sha256').update(`${dateKey}:${seed}`).digest();
  const num = hash.readUInt32BE(0);
  return startMin + (num % span);
}

