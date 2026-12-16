/**
 * Unit Tests for Day 02: Conditional Statements and Loops
 * Target File: analyzer.js
 * Framework: node:test & node:assert/strict
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateMultiplicationTable,
  generatePrimeSieve,
  generateFizzBuzzVariant,
  menuRouter,
  analyzeObjectProperties,
  findFirstIndexForOf,
} from './analyzer.js';

test('1. generateMultiplicationTable builds correct N x N matrices and handles boundary conditions', () => {
  const table3 = generateMultiplicationTable(3);
  assert.deepEqual(table3, [
    [1, 2, 3],
    [2, 4, 6],
    [3, 6, 9],
  ]);

  // Boundary conditions: 0, negative, invalid inputs
  assert.deepEqual(generateMultiplicationTable(0), []);
  assert.deepEqual(generateMultiplicationTable(-5), []);
  assert.deepEqual(generateMultiplicationTable(NaN), []);
  assert.deepEqual(generateMultiplicationTable('3'), []);
});

test('2. generatePrimeSieve calculates correct primes up to N and handles edge conditions', () => {
  const primes10 = generatePrimeSieve(10);
  assert.deepEqual(primes10, [2, 3, 5, 7]);

  const primes20 = generatePrimeSieve(20);
  assert.deepEqual(primes20, [2, 3, 5, 7, 11, 13, 17, 19]);

  // Boundary conditions: n < 2
  assert.deepEqual(generatePrimeSieve(1), []);
  assert.deepEqual(generatePrimeSieve(0), []);
  assert.deepEqual(generatePrimeSieve(-10), []);
  assert.deepEqual(generatePrimeSieve(NaN), []);
});

test('3. generateFizzBuzzVariant evaluates multiples of 3, 5, 7 correctly', () => {
  // 1 to 15
  const fb15 = generateFizzBuzzVariant(15);
  assert.equal(fb15[0], '1');
  assert.equal(fb15[2], 'Fizz');   // 3
  assert.equal(fb15[4], 'Buzz');   // 5
  assert.equal(fb15[5], 'Fizz');   // 6
  assert.equal(fb15[6], 'Whizz');  // 7
  assert.equal(fb15[14], 'FizzBuzz'); // 15 (divisible by 3 and 5)

  // Test 21 (divisible by 3 and 7 -> FizzWhizz)
  const fb21 = generateFizzBuzzVariant(21);
  assert.equal(fb21[20], 'FizzWhizz');

  // Boundary conditions: n <= 0
  assert.deepEqual(generateFizzBuzzVariant(0), []);
  assert.deepEqual(generateFizzBuzzVariant(-3), []);
});

test('4. menuRouter correctly routes commands using switch-case, ternary operators, and loops', () => {
  // Route TABLE
  const tableResult = menuRouter('TABLE', { n: 2 });
  assert.deepEqual(tableResult, [[1, 2], [2, 4]]);

  // Route PRIMES
  const primesResult = menuRouter('PRIMES', { n: 5 });
  assert.deepEqual(primesResult, [2, 3, 5]);

  // Route FIZZBUZZ
  const fbResult = menuRouter('FIZZBUZZ', { n: 3 });
  assert.deepEqual(fbResult, ['1', '2', 'Fizz']);

  // Route CHECK_EVEN (Ternary expression)
  assert.equal(menuRouter('CHECK_EVEN', { n: 4 }), 'Even');
  assert.equal(menuRouter('CHECK_EVEN', { n: 7 }), 'Odd');
  assert.deepEqual(menuRouter('CHECK_EVEN', { n: 'abc' }), { error: 'Invalid number parameter' });

  // Route SUM_RANGE (While loop with continue/break)
  assert.equal(menuRouter('SUM_RANGE', { min: 1, max: 5 }), 15); // 1+2+3+4+5 = 15
  assert.equal(menuRouter('SUM_RANGE', { min: -2, max: 3 }), 6); // -2, -1 skipped by continue; 0+1+2+3 = 6

  // Unknown command
  assert.deepEqual(menuRouter('UNKNOWN', {}), { error: 'Unknown command: UNKNOWN' });
});

test('5. analyzeObjectProperties inspects object keys and values using for...in', () => {
  const obj = { role: 'developer', level: 'senior', active: true };
  const analysis = analyzeObjectProperties(obj);
  assert.equal(analysis.count, 3);
  assert.equal(analysis.properties.length, 3);
  assert.equal(analysis.properties[0].key, 'role');
  assert.equal(analysis.properties[0].value, 'developer');

  // Invalid or empty object
  assert.deepEqual(analyzeObjectProperties(null), { count: 0, properties: [] });
  assert.deepEqual(analyzeObjectProperties([1, 2]), { count: 0, properties: [] });
});

test('6. findFirstIndexForOf iterates with for...of and returns correct early index', () => {
  const items = [10, 20, 30, 40, 20];
  assert.equal(findFirstIndexForOf(items, 30), 2);
  assert.equal(findFirstIndexForOf(items, 20), 1);
  assert.equal(findFirstIndexForOf(items, 99), -1);
  assert.equal(findFirstIndexForOf(null, 10), -1);
});
