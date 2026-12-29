/**
 * Day 15: Advanced Error Handling & Resilience Toolkit (errorKit.js)
 * 
 * Implements:
 * 1. Custom Error Hierarchy extending built-in Error (Base AppError, ValidationError, NotFoundError, AuthError, RateLimitError, ProgrammerError).
 * 2. Operational vs Programmer error distinction with `isOperational` and `assertInvariant`.
 * 3. Result<T, E> utility helpers (`safeTry`, `tryCatch`, `wrapAsync`).
 * 4. Safe JSON parsing utilities (`safeJsonParse`, `safeJsonStringify`).
 * 5. Structured Error Boundary simulator for managing error recovery cascades.
 */

export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true; // Operational errors are expected runtime conditions
    this.timestamp = new Date().toISOString();

    // Capture stack trace if available (V8 environments)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  toJSON() {
    return {
      error: this.name,
      message: this.message,
      statusCode: this.statusCode,
      details: this.details,
      timestamp: this.timestamp,
    };
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Validation Failed', details = null) {
    super(message, 400, details);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource Not Found', details = null) {
    super(message, 404, details);
  }
}

export class AuthError extends AppError {
  constructor(message = 'Authentication Required', details = null) {
    super(message, 401, details);
  }
}

export class RateLimitError extends AppError {
  constructor(message = 'Rate Limit Exceeded', details = null) {
    super(message, 429, details);
  }
}

/**
 * ProgrammerError represents bugs in code (e.g. invalid arguments, broken invariant).
 * These are marked with `isOperational = false` to indicate application crash or immediate alarm required.
 */
export class ProgrammerError extends AppError {
  constructor(message = 'Internal Programmer Error', details = null) {
    super(message, 500, details);
    this.isOperational = false;
  }
}

/**
 * Invariant assertion helper.
 * Throws a ProgrammerError if condition is falsy.
 */
export function assertInvariant(condition, message = 'Assertion failed: Invariant violated') {
  if (!condition) {
    throw new ProgrammerError(message);
  }
}

/**
 * Safe JSON parse returning a fallback value or throwing structured error.
 */
export function safeJsonParse(jsonString, fallback = null) {
  if (typeof jsonString !== 'string') {
    return fallback;
  }
  try {
    return JSON.parse(jsonString);
  } catch (err) {
    return fallback;
  }
}

/**
 * Safe JSON parse with explicit Result return { success, data, error }.
 */
export function safeJsonParseResult(jsonString) {
  if (typeof jsonString !== 'string') {
    return { success: false, data: null, error: new ValidationError('Input must be a string for JSON parsing') };
  }
  try {
    const data = JSON.parse(jsonString);
    return { success: true, data, error: null };
  } catch (err) {
    return { success: false, data: null, error: new ValidationError(`Invalid JSON string: ${err.message}`) };
  }
}

/**
 * Safe JSON stringify that never throws on circular references or BigInts.
 */
export function safeJsonStringify(value, fallback = '{}') {
  try {
    return JSON.stringify(value, (key, val) =>
      typeof val === 'bigint' ? val.toString() : val
    );
  } catch (err) {
    return fallback;
  }
}

/**
 * Result<T, E> helper for synchronous operations.
 * Returns [data, error] tuple.
 */
export function tryCatch(fn, ...args) {
  try {
    const data = fn(...args);
    return [data, null];
  } catch (err) {
    const error = err instanceof AppError ? err : new AppError(err.message || 'Unknown error', 500, err);
    return [null, error];
  }
}

/**
 * Result<T, E> helper for asynchronous operations.
 * Returns Promise<[data, error]> tuple.
 */
export async function tryCatchAsync(asyncFn, ...args) {
  try {
    const data = await asyncFn(...args);
    return [data, null];
  } catch (err) {
    const error = err instanceof AppError ? err : new AppError(err.message || 'Unknown async error', 500, err);
    return [null, error];
  }
}

/**
 * Structured Error Boundary simulator for managing error recovery cascades.
 * Allows registering catch handlers for specific error types or fallbacks.
 */
export class ErrorBoundary {
  constructor() {
    this.handlers = new Map();
    this.fallbackHandler = (err) => {
      throw err;
    };
  }

  catch(ErrorClass, handler) {
    this.handlers.set(ErrorClass, handler);
    return this;
  }

  fallback(handler) {
    this.fallbackHandler = handler;
    return this;
  }

  run(fn) {
    try {
      return fn();
    } catch (err) {
      return this.handleError(err);
    }
  }

  async runAsync(asyncFn) {
    try {
      return await asyncFn();
    } catch (err) {
      return this.handleError(err);
    }
  }

  handleError(err) {
    // Check specific class match or prototype chain
    for (const [ErrClass, handler] of this.handlers.entries()) {
      if (err instanceof ErrClass) {
        return handler(err);
      }
    }
    return this.fallbackHandler(err);
  }
}
