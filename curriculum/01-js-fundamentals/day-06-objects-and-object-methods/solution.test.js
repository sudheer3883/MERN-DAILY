import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isPlainObject,
  pick,
  omit,
  deepMerge,
  deepEqual,
  flattenObject
} from './objectUtils.js';

test('isPlainObject validates plain objects correctly', () => {
  assert.strictEqual(isPlainObject({}), true);
  assert.strictEqual(isPlainObject({ a: 1 }), true);
  assert.strictEqual(isPlainObject(Object.create(null)), true);
  assert.strictEqual(isPlainObject(null), false);
  assert.strictEqual(isPlainObject([]), false);
  assert.strictEqual(isPlainObject(new Date()), false);
  assert.strictEqual(isPlainObject(/abc/), false);
  assert.strictEqual(isPlainObject(123), false);
});

test('pick extracts specified keys without mutating original object', () => {
  const original = { a: 1, b: 2, c: 3 };
  const picked = pick(original, ['a', 'c']);

  assert.deepStrictEqual(picked, { a: 1, c: 3 });
  assert.deepStrictEqual(original, { a: 1, b: 2, c: 3 }); // no mutation
  assert.deepStrictEqual(pick(original, ['a', 'nonexistent']), { a: 1 });
});

test('pick throws TypeError for invalid arguments', () => {
  assert.throws(() => pick(null, ['a']), TypeError);
  assert.throws(() => pick({ a: 1 }, 'not-an-array'), TypeError);
});

test('omit excludes specified keys without mutating original object', () => {
  const original = { a: 1, b: 2, c: 3 };
  const omitted = omit(original, ['b']);

  assert.deepStrictEqual(omitted, { a: 1, c: 3 });
  assert.deepStrictEqual(original, { a: 1, b: 2, c: 3 }); // no mutation
});

test('omit throws TypeError for invalid arguments', () => {
  assert.throws(() => omit(null, ['a']), TypeError);
  assert.throws(() => omit({ a: 1 }, 'not-an-array'), TypeError);
});

test('deepMerge recursively merges nested objects without mutating inputs', () => {
  const obj1 = {
    a: 1,
    b: { x: 10, y: 20 },
    c: [1, 2]
  };

  const obj2 = {
    b: { y: 30, z: 40 },
    d: 50
  };

  const merged = deepMerge(obj1, obj2);

  assert.deepStrictEqual(merged, {
    a: 1,
    b: { x: 10, y: 30, z: 40 },
    c: [1, 2],
    d: 50
  });

  // Verify inputs are not mutated
  assert.deepStrictEqual(obj1.b, { x: 10, y: 20 });
});

test('deepEqual compares primitives, objects, dates, regexps, and arrays accurately', () => {
  const date1 = new Date('2025-01-01');
  const date2 = new Date('2025-01-01');
  const date3 = new Date('2026-01-01');

  assert.strictEqual(deepEqual(1, 1), true);
  assert.strictEqual(deepEqual('hello', 'hello'), true);
  assert.strictEqual(deepEqual({ a: 1, b: { c: 2 } }, { a: 1, b: { c: 2 } }), true);
  assert.strictEqual(deepEqual({ a: 1 }, { a: 2 }), false);
  assert.strictEqual(deepEqual([1, 2, { x: 3 }], [1, 2, { x: 3 }]), true);
  assert.strictEqual(deepEqual(date1, date2), true);
  assert.strictEqual(deepEqual(date1, date3), false);
  assert.strictEqual(deepEqual(/abc/i, /abc/i), true);
  assert.strictEqual(deepEqual(/abc/i, /xyz/i), false);
});

test('deepEqual handles circular references correctly', () => {
  const circA = { name: 'A' };
  circA.self = circA;

  const circB = { name: 'A' };
  circB.self = circB;

  const circC = { name: 'C' };
  circC.self = circA;

  assert.strictEqual(deepEqual(circA, circB), true);
  assert.strictEqual(deepEqual(circA, circC), false);
});

test('flattenObject flattens nested objects with dot notation', () => {
  const nested = {
    user: {
      profile: {
        name: 'Alice',
        age: 30
      },
      settings: {
        theme: 'dark'
      }
    },
    active: true
  };

  const flattened = flattenObject(nested);

  assert.deepStrictEqual(flattened, {
    'user.profile.name': 'Alice',
    'user.profile.age': 30,
    'user.settings.theme': 'dark',
    'active': true
  });
});

test('flattenObject throws TypeError on invalid input', () => {
  assert.throws(() => flattenObject(null), TypeError);
  assert.throws(() => flattenObject('not an object'), TypeError);
});
