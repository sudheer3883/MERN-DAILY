import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isPalindrome,
  areAnagrams,
  toTitleCase,
  camelToKebab,
  longestUniqueSubstringLength,
  longestUniqueSubstring
} from './stringProblems.js';

// ==========================================
// 1. isPalindrome Tests
// ==========================================
test('isPalindrome handles basic palindromes', () => {
  assert.equal(isPalindrome('racecar'), true);
  assert.equal(isPalindrome('madam'), true);
  assert.equal(isPalindrome('hello'), false);
});

test('isPalindrome handles mixed case, spaces, and punctuation', () => {
  assert.equal(isPalindrome('A man, a plan, a canal: Panama'), true);
  assert.equal(isPalindrome('No \'x\' in Nixon'), true);
  assert.equal(isPalindrome('Was it a car or a cat I saw?'), true);
});

test('isPalindrome handles empty and whitespace-only strings', () => {
  assert.equal(isPalindrome(''), true);
  assert.equal(isPalindrome('   '), true);
  assert.equal(isPalindrome('!@#$'), true);
});

test('isPalindrome throws TypeError on non-string input', () => {
  assert.throws(() => isPalindrome(12345), /TypeError/);
});

// ==========================================
// 2. areAnagrams Tests
// ==========================================
test('areAnagrams validates true anagram pairs', () => {
  assert.equal(areAnagrams('listen', 'silent'), true);
  assert.equal(areAnagrams('triangle', 'integral'), true);
  assert.equal(areAnagrams('Astronomer', 'Moon starer'), true);
});

test('areAnagrams validates non-anagrams correctly', () => {
  assert.equal(areAnagrams('hello', 'world'), false);
  assert.equal(areAnagrams('abc', 'abcd'), false);
});

test('areAnagrams handles case insensitivity and punctuation', () => {
  assert.equal(areAnagrams('Debit card!', 'Bad credit?'), true);
});

test('areAnagrams throws TypeError on invalid inputs', () => {
  assert.throws(() => areAnagrams('test', null), /TypeError/);
});

// ==========================================
// 3. toTitleCase Tests
// ==========================================
test('toTitleCase formats standard sentences correctly', () => {
  assert.equal(toTitleCase('javascript fundamentals and string methods'), 'JavaScript Fundamentals and String Methods');
  assert.equal(toTitleCase('the quick brown fox jumps over the lazy dog'), 'The Quick Brown Fox Jumps Over the Lazy Dog');
});

test('toTitleCase handles hyphens and punctuation', () => {
  assert.equal(toTitleCase('post-mortem analysis of state-of-the-art systems'), 'Post-Mortem Analysis of State-of-the-Art Systems');
});

test('toTitleCase handles empty and whitespace strings', () => {
  assert.equal(toTitleCase(''), '');
  assert.equal(toTitleCase('   '), '');
});

test('toTitleCase throws TypeError on non-string input', () => {
  assert.throws(() => toTitleCase(42), /TypeError/);
});

// ==========================================
// 4. camelToKebab Tests
// ==========================================
test('camelToKebab converts camelCase and PascalCase to kebab-case', () => {
  assert.equal(camelToKebab('backgroundColor'), 'background-color');
  assert.equal(camelToKebab('DOMParser'), 'dom-parser');
  assert.equal(camelToKebab('XMLHttpRequest'), 'xml-http-request');
  assert.equal(camelToKebab('already-kebab'), 'already-kebab');
});

test('camelToKebab handles empty and single word strings', () => {
  assert.equal(camelToKebab(''), '');
  assert.equal(camelToKebab('hello'), 'hello');
});

test('camelToKebab throws TypeError on non-string input', () => {
  assert.throws(() => camelToKebab({}), /TypeError/);
});

// ==========================================
// 5. longestUniqueSubstring Tests
// ==========================================
test('longestUniqueSubstring finds longest substring without repeating characters', () => {
  assert.equal(longestUniqueSubstringLength('abcabcbb'), 3); // 'abc'
  assert.equal(longestUniqueSubstringLength('bbbbb'), 1);    // 'b'
  assert.equal(longestUniqueSubstringLength('pwwkew'), 3);   // 'wke'
  assert.equal(longestUniqueSubstringLength(''), 0);         // ''
});

test('longestUniqueSubstring helper returns actual substring string', () => {
  assert.equal(longestUniqueSubstring('abcabcbb'), 'abc');
  assert.equal(longestUniqueSubstring('pwwkew'), 'wke');
  assert.equal(longestUniqueSubstring(''), '');
});

test('longestUniqueSubstring throws TypeError on non-string input', () => {
  assert.throws(() => longestUniqueSubstringLength(123), /TypeError/);
});
