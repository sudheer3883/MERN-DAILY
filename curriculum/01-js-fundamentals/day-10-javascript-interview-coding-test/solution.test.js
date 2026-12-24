/**
 * Day 10: JavaScript Interview Coding Test
 * Test Suite: solution.test.js
 * 
 * Comprehensive automated tests covering all 12 interview algorithms,
 * including normal cases, edge cases, type validation, and boundary conditions.
 * Total assertions: 30+ assertions across 12 test blocks.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  reverseString,
  isPalindrome,
  isPrime,
  factorial,
  fibonacci,
  isArmstrong,
  reverseNumber,
  sumOfDigits,
  secondLargest,
  removeDuplicates,
  isAnagram,
  fizzBuzz
} from './interviewAlgorithms.js';

test('1. reverseString - reverses strings correctly', () => {
  assert.equal(reverseString('hello'), 'olleh');
  assert.equal(reverseString('JavaScript'), 'tpircSavaJ');
  assert.equal(reverseString('a'), 'a');
  assert.equal(reverseString(''), '');
  assert.throws(() => reverseString(123), /TypeError/);
});

test('2. isPalindrome - validates palindromes accurately', () => {
  assert.equal(isPalindrome('racecar'), true);
  assert.equal(isPalindrome('A man, a plan, a canal: Panama'), true);
  assert.equal(isPalindrome('hello'), false);
  assert.equal(isPalindrome('No ' + ' ' + 'on'), true);
  assert.equal(isPalindrome(''), true);
  assert.throws(() => isPalindrome(null), /TypeError/);
});

test('3. isPrime - identifies prime numbers correctly', () => {
  assert.equal(isPrime(2), true);
  assert.equal(isPrime(3), true);
  assert.equal(isPrime(11), true);
  assert.equal(isPrime(97), true);
  assert.equal(isPrime(1), false);
  assert.equal(isPrime(4), false);
  assert.equal(isPrime(9), false);
  assert.equal(isPrime(-7), false);
  assert.throws(() => isPrime(5.5), /TypeError/);
});

test('4. factorial - computes factorials accurately', () => {
  assert.equal(factorial(0), 1);
  assert.equal(factorial(1), 1);
  assert.equal(factorial(5), 120);
  assert.equal(factorial(6), 720);
  assert.throws(() => factorial(-1), /TypeError/);
  assert.throws(() => factorial(3.5), /TypeError/);
});

test('5. fibonacci - generates Fibonacci sequences correctly', () => {
  assert.deepEqual(fibonacci(0), []);
  assert.deepEqual(fibonacci(1), [0]);
  assert.deepEqual(fibonacci(2), [0, 1]);
  assert.deepEqual(fibonacci(5), [0, 1, 1, 2, 3]);
  assert.deepEqual(fibonacci(8), [0, 1, 1, 2, 3, 5, 8, 13]);
  assert.throws(() => fibonacci(-2), /TypeError/);
});

test('6. isArmstrong - validates Armstrong (Narcissistic) numbers', () => {
  assert.equal(isArmstrong(153), true); // 1^3 + 5^3 + 3^3 = 153
  assert.equal(isArmstrong(370), true);
  assert.equal(isArmstrong(9474), true); // 4-digit Armstrong number
  assert.equal(isArmstrong(123), false);
  assert.equal(isArmstrong(0), true);
  assert.throws(() => isArmstrong(-153), /TypeError/);
});

test('7. reverseNumber - reverses signed integer digits', () => {
  assert.equal(reverseNumber(123), 321);
  assert.equal(reverseNumber(-456), -654);
  assert.equal(reverseNumber(120), 21);
  assert.equal(reverseNumber(0), 0);
  assert.throws(() => reverseNumber('123'), /TypeError/);
});

test('8. sumOfDigits - calculates sum of digits correctly', () => {
  assert.equal(sumOfDigits(123), 6);
  assert.equal(sumOfDigits(4567), 22);
  assert.equal(sumOfDigits(9), 9);
  assert.equal(sumOfDigits(0), 0);
  assert.throws(() => sumOfDigits(-12), /TypeError/);
});

test('9. secondLargest - finds second largest number without full sort', () => {
  assert.equal(secondLargest([10, 5, 20, 8, 20]), 10);
  assert.equal(secondLargest([1, 2, 3, 4, 5]), 4);
  assert.equal(secondLargest([5, 5, 5]), null);
  assert.equal(secondLargest([42]), null);
  assert.equal(secondLargest([]), null);
  assert.throws(() => secondLargest('not-an-array'), /TypeError/);
});

test('10. removeDuplicates - filters duplicate elements preserving order', () => {
  assert.deepEqual(removeDuplicates([1, 2, 2, 3, 4, 1, 5]), [1, 2, 3, 4, 5]);
  assert.deepEqual(removeDuplicates(['apple', 'banana', 'apple', 'orange']), ['apple', 'banana', 'orange']);
  assert.deepEqual(removeDuplicates([]), []);
  assert.throws(() => removeDuplicates(123), /TypeError/);
});

test('11. isAnagram - checks anagram relationships between strings', () => {
  assert.equal(isAnagram('listen', 'silent'), true);
  assert.equal(isAnagram('Astronomer', 'Moon starer'), true);
  assert.equal(isAnagram('hello', 'world'), false);
  assert.equal(isAnagram('abc', 'abcd'), false);
  assert.throws(() => isAnagram(123, '123'), /TypeError/);
});

test('12. fizzBuzz - generates FizzBuzz array up to n', () => {
  assert.deepEqual(fizzBuzz(5), ['1', '2', 'Fizz', '4', 'Buzz']);
  assert.deepEqual(fizzBuzz(15)[14], 'FizzBuzz');
  assert.deepEqual(fizzBuzz(3), ['1', '2', 'Fizz']);
  assert.throws(() => fizzBuzz(0), /TypeError/);
  assert.throws(() => fizzBuzz(-5), /TypeError/);
});
