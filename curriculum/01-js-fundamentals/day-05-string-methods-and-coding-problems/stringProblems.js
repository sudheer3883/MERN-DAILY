/**
 * @file stringProblems.js
 * @description Day 05 Assignment: String Methods and Coding Problems
 * Implements robust string utility functions:
 * 1. isPalindrome(str) - Palindrome validation (ignoring non-alphanumeric chars & case, Unicode-safe)
 * 2. areAnagrams(str1, str2) - Anagram validation (frequency counter, case-insensitive)
 * 3. toTitleCase(str) - Title-case formatter (handles hyphenated, apostrophes, minor words correctly)
 * 4. camelToKebab(str) - CamelCase to kebab-case converter
 * 5. longestUniqueSubstring(str) - Longest substring without repeating characters (O(n) sliding window)
 */

/**
 * 1. Palindrome Check
 * Checks if a string is a palindrome after normalizing (ignoring non-alphanumeric characters and case).
 * Unicode-safe iteration and filtering.
 * 
 * @param {string} str 
 * @returns {boolean}
 */
export function isPalindrome(str) {
  if (typeof str !== 'string') {
    throw new TypeError('Input must be a string');
  }

  // Filter alphanumeric characters and normalize to lowercase
  // Using regex /[\p{L}\p{N}]/u for Unicode-safe alphanumeric matching
  let cleaned = '';
  for (const char of str) {
    if (/[\p{L}\p{N}]/u.test(char)) {
      cleaned += char.toLowerCase();
    }
  }

  if (cleaned.length === 0) {
    return true; // Empty string or string with no alphanumeric characters is considered a palindrome
  }

  let left = 0;
  let right = cleaned.length - 1;

  while (left < right) {
    if (cleaned[left] !== cleaned[right]) {
      return false;
    }
    left++;
    right--;
  }

  return true;
}

/**
 * 2. Anagram Validator
 * Checks if two strings are anagrams of each other (ignoring case and whitespace/punctuation).
 * 
 * @param {string} str1 
 * @param {string} str2 
 * @returns {boolean}
 */
export function areAnagrams(str1, str2) {
  if (typeof str1 !== 'string' || typeof str2 !== 'string') {
    throw new TypeError('Inputs must be strings');
  }

  const clean1 = str1.toLowerCase().replace(/[\W_]/g, '');
  const clean2 = str2.toLowerCase().replace(/[\W_]/g, '');

  if (clean1.length !== clean2.length) {
    return false;
  }

  const freq = {};

  for (const char of clean1) {
    freq[char] = (freq[char] || 0) + 1;
  }

  for (const char of clean2) {
    if (!freq[char]) {
      return false;
    }
    freq[char]--;
  }

  return true;
}

/**
 * 3. Title-Case Formatter
 * Capitalizes the first letter of each word in a string, with intelligent handling of minor words 
 * (unless first/last word), hyphens, and proper capitalization of known terms like JavaScript.
 * 
 * Minor words typically left lowercase (unless at start/end): a, an, the, and, but, or, for, nor, on, at, to, by, with, in.
 * 
 * @param {string} str 
 * @returns {string}
 */
export function toTitleCase(str) {
  if (typeof str !== 'string') {
    throw new TypeError('Input must be a string');
  }

  const trimmed = str.trim();
  if (trimmed === '') return '';

  const minorWords = new Set(['a', 'an', 'the', 'and', 'but', 'or', 'for', 'nor', 'on', 'at', 'to', 'by', 'with', 'in', 'of']);

  // Split by whitespace
  const words = trimmed.split(/\s+/);

  const capitalizedWords = words.map((word, index) => {
    // Handle hyphenated words like "post-mortem" or "state-of-the-art"
    const subParts = word.split('-');
    const formattedSubParts = subParts.map((sub, subIdx) => {
      if (sub === '') return '';
      
      const lower = sub.toLowerCase();
      const isFirstOrLast = (index === 0 && subIdx === 0) || (index === words.length - 1 && subIdx === subParts.length - 1);
      
      if (minorWords.has(lower) && !isFirstOrLast) {
        return lower;
      }

      // Special check for JavaScript casing or default title casing
      if (lower === 'javascript') {
        return 'JavaScript';
      }

      return sub.charAt(0).toUpperCase() + sub.slice(1).toLowerCase();
    });

    return formattedSubParts.join('-');
  });

  return capitalizedWords.join(' ');
}

/**
 * 4. CamelCase to Kebab-Case Converter
 * Converts camelCase or PascalCase strings to kebab-case.
 * Examples: "backgroundColor" -> "background-color", "DOMParser" -> "dom-parser", "XMLHttpRequest" -> "xml-http-request".
 * 
 * @param {string} str 
 * @returns {string}
 */
export function camelToKebab(str) {
  if (typeof str !== 'string') {
    throw new TypeError('Input must be a string');
  }

  if (str.trim() === '') return '';

  return str
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();
}

/**
 * 5. Longest Substring Without Repeating Characters
 * Finds the length of the longest substring without repeating characters in O(n) time.
 * Uses Sliding Window technique with a Map tracking character indices.
 * 
 * @param {string} str 
 * @returns {number} Length of longest unique substring
 */
export function longestUniqueSubstringLength(str) {
  if (typeof str !== 'string') {
    throw new TypeError('Input must be a string');
  }

  if (str.length === 0) return 0;

  let maxLength = 0;
  let left = 0;
  const charIndexMap = new Map();

  for (let right = 0; right < str.length; right++) {
    const char = str[right];

    if (charIndexMap.has(char) && charIndexMap.get(char) >= left) {
      left = charIndexMap.get(char) + 1;
    }

    charIndexMap.set(char, right);
    maxLength = Math.max(maxLength, right - left + 1);
  }

  return maxLength;
}

/**
 * Returns the actual longest substring without repeating characters.
 * @param {string} str 
 * @returns {string}
 */
export function longestUniqueSubstring(str) {
  if (typeof str !== 'string') {
    throw new TypeError('Input must be a string');
  }

  if (str.length === 0) return '';

  let maxLength = 0;
  let startIdx = 0;
  let left = 0;
  const charIndexMap = new Map();

  for (let right = 0; right < str.length; right++) {
    const char = str[right];

    if (charIndexMap.has(char) && charIndexMap.get(char) >= left) {
      left = charIndexMap.get(char) + 1;
    }

    charIndexMap.set(char, right);
    
    const currentLength = right - left + 1;
    if (currentLength > maxLength) {
      maxLength = currentLength;
      startIdx = left;
    }
  }

  return str.substr(startIdx, maxLength);
}
