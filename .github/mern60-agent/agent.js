import fs from 'fs/promises';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import { createWorkspaceTools } from './tools.js';
import { redactSecrets, validateDiffAndFiles } from './safety.js';

const TOOL_DECLARATIONS = [
  {
    name: 'list_repo_files',
    description: 'List files in the repository or a subdirectory to understand existing code and structure.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        subpath: { type: Type.STRING, description: 'Relative directory path (empty for repo root)' }
      }
    }
  },
  {
    name: 'read_file',
    description: 'Read a file in the repository to inspect existing conventions and code.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        filePath: { type: Type.STRING, description: 'Relative path to the file' }
      },
      required: ['filePath']
    }
  },
  {
    name: 'write_file',
    description: 'Create or update a source file, test file, or learning guide inside the assigned day folder.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        filePath: { type: Type.STRING, description: 'Relative path inside the allowed targetFolder' },
        content: { type: Type.STRING, description: 'Complete file content' }
      },
      required: ['filePath', 'content']
    }
  },
  {
    name: 'run_command',
    description: 'Run safe Node verification commands such as `node --check <file>` or `node --test <testFile>`.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        command: { type: Type.STRING, description: 'Command starting with node, npm test, or npm run' }
      },
      required: ['command']
    }
  }
];

async function verifyGeneratedArtifacts({ repoRoot, touchedFiles, tools }) {
  const fileContentsByPath = {};
  for (const rel of touchedFiles) {
    try {
      fileContentsByPath[rel] = await fs.readFile(path.resolve(repoRoot, rel), 'utf8');
    } catch {
      fileContentsByPath[rel] = '';
    }
  }

  const diffCheck = validateDiffAndFiles(touchedFiles, fileContentsByPath);
  if (!diffCheck.valid) {
    return {
      testPassed: false,
      lintPassed: false,
      buildPassed: false,
      error: diffCheck.reason,
      fileContentsByPath
    };
  }

  // 1. Syntax / lint verification on all JS/MJS files
  const jsFiles = touchedFiles.filter((f) => /\.(js|mjs|cjs)$/i.test(f));
  for (const f of jsFiles) {
    const check = await tools.run_command({ command: `node --check "${f}"` });
    if (check.exitCode !== 0) {
      return {
        testPassed: false,
        lintPassed: false,
        buildPassed: false,
        error: `Syntax check failed for ${f}: ${check.stderr || check.stdout}`,
        fileContentsByPath
      };
    }
  }

  // 2. Unit test verification (at least one *.test.js file must exist and pass)
  const testFiles = touchedFiles.filter((f) => /\.test\.(js|mjs)$/i.test(f));
  if (testFiles.length === 0) {
    return {
      testPassed: false,
      lintPassed: true,
      buildPassed: false,
      error: 'No unit test file (*.test.js) was created for verification.',
      fileContentsByPath
    };
  }

  const testCmd = `node --test ${testFiles.map((f) => `"${f}"`).join(' ')}`;
  const testRun = await tools.run_command({ command: testCmd });
  if (testRun.exitCode !== 0) {
    const details = [testRun.stdout, testRun.stderr].filter(Boolean).join('\n').slice(0, 4000);
    return {
      testPassed: false,
      lintPassed: true,
      buildPassed: false,
      error: `Unit tests failed:\n${details}`,
      fileContentsByPath
    };
  }

  return {
    testPassed: true,
    lintPassed: true,
    buildPassed: true,
    testOutput: testRun.stdout,
    error: null,
    fileContentsByPath
  };
}

const FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3-flash-preview',
  'gemini-flash-latest',
  'gemini-flash-lite-latest',
  'gemini-3.1-pro-preview'
];

function isRetryableModelError(err) {
  const msg = String(err?.message || err || '');
  return /503|429|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded|NOT_FOUND/i.test(msg);
}

async function generateWithRetryAndFallback(ai, primaryModel, params) {
  const candidates = [primaryModel, ...FALLBACK_MODELS.filter((m) => m !== primaryModel)];
  let lastErr;

  for (const modelName of candidates) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        return await ai.models.generateContent({
          ...params,
          model: modelName
        });
      } catch (err) {
        lastErr = err;
        if (!isRetryableModelError(err)) throw err;
        const waitMs = attempt * 2500;
        console.warn(
          `[MERN60 Agent] Model ${modelName} attempt ${attempt} failed (${err.message?.slice(0, 120)}). Retrying...`
        );
        await new Promise((r) => setTimeout(r, waitMs));
      }
    }
  }

  throw lastErr;
}

