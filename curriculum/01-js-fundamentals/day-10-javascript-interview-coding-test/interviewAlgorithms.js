/**
 * Day 10: JavaScript Interview Coding Test
 * Module: interviewAlgorithms.js
 * 
 * Implements 12 classic JavaScript interview coding problems from scratch
 * with optimized time and space complexity (Big-O analysis included).
 */

/**
 * 1. Reverse String
 * Reverses a given string without using built-in Array.prototype.reverse().
 * 
 * @param {string} str - Input string
 * @returns {string} Reversed string
 * @time O(n) - Iterates through characters once
 * @space O(n) - Creates new character array or string
 */
export function reverseString(str) {
  if (typeof str !== 'string') {
    throw new TypeError('Input must be a string');
  }
  let reversed = '';
  for (let i = str.length - 1; i >= 0; i--) {
    reversed += str[i];
  }
  return reversed;
}

/**
 * 2. Palindrome Check
 * Checks if a string reads the same forwards and backwards (ignoring case & non-alphanumeric if needed, or strict string comparison).
 * Here we implement a robust alphanumeric-only case-insensitive palindrome check or strict check. Let's do case-insensitive alphanumeric normalization.
 * 
 * @param {string} str - Input string
 * @returns {boolean} True if palindrome, false otherwise
 * @time O(n) - Scanning and comparing characters
 * @space O(n) - Normalized string storage
 */
export function isPalindrome(str) {
  if (typeof str !== 'string') {
    throw new TypeError('Input must be a string');
  }
  // Normalize: lowercase and remove non-alphanumeric chars
  const cleaned = str.toLowerCase().replace(/[^a-z0-9]/g, '');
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
 * 3. Prime Number Check
 * Determines if an integer is a prime number (greater than 1, only divisible by 1 and itself).
 * 
 * @param {number} n - Integer to check
 * @returns {boolean} True if prime, false otherwise
 * @time O(sqrt(n)) - Trial division up to square root of n
 * @space O(1) - Constant auxiliary space
 */
export function isPrime(n) {
  if (typeof n !== 'number' || !Number.isInteger(n)) {
    throw new TypeError('Input must be an integer');
  }
  if (n <= 1) return false;
  if (n <= 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;

  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
}

/**
 * 4. Factorial
 * Computes the factorial of a non-negative integer n (n!).
 * 
 * @param {number} n - Non-negative integer
 * @returns {number} Factorial result
 * @time O(n) - Iterative loop from 1 to n
 * @space O(1) - Constant auxiliary space
 */
export function factorial(n) {
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 0) {
    throw new TypeError('Input must be a non-negative integer');
  }
  if (n === 0 || n === 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}

/**
 * 5. Fibonacci Sequence
 * Generates an array of the first n Fibonacci numbers (F(0)=0, F(1)=1, F(2)=1, ...).
 * 
 * @param {number} n - Number of Fibonacci numbers to generate
 * @returns {number[]} Array of Fibonacci numbers
 * @time O(n) - Loop from 0 to n-1
 * @space O(n) - Array storing n elements
 */
export function fibonacci(n) {
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 0) {
    throw new TypeError('Input must be a non-negative integer');
  }
  if (n === 0) return [];
  if (n === 1) return [0];

  const fib = [0, 1];
  for (let i = 2; i < n; i++) {
    fib.push(fib[i - 1] + fib[i - 2]);
  }
  return fib;
}

/**
 * 6. Armstrong Number
 * Checks if a number is an Armstrong number (Narcissistic number), where the sum of its digits each raised to the power of the number of digits equals the number itself.
 * For example: 153 -> 1^3 + 5^3 + 3^3 = 1 + 125 + 27 = 153.
 * 
 * @param {number} n - Integer to check
 * @returns {boolean} True if Armstrong number, false otherwise
 * @time O(d) where d is the number of digits (log10(n))
 * @space O(d) for string representation of digits
 */
export function isArmstrong(n) {
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 0) {
    throw new TypeError('Input must be a non-negative integer');
  }
  const str = String(n);
  const power = str.length;
  let sum = 0;

  for (let i = 0; i < power; i++) {
    sum += Math.pow(Number(str[i]), power);
  }
  return sum === n;
}

/**
 * 7. Reverse Number
 * Reverses the digits of a signed integer (e.g., 123 -> 321, -456 -> -654, 120 -> 21).
 * 
 * @param {number} n - Integer to reverse
 * @returns {number} Reversed integer
 * @time O(d) where d is the number of digits
 * @space O(d) or O(1)
 */
