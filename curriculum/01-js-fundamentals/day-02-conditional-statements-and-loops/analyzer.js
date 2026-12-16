/**
 * Day 02: Conditional Statements and Loops in JavaScript
 * Module: analyzer.js
 * 
 * Provides robust utility functions covering:
 * - Branching logic (if/else, switch, ternary expressions)
 * - Iteration constructs (for, while, do-while, for...of, for...in)
 * - Control flow execution (break, continue, early returns)
 * - Assignment implementations: Multiplication Table, Prime Sieve up to N, FizzBuzz Variant, Menu-Driven Switch Router
 */

/**
 * Generates an N x N multiplication table as a 2D array of numbers.
 * Boundary conditions: if n <= 0, returns an empty array [].
 * 
 * @param {number} n - The size of the multiplication table (1 to n)
 * @returns {number[][]} 2D array representing the table
 */
export function generateMultiplicationTable(n) {
  if (typeof n !== 'number' || !Number.isFinite(n) || n <= 0) {
    return [];
  }

  const table = [];
  for (let i = 1; i <= n; i++) {
    const row = [];
    for (let j = 1; j <= n; j++) {
      row.push(i * j);
    }
    table.push(row);
  }
  return table;
}

/**
 * Generates all prime numbers up to N using the Sieve of Eratosthenes algorithm.
 * Boundary conditions: if n < 2, returns an empty array [].
 * 
 * @param {number} n - Upper limit (inclusive)
 * @returns {number[]} Array of prime numbers up to n
 */
export function generatePrimeSieve(n) {
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 2) {
    return [];
  }

  // Sieve of Eratosthenes boolean array initialized to true
  const isPrime = new Array(n + 1).fill(true);
  isPrime[0] = false;
  isPrime[1] = false;

  for (let p = 2; p * p <= n; p++) {
    if (isPrime[p]) {
      for (let i = p * p; i <= n; i += p) {
        isPrime[i] = false;
      }
    }
  }

  const primes = [];
  for (let i = 2; i <= n; i++) {
    if (isPrime[i]) {
      primes.push(i);
    }
  }
  return primes;
}

/**
 * Evaluates a FizzBuzz variant sequence up to N.
 * Rules:
 * - Divisible by 3 and 5: "FizzBuzz"
 * - Divisible by 3: "Fizz"
 * - Divisible by 5: "Buzz"
 * - Divisible by 7 (bonus rule / variant condition): "Whizz" (or combined appropriately, or standard FizzBuzz with 7 -> "Whizz")
 * Let's define the FizzBuzz variant clearly:
 * - Multiples of 3: "Fizz"
 * - Multiples of 5: "Buzz"
 * - Multiples of 7: "Whizz"
 * - Combinations (e.g., 3 & 5 -> "FizzBuzz", 3 & 7 -> "FizzWhizz", 5 & 7 -> "BuzzWhizz", 3 & 5 & 7 -> "FizzBuzzWhizz")
 * - Otherwise: the number as a string.
 * Boundary conditions: if n <= 0, returns [].
 * 
 * @param {number} n - Upper limit (inclusive)
 * @returns {string[]} Array of FizzBuzz variant strings
 */
export function generateFizzBuzzVariant(n) {
  if (typeof n !== 'number' || !Number.isFinite(n) || n <= 0) {
    return [];
  }

  const result = [];
  for (let i = 1; i <= n; i++) {
    let str = '';
    if (i % 3 === 0) str += 'Fizz';
    if (i % 5 === 0) str += 'Buzz';
    if (i % 7 === 0) str += 'Whizz';

    result.push(str === '' ? String(i) : str);
  }
  return result;
}

/**
 * Menu-driven switch router that processes commands and parameters.
 * Demonstrates switch-case branching, default cases, early returns, and ternary expressions.
 * 
 * Commands:
 * - 'TABLE': expects params.n, returns multiplication table
 * - 'PRIMES': expects params.n, returns prime sieve
 * - 'FIZZBUZZ': expects params.n, returns fizzbuzz variant
 * - 'CHECK_EVEN': expects params.n, returns ternary-evaluated string ('Even' or 'Odd')
 * - 'SUM_RANGE': expects params.min and params.max, sums numbers using a while loop with continue/break
 * - Default: returns { error: 'Unknown command' }
 * 
 * @param {string} command - Operation command
 * @param {Object} [params={}] - Parameters object
 * @returns {any} Result of the routed command
 */
export function menuRouter(command, params = {}) {
  const safeCommand = (typeof command === 'string' ? command : '').trim().toUpperCase();
  const safeParams = params && typeof params === 'object' ? params : {};

  switch (safeCommand) {
    case 'TABLE':
      return generateMultiplicationTable(safeParams.n);

    case 'PRIMES':
      return generatePrimeSieve(safeParams.n);

    case 'FIZZBUZZ':
      return generateFizzBuzzVariant(safeParams.n);

    case 'CHECK_EVEN': {
      const num = safeParams.n;
      if (typeof num !== 'number' || !Number.isFinite(num)) {
        return { error: 'Invalid number parameter' };
      }
      // Ternary expression demonstration
      return num % 2 === 0 ? 'Even' : 'Odd';
    }

    case 'SUM_RANGE': {
      let min = safeParams.min;
      let max = safeParams.max;
      if (typeof min !== 'number' || typeof max !== 'number' || !Number.isFinite(min) || !Number.isFinite(max)) {
        return { error: 'Invalid min or max parameters' };
      }
      if (min > max) {
        // Swap or return 0
        [min, max] = [max, min];
      }

      let sum = 0;
      let current = min;
      while (current <= max) {
        // Example using continue / break control flow guards
        if (current < 0) {
          current++;
          continue; // skip negative numbers in sum
        }
        if (current > 10000) {
          break; // safety break for huge ranges
        }
        sum += current;
        current++;
      }
      return sum;
    }

    default:
      return { error: `Unknown command: ${command}` };
  }
}

/**
 * Iterates through an object's properties using for...in and collects keys and values.
 * 
 * @param {Object} obj - Object to inspect
 * @returns {Object} Summarized properties count and entries
 */
export function analyzeObjectProperties(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { count: 0, properties: [] };
  }

  const properties = [];
  let count = 0;

  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      count++;
      properties.push({ key, value: obj[key] });
    }
  }

  return { count, properties };
}

/**
 * Iterates through an iterable collection using for...of with early return/break on condition.
 * 
 * @param {number[]} numbers - Array of numbers
 * @param {number} target - Target value to find
 * @returns {number} Index of target or -1 if not found
 */
export function findFirstIndexForOf(numbers, target) {
  if (!Array.isArray(numbers)) {
    return -1;
  }

  let index = 0;
  for (const num of numbers) {
    if (num === target) {
      return index; // Early return
    }
    index++;
  }
  return -1;
}
