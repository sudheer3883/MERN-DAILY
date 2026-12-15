/**
 * Day 01: Variables, Data Types, and Operators in JavaScript
 * Module: converter.js
 * 
 * Provides robust utility functions covering:
 * - Primitive type validation and differentiation
 * - Strict vs loose comparisons (=== vs ==)
 * - Currency, temperature, and compound interest calculations
 * - Safe nullish coalescing (??) and optional chaining (?.) defaults
 */

/**
 * Returns the exact JavaScript primitive or reference type category.
 * Differentiates null from objects, arrays, and standard primitives.
 * 
 * @param {any} value - The value to inspect
 * @returns {string} The type name (e.g., 'string', 'number', 'boolean', 'null', 'undefined', 'symbol', 'bigint', 'array', 'object')
 */
export function getExactType(value) {
  if (value === null) {
    return 'null';
  }
  if (Array.isArray(value)) {
    return 'array';
  }
  return typeof value;
}

/**
 * Validates if a value is a valid finite numeric primitive (excluding NaN and Infinity).
 * 
 * @param {any} value - Value to check
 * @returns {boolean} True if finite number
 */
export function isValidNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Formats a numeric value as currency using Intl.NumberFormat or fallback string.
 * Uses nullish coalescing for default options/currency.
 * 
 * @param {number} amount - The amount to format
 * @param {string} [currency='USD'] - Currency code
 * @param {string} [locale='en-US'] - Locale string
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount, currency = 'USD', locale = 'en-US') {
  const safeAmount = isValidNumber(amount) ? amount : 0;
  const safeCurrency = currency ?? 'USD';
  const safeLocale = locale ?? 'en-US';

  try {
    return new Intl.NumberFormat(safeLocale, {
      style: 'currency',
      currency: safeCurrency,
    }).format(safeAmount);
  } catch {
    return `$${safeAmount.toFixed(2)}`;
  }
}

/**
 * Converts temperature between Celsius and Fahrenheit.
 * 
 * @param {number} temp - Temperature value
 * @param {string} [unit='C'] - Target unit ('C' or 'F')
 * @returns {number} Converted temperature rounded to 2 decimal places
 */
export function convertTemperature(temp, unit = 'C') {
  if (!isValidNumber(temp)) {
    throw new TypeError('Temperature must be a valid finite number');
  }

  const targetUnit = (unit ?? 'C').toUpperCase();
  if (targetUnit === 'F') {
    // Celsius to Fahrenheit: (C * 9/5) + 32
    return Number(((temp * 9) / 5 + 32).toFixed(2));
  } else if (targetUnit === 'C') {
    // Fahrenheit to Celsius: (F - 32) * 5/9
    return Number((((temp - 32) * 5) / 9).toFixed(2));
  } else {
    throw new Error('Invalid temperature unit. Use "C" or "F".');
  }
}

/**
 * Calculates compound interest with safe default handling.
 * Formula: A = P(1 + r/n)^(nt)
 * 
 * @param {Object} params - Investment parameters
 * @param {number} params.principal - Initial principal balance
 * @param {number} params.rate - Annual interest rate (e.g. 0.05 for 5%)
 * @param {number} [params.timesCompounded=12] - Compound frequency per year (default monthly = 12)
 * @param {number} params.years - Investment duration in years
 * @returns {number} Final amount rounded to 2 decimal places
 */
export function calculateCompoundInterest({ principal, rate, timesCompounded, years }) {
  const p = isValidNumber(principal) ? principal : 0;
  const r = isValidNumber(rate) ? rate : 0;
  const n = timesCompounded ?? 12;
  const t = isValidNumber(years) ? years : 0;

  if (p < 0 || r < 0 || n <= 0 || t < 0) {
    throw new RangeError('Financial parameters cannot be negative (except rate if deflationary, but usually >= 0)');
  }

  const amount = p * Math.pow(1 + r / n, n * t);
  return Number(amount.toFixed(2));
}

/**
 * Safely extracts user profile details using optional chaining (?.) and nullish coalescing (??).
 * 
 * @param {Object} [user] - User object
 * @returns {Object} Sanitized user profile summary
 */
export function sanitizeUserProfile(user) {
  const name = user?.profile?.fullName ?? user?.username ?? 'Anonymous';
  const age = user?.profile?.age ?? 18;
  const isActive = user?.status?.isActive ?? false;
  const tags = user?.metadata?.tags ?? [];

  return {
    name,
    age,
    isActive,
    tags,
  };
}

/**
 * Compares two values strictly vs loosely to demonstrate type coercion pitfalls.
 * 
 * @param {any} a - First value
 * @param {any} b - Second value
 * @returns {Object} Comparison results
 */
export function compareValues(a, b) {
  return {
    strictEqual: a === b, // === checks both value and type
    looseEqual: a == b,   // == performs type coercion
    typeA: getExactType(a),
    typeB: getExactType(b),
  };
}
