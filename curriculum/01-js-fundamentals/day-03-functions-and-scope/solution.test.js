/**
 * Unit Tests for Day 03: Functions and Scope
 * Module: solution.test.js
 * 
 * Verifies:
 * - createCounter (scope-isolated closure counters)
 * - pipe (left-to-right function composition)
 * - compose (right-to-left function composition)
 * - memoize (caching repeated inputs and cache hits)
 * - once (execution guard running at most once)
 * - safeInvoke (error handling wrapper)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createCounter,
  pipe,
  compose,
  memoize,
  once,
  safeInvoke
} from './fnToolkit.js';

test('1. createCounter maintains scope-isolated state and supports increment, decrement, reset', () => {
  const counterA = createCounter(10);
  const counterB = createCounter(100);

  assert.equal(counterA.getValue(), 10);
  assert.equal(counterB.getValue(), 100);

  assert.equal(counterA.increment(5), 15);
  assert.equal(counterA.increment(), 16); // default amount 1
  assert.equal(counterB.decrement(10), 90);

  assert.equal(counterA.getValue(), 16);
  assert.equal(counterB.getValue(), 90);

  assert.equal(counterA.reset(0), 0);
  assert.equal(counterA.getValue(), 0);
  assert.equal(counterB.getValue(), 90); // counterB is independent
});

test('2. pipe evaluates functions left-to-right correctly', () => {
  const add2 = (x) => x + 2;
  const multiply3 = (x) => x * 3;
  const square = (x) => x * x;

  // pipe(add2, multiply3, square)(3)
  // 3 + 2 = 5 -> 5 * 3 = 15 -> 15 * 15 = 225
  const piped = pipe(add2, multiply3, square);
  assert.equal(piped(3), 225);

  // Single function pipe
  const single = pipe((x) => x + 10);
  assert.equal(single(5), 15);

  // Invalid argument type check
  assert.throws(() => {
    pipe(add2, 'not a function');
  }, TypeError);
});

test('3. compose evaluates functions right-to-left correctly', () => {
  const add2 = (x) => x + 2;
  const multiply3 = (x) => x * 3;
  const square = (x) => x * x;

  // compose(square, multiply3, add2)(3) evaluates right-to-left:
  // add2(3) = 5 -> multiply3(5) = 15 -> square(15) = 225
  const composed = compose(square, multiply3, add2);
  assert.equal(composed(3), 225);

  // Invalid argument type check
  assert.throws(() => {
    compose(123);
  }, TypeError);
});

test('4. memoize caches repeated function inputs and tracks cache size', () => {
  let callCount = 0;
  const expensiveAdd = (a, b) => {
    callCount++;
    return a + b;
  };

  const memoizedAdd = memoize(expensiveAdd);

  assert.equal(memoizedAdd.cacheSize(), 0);

  // First call computes result
  assert.equal(memoizedAdd(2, 3), 5);
  assert.equal(callCount, 1);
  assert.equal(memoizedAdd.cacheSize(), 1);

  // Second call with same arguments hits cache
  assert.equal(memoizedAdd(2, 3), 5);
  assert.equal(callCount, 1); // callCount should NOT increase
  assert.equal(memoizedAdd.cacheSize(), 1);

  // Different arguments computes new result
  assert.equal(memoizedAdd(3, 4), 7);
  assert.equal(callCount, 2);
  assert.equal(memoizedAdd.cacheSize(), 2);

  // Clear cache
  memoizedAdd.clearCache();
  assert.equal(memoizedAdd.cacheSize(), 0);
  assert.equal(memoizedAdd(2, 3), 5);
  assert.equal(callCount, 3);
});

test('5. once guarantees underlying function executes at most once', () => {
  let executionCount = 0;
  const initializeSystem = (prefix) => {
    executionCount++;
    return `${prefix}-initialized-${executionCount}`;
  };

  const initOnce = once(initializeSystem);

  assert.equal(executionCount, 0);

  // First call executes function
  const res1 = initOnce('app');
  assert.equal(res1, 'app-initialized-1');
  assert.equal(executionCount, 1);

  // Subsequent calls return cached result from first execution without re-running
  const res2 = initOnce('app');
  assert.equal(res2, 'app-initialized-1');
  assert.equal(executionCount, 1);

  const res3 = initOnce('other-prefix');
  assert.equal(res3, 'app-initialized-1');
  assert.equal(executionCount, 1);
});

test('6. safeInvoke safely catches errors and returns fallback default values', () => {
  const riskyFn = (shouldThrow) => {
    if (shouldThrow) {
      throw new Error('Boom!');
    }
    return 'success';
  };

  assert.equal(safeInvoke(riskyFn, 'fallback', false), 'success');
  assert.equal(safeInvoke(riskyFn, 'fallback', true), 'fallback');
  assert.equal(safeInvoke(null, 'default'), 'default');
});
