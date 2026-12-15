/**
 * Unit Tests for Day 01: Variables, Data Types, and Operators
 * Target File: converter.js
 * Framework: node:test & node:assert/strict
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getExactType,
  isValidNumber,
  formatCurrency,
  convertTemperature,
  calculateCompoundInterest,
  sanitizeUserProfile,
  compareValues,
} from './converter.js';

test('1. getExactType differentiates primitives, null, and reference types', () => {
  assert.equal(getExactType('hello'), 'string');
  assert.equal(getExactType(42), 'number');
  assert.equal(getExactType(true), 'boolean');
  assert.equal(getExactType(null), 'null');
  assert.equal(getExactType(undefined), 'undefined');
  assert.equal(getExactType(Symbol('id')), 'symbol');
  assert.equal(getExactType(10n), 'bigint');
  assert.equal(getExactType([1, 2, 3]), 'array');
  assert.equal(getExactType({ a: 1 }), 'object');
});

test('2. isValidNumber correctly identifies finite numbers and rejects NaN, Infinity, and non-numbers', () => {
  assert.equal(isValidNumber(100), true);
  assert.equal(isValidNumber(0), true);
  assert.equal(isValidNumber(-3.14), true);
  assert.equal(isValidNumber(NaN), false);
  assert.equal(isValidNumber(Infinity), false);
  assert.equal(isValidNumber('123'), false);
  assert.equal(isValidNumber(null), false);
});

test('3. formatCurrency formats amounts correctly and defaults via nullish coalescing', () => {
  assert.equal(formatCurrency(1234.56, 'USD', 'en-US'), '$1,234.56');
  assert.equal(formatCurrency(100, undefined, undefined), '$100.00');
  assert.equal(formatCurrency(NaN, 'USD'), '$0.00');
});

test('4. convertTemperature converts Celsius and Fahrenheit accurately', () => {
  assert.equal(convertTemperature(0, 'F'), 32);
  assert.equal(convertTemperature(100, 'F'), 212);
  assert.equal(convertTemperature(32, 'C'), 0);
  assert.equal(convertTemperature(212, 'C'), 100);

  assert.throws(() => convertTemperature('hot', 'C'), TypeError);
  assert.throws(() => convertTemperature(25, 'K'), Error);
});

test('5. calculateCompoundInterest computes accurate compounding totals', () => {
  // $1000 at 5% annual interest compounded monthly for 1 year -> ~1051.16
  const result = calculateCompoundInterest({
    principal: 1000,
    rate: 0.05,
    timesCompounded: 12,
    years: 1,
  });
  assert.equal(result, 1051.16);

  // Testing defaults and edge cases (NaN / missing)
  const zeroResult = calculateCompoundInterest({
    principal: NaN,
    rate: 0.05,
    years: 2,
  });
  assert.equal(zeroResult, 0);

  assert.throws(() => calculateCompoundInterest({ principal: -100, rate: 0.05, years: 1 }), RangeError);
});

test('6. sanitizeUserProfile handles optional chaining (?.) and nullish coalescing (??) safely', () => {
  const completeUser = {
    profile: { fullName: 'Alice Smith', age: 30 },
    status: { isActive: true },
    metadata: { tags: ['admin', 'pro'] },
  };
  
  const sanitized1 = sanitizeUserProfile(completeUser);
  assert.deepEqual(sanitized1, {
    name: 'Alice Smith',
    age: 30,
    isActive: true,
    tags: ['admin', 'pro'],
  });

  const emptyUser = null;
  const sanitized2 = sanitizeUserProfile(emptyUser);
  assert.deepEqual(sanitized2, {
    name: 'Anonymous',
    age: 18,
    isActive: false,
    tags: [],
  });
});

test('7. compareValues demonstrates strict (===) vs loose (==) equality and type inspection', () => {
  const comp1 = compareValues(0, false);
  assert.equal(comp1.strictEqual, false);
  assert.equal(comp1.looseEqual, true); // 0 == false due to coercion
  assert.equal(comp1.typeA, 'number');
  assert.equal(comp1.typeB, 'boolean');

  const comp2 = compareValues(5, '5');
  assert.equal(comp2.strictEqual, false);
  assert.equal(comp2.looseEqual, true); // 5 == '5' due to string coercion
});