export async function executeCodingAgent({
  repoRoot,
  task,
  apiKey,
  model = 'gemini-3.5-flash-lite',
  maxTurns = 12
}) {
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing. Autonomous coding agent requires a valid Gemini API key.');
  }

  const ai = new GoogleGenAI({ apiKey });
  const tools = createWorkspaceTools({
    repoRoot,
    allowedRootRel: task.targetFolder
  });

  const dayStr = String(task.dayNumber).padStart(2, '0');
  const systemInstruction = `You are the MERN60 Autonomous Senior Developer Agent.
Your job is to execute genuine software engineering work for Day ${dayStr} inside "${task.targetFolder}".

Strict Rules:
1. You may ONLY write files inside "${task.targetFolder}/".
2. You MUST create:
   - At least one real, clean ES module source file (e.g. "${task.targetFolder}/index.js" or topic-named module) implementing the assignment with zero external npm dependencies (or only Node built-ins) unless already installed.
   - At least one runnable Node unit test file (e.g. "${task.targetFolder}/solution.test.js") using \`import test from 'node:test'\` and \`import assert from 'node:assert/strict'\`.
   - A comprehensive "${task.targetFolder}/README.md" containing: Learning Objectives, Topic Explanation, Practical Examples, Coding Assignment, Expected Output, Interview Questions, Testing Instructions, and Completion Criteria.
3. Run \`node --check\` and \`node --test\` via \`run_command\` to verify every file passes before finishing.
4. Never include secrets, API keys, or .env content. Never make trivial placeholder files.
5. When finished and all tests pass, return a concise JSON summary: {"commitSummary": "...", "dailySummary": "...", "highlights": ["...", "..."]}.`;

  const userPrompt = `Execute Day ${dayStr} of the MERN60 Challenge:
- Phase: ${task.phase}
- Technology: ${task.technology}
- Topic: ${task.topic}
- Difficulty: ${task.difficulty}
- Target Folder: ${task.targetFolder}
- Learning Objectives: ${(task.learningObjectives || []).join('; ')}
- Assignment: ${task.codingAssignment}
- Expected Output: ${task.expectedOutput}
- Testing Instructions: ${task.testingInstructions}
- Completion Criteria: ${task.completionCriteria}

First inspect the repository if helpful using list_repo_files, then implement the real source code, tests, and README inside "${task.targetFolder}/", and run \`node --test\` to verify everything passes.`;

  const contents = [{ role: 'user', parts: [{ text: userPrompt }] }];
  let finalModelText = '';

  async function runToolLoop(turnsBudget) {
    for (let turn = 0; turn < turnsBudget; turn++) {
      const response = await generateWithRetryAndFallback(ai, model, {
        contents,
        config: {
          systemInstruction,
          temperature: 0.25,
          tools: [{ functionDeclarations: TOOL_DECLARATIONS }]
        }
      });

      const candidate = response.candidates?.[0];
      const parts = candidate?.content?.parts || [];
      contents.push({ role: 'model', parts });

      const functionCalls = parts.filter((p) => p.functionCall).map((p) => p.functionCall);
      if (functionCalls.length === 0) {
        finalModelText = response.text || '';
        break;
      }

      const responseParts = [];
      for (const call of functionCalls) {
        const fn = tools[call.name];
        let result;
        if (!fn) {
          result = { error: `Unknown tool: ${call.name}` };
        } else {
          result = await fn(call.args || {});
        }
        responseParts.push({
          functionResponse: {
            name: call.name,
            response: result
          }
        });
      }

      contents.push({ role: 'user', parts: responseParts });
    }
  }

  await runToolLoop(maxTurns);

  let touchedFiles = tools.getTouchedFiles();
  let verification = await verifyGeneratedArtifacts({
    repoRoot,
    touchedFiles,
    tools
  });

  // Self-repair up to 2 times if syntax/tests/artifacts failed
  for (let repairAttempt = 1; repairAttempt <= 2; repairAttempt++) {
    if (verification.testPassed && verification.buildPassed) break;
    console.warn(
      `[MERN60 Agent] Verification failed on attempt ${repairAttempt}, requesting self-repair: ${verification.error?.slice(0, 200)}`
    );
    contents.push({
      role: 'user',
      parts: [
        {
          text: `Your generated files failed verification with this exact error:\n${verification.error}\n\nInspect/fix the files inside "${task.targetFolder}/" using write_file, verify with run_command (\`node --test\`), and return the final JSON summary.`
        }
      ]
    });
    await runToolLoop(6);
    touchedFiles = tools.getTouchedFiles();
    verification = await verifyGeneratedArtifacts({
      repoRoot,
      touchedFiles,
      tools
    });
  }

  let parsedSummary = {};
  try {
    const jsonMatch = finalModelText.match(/\{[\s\S]*\}/);
    if (jsonMatch) parsedSummary = JSON.parse(jsonMatch[0]);
  } catch {
    // fallback below
  }

  return {
    touchedFiles,
    verification,
    commitSummary:
      parsedSummary.commitSummary || `Implement ${task.topic} exercises and unit tests`,
    dailySummary:
      redactSecrets(parsedSummary.dailySummary || '') ||
      `Completed Day ${dayStr} (${task.topic}) with verified source code and passing unit tests.`,
    highlights: Array.isArray(parsedSummary.highlights)
      ? parsedSummary.highlights.map(String)
      : [`Implemented ${task.topic} in ${task.targetFolder}`, 'Verified with node --test']
  };
}
