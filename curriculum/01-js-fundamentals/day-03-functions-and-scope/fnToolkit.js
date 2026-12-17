/**
 * Day 03: Functions and Scope in JavaScript
 * Module: fnToolkit.js
 * 
 * Provides robust functional programming utilities:
 * - Scope-isolated counters using closures
 * - Left-to-right function piping (`pipe`)
 * - Right-to-left function composition (`compose`)
 * - Result caching (`memoize`)
 * - Single-execution guards (`once`)
 * - Safe error-catching invocation wrapper (`safeInvoke`)
 */

/**
 * Creates a scope-isolated counter using closure and block scope.
 * 
 * @param {number} [initialValue=0] - Starting value for the counter
 * @returns {Object} Counter API object with increment, decrement, getValue, and reset methods
 */
export function createCounter(initialValue = 0) {
  let count = typeof initialValue === 'number' && Number.isFinite(initialValue) ? initialValue : 0;

  return {
    increment(amount = 1) {
      const delta = typeof amount === 'number' && Number.isFinite(amount) ? amount : 1;
      count += delta;
      return count;
    },
    decrement(amount = 1) {
      const delta = typeof amount === 'number' && Number.isFinite(amount) ? amount : 1;
      count -= delta;
      return count;
    },
    getValue() {
      return count;
    },
    reset(newInitial = initialValue) {
      count = typeof newInitial === 'number' && Number.isFinite(newInitial) ? newInitial : 0;
      return count;
    }
  };
}

/**
 * Performs left-to-right function composition (data pipeline).
 * Example: pipe(f, g)(x) is equivalent to g(f(x)).
 * 
 * @param {...Function} fns - Functions to pipe
 * @returns {Function} Piped composite function
 */
export function pipe(...fns) {
  for (const fn of fns) {
    if (typeof fn !== 'function') {
      throw new TypeError('All arguments passed to pipe must be functions');
    }
  }

  return function (initialValue) {
    return fns.reduce((acc, fn) => fn(acc), initialValue);
  };
}

/**
 * Performs right-to-left function composition (mathematical composition).
 * Example: compose(f, g)(x) is equivalent to f(g(x)).
 * 
 * @param {...Function} fns - Functions to compose
 * @returns {Function} Composed function
 */
export function compose(...fns) {
  for (const fn of fns) {
    if (typeof fn !== 'function') {
      throw new TypeError('All arguments passed to compose must be functions');
    }
  }

  return function (initialValue) {
    return fns.reduceRight((acc, fn) => fn(acc), initialValue);
  };
}

/**
 * Memoizes a pure function by caching results based on serialized arguments.
 * 
 * @param {Function} fn - Function to memoize
 * @returns {Function} Memoized wrapper function with a clearCache method
 */
export function memoize(fn) {
  if (typeof fn !== 'function') {
    throw new TypeError('memoize expects a function argument');
  }

  const cache = new Map();

  const memoized = function (...args) {
    // Serialize arguments to use as a Map key
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };

  memoized.clearCache = () => cache.clear();
  memoized.cacheSize = () => cache.size;

  return memoized;
}

/**
 * Ensures a function is executed at most once, returning the initial result on subsequent calls.
 * 
 * @param {Function} fn - Function to guard
 * @returns {Function} Guarded function
 */
export function once(fn) {
  if (typeof fn !== 'function') {
    throw new TypeError('once expects a function argument');
  }

  let called = false;
  let result;

  return function (...args) {
    if (!called) {
      called = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}

/**
 * Safely invokes a function, catching any exceptions and returning a fallback default value.
 * 
 * @param {Function} fn - Function to execute safely
 * @param {any} [defaultValue=null] - Value to return if fn throws an error
 * @param {...any} args - Arguments to pass to fn
 * @returns {any} Result of fn or defaultValue
 */
export function safeInvoke(fn, defaultValue = null, ...args) {
  if (typeof fn !== 'function') {
    return defaultValue;
  }

  try {
    return fn(...args);
  } catch (err) {
    return defaultValue;
  }
}
