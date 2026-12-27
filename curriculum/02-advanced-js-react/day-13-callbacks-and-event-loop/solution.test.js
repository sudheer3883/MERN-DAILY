import test from 'node:test';
import assert from 'node:assert/strict';
import { EventLoopSimulator, promisify, TaskScheduler } from './eventLoopLab.js';

test('EventLoopSimulator: Traces correct execution order (Sync -> Microtask -> Macrotask)', async () => {
  const simulator = new EventLoopSimulator();
  const log = await simulator.runSimulation();

  assert.ok(Array.isArray(log), 'Log should be an array');
  assert.ok(log.length >= 6, 'Log should contain at least 6 steps');

  // Verify exact relative ordering
  const syncStartIdx = log.indexOf('1. Sync: Start');
  const syncEndIdx = log.indexOf('2. Sync: End');
  const micro1Idx = log.findIndex((item) => item.includes('Microtask: queueMicrotask'));
  const microPromise1Idx = log.findIndex((item) => item.includes('Microtask: Promise.then 1'));
  const macro1Idx = log.findIndex((item) => item.includes('Macrotask: setTimeout 1'));

  assert.equal(syncStartIdx, 0, 'Sync Start must be first');
  assert.equal(syncEndIdx, 1, 'Sync End must be second');

  // Microtasks must run before macrotasks
  assert.ok(micro1Idx > syncEndIdx, 'Microtask should run after sync code');
  assert.ok(microPromise1Idx > syncEndIdx, 'Promise.then should run after sync code');
  assert.ok(micro1Idx < macro1Idx, 'Microtasks must execute before Macrotasks');
  assert.ok(microPromise1Idx < macro1Idx, 'Promise microtasks must execute before Macrotasks');
});

test('promisify: Successfully converts Node-style success callback to resolved Promise', async () => {
  // Mock Node-style async function
  const mockNodeAsyncAdd = (a, b, callback) => {
    setTimeout(() => {
      if (typeof a !== 'number' || typeof b !== 'number') {
        callback(new Error('Arguments must be numbers'));
      } else {
        callback(null, a + b);
      }
    }, 10);
  };

  const promiseAdd = promisify(mockNodeAsyncAdd);
  const result = await promiseAdd(10, 20);
  assert.equal(result, 30, 'Promisified function should resolve with the correct sum');
});

test('promisify: Successfully catches errors and rejects Promise', async () => {
  const mockNodeAsyncFail = (cb) => {
    setTimeout(() => {
      cb(new Error('Database connection failed'));
    }, 5);
  };

  const promiseFail = promisify(mockNodeAsyncFail);
  await assert.rejects(
    async () => {
      await promiseFail();
    },
    {
      name: 'Error',
      message: 'Database connection failed',
    },
    'Should reject with the error provided by callback'
  );
});

test('TaskScheduler: Batches tasks correctly and prevents CPU starvation', async () => {
  let batchedResults = [];
  const scheduler = new TaskScheduler((batch) => {
    batchedResults.push(batch);
  }, 15);

  scheduler.addTask('task1');
  scheduler.addTask('task2');
  scheduler.addTask('task3');

  assert.equal(batchedResults.length, 0, 'Should not execute synchronously');

  // Wait for scheduler timer
  await new Promise((resolve) => setTimeout(resolve, 40));

  assert.equal(batchedResults.length, 1, 'Should batch all tasks into a single run');
  assert.deepEqual(batchedResults[0], ['task1', 'task2', 'task3'], 'Batch should contain all tasks in order');
});