export function reverseNumber(n) {
  if (typeof n !== 'number' || !Number.isInteger(n)) {
    throw new TypeError('Input must be an integer');
  }
  const isNegative = n < 0;
  const absStr = String(Math.abs(n));
  let reversedStr = '';

  for (let i = absStr.length - 1; i >= 0; i--) {
    reversedStr += absStr[i];
  }

  const result = Number(reversedStr) * (isNegative ? -1 : 1);
  // Optional 32-bit integer overflow check can be included if required by strict platforms, 
  // but standard JS safe integer range is used.
  return result;
}

/**
 * 8. Sum of Digits
 * Computes the sum of all digits in a given non-negative integer.
 * 
 * @param {number} n - Non-negative integer
 * @returns {number} Sum of digits
 * @time O(d) where d is number of digits
 * @space O(d) for digit iteration
 */
export function sumOfDigits(n) {
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 0) {
    throw new TypeError('Input must be a non-negative integer');
  }
  let sum = 0;
  let temp = n;
  while (temp > 0) {
    sum += temp % 10;
    temp = Math.floor(temp / 10);
  }
  return sum;
}

/**
 * 9. Second Largest Number
 * Finds the second largest number in an array of numbers without sorting the entire array.
 * 
 * @param {number[]} arr - Array of numbers
 * @returns {number|null} Second largest number, or null if fewer than 2 unique elements exist
 * @time O(n) - Single pass through the array
 * @space O(1) - Constant auxiliary space
 */
export function secondLargest(arr) {
  if (!Array.isArray(arr)) {
    throw new TypeError('Input must be an array');
  }
  if (arr.length < 2) return null;

  let largest = -Infinity;
  let second = -Infinity;

  for (let i = 0; i < arr.length; i++) {
    const num = arr[i];
    if (typeof num !== 'number' || Number.isNaN(num)) {
      continue; // or throw error, but skipping non-numbers or handling gracefully
    }
    if (num > largest) {
      second = largest;
      largest = num;
    } else if (num > second && num < largest) {
      second = num;
    }
  }

  return second === -Infinity ? null : second;
}

/**
 * 10. Remove Duplicates
 * Removes duplicate values from an array while preserving original insertion order.
 * 
 * @param {any[]} arr - Input array
 * @returns {any[]} New array with unique elements
 * @time O(n) - Using Set lookup and insertion
 * @space O(n) - Set and result array storage
 */
export function removeDuplicates(arr) {
  if (!Array.isArray(arr)) {
    throw new TypeError('Input must be an array');
  }
  const seen = new Set();
  const unique = [];
  for (let i = 0; i < arr.length; i++) {
    const item = arr[i];
    if (!seen.has(item)) {
      seen.add(item);
      unique.push(item);
    }
  }
  return unique;
}

/**
 * 11. Anagram Check
 * Determines if two strings are anagrams of each other (contain exact same characters with same frequencies, ignoring case and whitespace).
 * 
 * @param {string} str1 - First string
 * @param {string} str2 - Second string
 * @returns {boolean} True if anagrams, false otherwise
 * @time O(n + m) - Character counting frequency map
 * @space O(n + m) or O(k) where k is character alphabet size
 */
export function isAnagram(str1, str2) {
  if (typeof str1 !== 'string' || typeof str2 !== 'string') {
    throw new TypeError('Inputs must be strings');
  }

  const clean1 = str1.toLowerCase().replace(/[^a-z0-9]/g, '');
  const clean2 = str2.toLowerCase().replace(/[^a-z0-9]/g, '');

  if (clean1.length !== clean2.length) return false;

  const charMap = new Map();

  for (let i = 0; i < clean1.length; i++) {
    const char = clean1[i];
    charMap.set(char, (charMap.get(char) || 0) + 1);
  }

  for (let i = 0; i < clean2.length; i++) {
    const char = clean2[i];
    if (!charMap.has(char)) return false;
    const count = charMap.get(char);
    if (count === 1) {
      charMap.delete(char);
    } else {
      charMap.set(char, count - 1);
    }
  }

  return charMap.size === 0;
}

/**
 * 12. FizzBuzz
 * Generates an array of strings from 1 to n where:
 * - Multiples of 3 are "Fizz"
 * - Multiples of 5 are "Buzz"
 * - Multiples of both 3 and 5 are "FizzBuzz"
 * - Other numbers are the number as a string.
 * 
 * @param {number} n - Upper limit integer
 * @returns {string[]} FizzBuzz array
 * @time O(n) - Iterates from 1 to n
 * @space O(n) - Result array of n strings
 */
export function fizzBuzz(n) {
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 1) {
    throw new TypeError('Input must be a positive integer');
  }

  const result = [];
  for (let i = 1; i <= n; i++) {
    const div3 = i % 3 === 0;
    const div5 = i % 5 === 0;

    if (div3 && div5) {
      result.push('FizzBuzz');
    } else if (div3) {
      result.push('Fizz');
    } else if (div5) {
      result.push('Buzz');
    } else {
      result.push(String(i));
    }
  }
  return result;
}
