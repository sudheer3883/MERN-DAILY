import fs from 'fs/promises';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import { assertAllowedWritePath, assertSafeCommand, containsSecret, redactSecrets } from './safety.js';

const execAsync = promisify(exec);

export function createWorkspaceTools({ repoRoot, allowedRootRel }) {
  const touchedFiles = new Set();

  return {
    getTouchedFiles: () => Array.from(touchedFiles),

    async list_repo_files({ subpath = '' } = {}) {
      const targetDir = path.resolve(repoRoot, subpath || '.');
      if (!targetDir.startsWith(path.resolve(repoRoot))) {
        return { error: 'Path escapes repository root.' };
      }

      const files = [];
      async function walk(dir, depth = 0) {
        if (depth > 4 || files.length >= 150) return;
        let entries;
        try {
          entries = await fs.readdir(dir, { withFileTypes: true });
        } catch {
          return;
        }
        for (const entry of entries) {
          if (['node_modules', '.git', 'dist', 'build', '.automation-tmp'].includes(entry.name)) {
            continue;
          }
          const full = path.join(dir, entry.name);
          const rel = path.relative(repoRoot, full).replace(/\\/g, '/');
          if (entry.isDirectory()) {
            await walk(full, depth + 1);
          } else {
            files.push(rel);
          }
        }
      }

      await walk(targetDir);
      return { files };
    },

    async read_file({ filePath }) {
      const normalized = String(filePath || '').replace(/\\/g, '/').replace(/^\/+/, '');
      if (!normalized || normalized.includes('..') || normalized.endsWith('.env')) {
        return { error: 'Cannot read protected or invalid path.' };
      }
      const abs = path.resolve(repoRoot, normalized);
      if (!abs.startsWith(path.resolve(repoRoot))) {
        return { error: 'Path escapes repository root.' };
      }
      try {
        const content = await fs.readFile(abs, 'utf8');
        return { filePath: normalized, content: content.slice(0, 20000) };
      } catch (err) {
        return { error: `Read failed: ${err.message}` };
      }
    },

    async write_file({ filePath, content }) {
      try {
        const { normalizedRel, absTarget } = assertAllowedWritePath(
          repoRoot,
          filePath,
          allowedRootRel
        );
        if (containsSecret(content)) {
          return { error: 'Write rejected: generated content contains a secret-like token pattern.' };
        }
        await fs.mkdir(path.dirname(absTarget), { recursive: true });
        await fs.writeFile(absTarget, String(content), 'utf8');
        touchedFiles.add(normalizedRel);
        return { ok: true, filePath: normalizedRel, bytes: Buffer.byteLength(String(content), 'utf8') };
      } catch (err) {
        return { error: err.message };
      }
    },

    async run_command({ command }) {
      try {
        const safeCmd = assertSafeCommand(command);
        const { stdout, stderr } = await execAsync(safeCmd, {
          cwd: repoRoot,
          timeout: 30000,
          maxBuffer: 1024 * 1024,
          env: {
            PATH: process.env.PATH,
            NODE_ENV: 'test'
          }
        });
        return {
          exitCode: 0,
          stdout: redactSecrets(stdout).slice(0, 6000),
          stderr: redactSecrets(stderr).slice(0, 3000)
        };
      } catch (err) {
        return {
          exitCode: err.code || 1,
          stdout: redactSecrets(err.stdout || '').slice(0, 4000),
          stderr: redactSecrets(err.stderr || err.message || '').slice(0, 4000)
        };
      }
    }
  };
}
