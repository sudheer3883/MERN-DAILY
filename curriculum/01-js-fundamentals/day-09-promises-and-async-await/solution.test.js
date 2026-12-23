/**
 * Day 09: Promises and Async/Await
 * Test Suite: solution.test.js
 * 
 * Tests promiseRetry, withTimeout, promisePool, and batchFetcher.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  promiseRetry,
  withTimeout,
  promisePool,
  batchFetcher
} from './asyncQueue.js';

test('promiseRetry - recovers after transient failures and succeeds', async () => {
  let attempts = 0;
  const flakyTask = async () => {
    attempts++;
    if (attempts < 3) {
      throw new Error(`Transient failure on attempt ${attempts}`);
    }
    return 'success-data';
  };

  const retryLogs = [];
  const result = await promiseRetry(flakyTask, {
    retries: 3,
    delayMs: 10,
    backoffFactor: 1,
    onRetry: (err, attempt) => {
      retryLogs.push({ attempt, message: err.message });
    }
  });

  assert.equal(result, 'success-data');
  assert.equal(attempts, 3);
  assert.equal(retryLogs.length, 2);
  assert.equal(retryLogs[0].attempt, 1);
  assert.equal(retryLogs[1].attempt, 2);
});

test('promiseRetry - exhausts retries and throws last error when failures persist', async () => {
  let attempts = 0;
  const alwaysFails = async () => {
    attempts++;
    throw new Error(`Permanent failure #${attempts}`);
  };

  await assert.rejects(
    async () => {
      await promiseRetry(alwaysFails, {
        retries: 2,
        delayMs: 5
      });
    },
    /Permanent failure #3/
  );

  assert.equal(attempts, 3); // Initial attempt + 2 retries
});

test('withTimeout - resolves successfully if task completes before timeout', async () => {
  const fastTask = async () => {
    await new Promise(resolve => setTimeout(resolve, 20));
    return 'fast-result';
  };

  const result = await withTimeout(fastTask, 100, 'Custom Timeout');
  assert.equal(result, 'fast-result');
});

test('withTimeout - rejects with timeout error if task takes too long', async () => {
  const slowTask = async () => {
    await new Promise(resolve => setTimeout(resolve, 150));
    return 'slow-result';
  };

  await assert.rejects(
    async () => {
      await withTimeout(slowTask, 30, 'Operation timed out after 30ms');
    },
    /Operation timed out after 30ms/
  );
});

test('promisePool - executes tasks with strict concurrency cap and preserves order', async () => {
  let activeCount = 0;
  let maxObservedConcurrency = 0;

  const createMockTask = (id, delay) => {
    return async () => {
      activeCount++;
      maxObservedConcurrency = Math.max(maxObservedConcurrency, activeCount);
      await new Promise(resolve => setTimeout(resolve, delay));
      activeCount--;
      return `result-${id}`;
    };
  };

  // 6 tasks with various delays
  const tasks = [
    createMockTask(1, 40),
    createMockTask(2, 10),
    createMockTask(3, 30),
    createMockTask(4, 20),
    createMockTask(5, 10),
    createMockTask(6, 15)
  ];

  const concurrencyLimit = 2;
  const startTime = Date.now();
  const results = await promisePool(tasks, concurrencyLimit);
  const duration = Date.now() - startTime;

  assert.deepEqual(results, [
    'result-1',
    'result-2',
    'result-3',
    'result-4',
    'result-5',
    'result-6'
  ]);

  // Concurrency should never exceed 2
  assert.ok(maxObservedConcurrency <= concurrencyLimit, `Max concurrency ${maxObservedConcurrency} exceeded limit ${concurrencyLimit}`);
  assert.ok(maxObservedConcurrency > 1, 'Concurrency pool should utilize concurrency');
});

test('promisePool - handles task rejections properly by propagating error', async () => {
  const tasks = [
    async () => 'ok-1',
    async () => { throw new Error('Task 2 crashed'); },
    async () => 'ok-3'
  ];

  await assert.rejects(
    async () => {
      await promisePool(tasks, 2);
    },
    /Task 2 crashed/
  );
});

test('batchFetcher - uses Promise.allSettled to gather successes and failures with summary', async () => {
  const tasks = [
    async () => 'User 1',
    async () => { throw new Error('User 2 not found'); },
    async () => 'User 3',
    async () => { throw new Error('Database timeout'); },
    async () => 'User 5'
  ];

  const batchResult = await batchFetcher(tasks);

  assert.equal(batchResult.successes.length, 3);
  assert.equal(batchResult.failures.length, 2);

  assert.equal(batchResult.summary.total, 5);
  assert.equal(batchResult.summary.successful, 3);
  assert.equal(batchResult.summary.failed, 2);
  assert.equal(batchResult.summary.successRate, '60.00%');

  assert.equal(batchResult.successes[0].value, 'User 1');
  assert.equal(batchResult.successes[0].index, 0);
  assert.equal(batchResult.successes[1].value, 'User 3');
  assert.equal(batchResult.successes[1].index, 2);

  assert.equal(batchResult.failures[0].index, 1);
  assert.match(batchResult.failures[0].reason.message, /User 2 not found/);
  assert.equal(batchResult.failures[1].index, 3);
  assert.match(batchResult.failures[1].reason.message, /Database timeout/);
});

test('batchFetcher - handles empty task list gracefully', async () => {
  const batchResult = await batchFetcher([]);
  assert.deepEqual(batchResult.successes, []);
  assert.deepEqual(batchResult.failures, []);
  assert.deepEqual(batchResult.summary, {
    total: 0,
    successful: 0,
    failed: 0,
    successRate: '0.00%'
  });
});
