import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AppError,
  ValidationError,
  NotFoundError,
  AuthError,
  RateLimitError,
  ProgrammerError,
  assertInvariant,
  safeJsonParse,
  safeJsonParseResult,
  safeJsonStringify,
  tryCatch,
  tryCatchAsync,
  ErrorBoundary,
} from './errorKit.js';

test('Custom Error Hierarchy - instanceof checks and properties', () => {
  const baseErr = new AppError('General failure', 500, { code: 'GEN_1' });
  assert.ok(baseErr instanceof Error);
  assert.ok(baseErr instanceof AppError);
  assert.equal(baseErr.message, 'General failure');
  assert.equal(baseErr.statusCode, 500);
  assert.equal(baseErr.isOperational, true);
  assert.deepEqual(baseErr.details, { code: 'GEN_1' });
  assert.equal(baseErr.name, 'AppError');
  assert.ok(typeof baseErr.timestamp === 'string');

  const valErr = new ValidationError('Invalid email format', { field: 'email' });
  assert.ok(valErr instanceof Error);
  assert.ok(valErr instanceof AppError);
  assert.ok(valErr instanceof ValidationError);
  assert.equal(valErr.statusCode, 400);
  assert.equal(valErr.name, 'ValidationError');

  const notFoundErr = new NotFoundError('User not found');
  assert.ok(notFoundErr instanceof NotFoundError);
  assert.equal(notFoundErr.statusCode, 404);

  const authErr = new AuthError('Token expired');
  assert.ok(authErr instanceof AuthError);
  assert.equal(authErr.statusCode, 401);

  const rateErr = new RateLimitError('Too many requests');
  assert.ok(rateErr instanceof RateLimitError);
  assert.equal(rateErr.statusCode, 429);

  const progErr = new ProgrammerError('Null pointer dereference');
  assert.ok(progErr instanceof ProgrammerError);
  assert.equal(progErr.statusCode, 500);
  assert.equal(progErr.isOperational, false, 'Programmer errors must be marked non-operational');
});

test('Error JSON serialization - toJSON method returns structured payload', () => {
  const err = new ValidationError('Invalid form', { field: 'username' });
  const json = err.toJSON();

  assert.equal(json.error, 'ValidationError');
  assert.equal(json.message, 'Invalid form');
  assert.equal(json.statusCode, 400);
  assert.deepEqual(json.details, { field: 'username' });
  assert.ok(json.timestamp);
});

test('Invariant Assertions - throws ProgrammerError on falsy conditions', () => {
  assert.doesNotThrow(() => {
    assertInvariant(true, 'Should not throw');
  });

  assert.throws(
    () => {
      assertInvariant(null, 'Must be defined');
    },
    (err) => {
      assert.ok(err instanceof ProgrammerError);
      assert.equal(err.message, 'Must be defined');
      assert.equal(err.isOperational, false);
      return true;
    }
  );
});

test('Safe JSON Parsing helpers - safeJsonParse and safeJsonParseResult', () => {
  const validJson = '{"name": "Alice", "age": 30}';
  const invalidJson = '{"name": "Alice", bad json}';

  // safeJsonParse
  assert.deepEqual(safeJsonParse(validJson), { name: 'Alice', age: 30 });
  assert.deepEqual(safeJsonParse(invalidJson, { fallback: true }), { fallback: true });
  assert.equal(safeJsonParse(123, 'fallback'), 'fallback');

  // safeJsonParseResult
  const successRes = safeJsonParseResult(validJson);
  assert.equal(successRes.success, true);
  assert.deepEqual(successRes.data, { name: 'Alice', age: 30 });
  assert.equal(successRes.error, null);

  const failRes = safeJsonParseResult(invalidJson);
  assert.equal(failRes.success, false);
  assert.equal(failRes.data, null);
  assert.ok(failRes.error instanceof ValidationError);

  const nonStringRes = safeJsonParseResult(undefined);
  assert.equal(nonStringRes.success, false);
  assert.ok(nonStringRes.error instanceof ValidationError);

  // safeJsonStringify
  const circular = {};
  circular.self = circular;
  assert.equal(safeJsonStringify(circular, '["circular"]'), '["circular"]');
  assert.equal(safeJsonStringify({ val: 10n }), '{"val":"10"}');
});

test('tryCatch and tryCatchAsync - Result tuple helpers', () => {
  // Synchronous success
  const [data1, err1] = tryCatch((x) => x * 2, 21);
  assert.equal(data1, 42);
  assert.equal(err1, null);

  // Synchronous failure
  const [data2, err2] = tryCatch(() => {
    throw new NotFoundError('Item missing');
  });
  assert.equal(data2, null);
  assert.ok(err2 instanceof NotFoundError);
  assert.equal(err2.statusCode, 404);

  // Synchronous native error wrapping
  const [data3, err3] = tryCatch(() => {
    throw new TypeError('Type mismatch');
  });
  assert.equal(data3, null);
  assert.ok(err3 instanceof AppError);
  assert.equal(err3.message, 'Type mismatch');
  assert.equal(err3.statusCode, 500);

  // Asynchronous success
  async function asyncAdd(a, b) {
    return a + b;
  }
  return tryCatchAsync(asyncAdd, 10, 20).then(([data4, err4]) => {
    assert.equal(data4, 30);
    assert.equal(err4, null);

    // Asynchronous failure
    return tryCatchAsync(async () => {
      throw new AuthError('Unauthorized access');
    }).then(([data5, err5]) => {
      assert.equal(data5, null);
      assert.ok(err5 instanceof AuthError);
      assert.equal(err5.statusCode, 401);
    });
  });
});

test('ErrorBoundary - structured error interception and recovery', () => {
  const boundary = new ErrorBoundary()
    .catch(NotFoundError, (err) => ({ recovered: true, type: 'Not Found', message: err.message }))
    .catch(ValidationError, (err) => ({ recovered: true, type: 'Validation', details: err.details }))
    .fallback((err) => ({ recovered: false, error: err.message }));

  // Test NotFound recovery
  const res1 = boundary.run(() => {
    throw new NotFoundError('Post not found');
  });
  assert.deepEqual(res1, { recovered: true, type: 'Not Found', message: 'Post not found' });

  // Test ValidationError recovery
  const res2 = boundary.run(() => {
    throw new ValidationError('Bad email', { field: 'email' });
  });
  assert.deepEqual(res2, { recovered: true, type: 'Validation', details: { field: 'email' } });

  // Test Fallback for unhandled error
  const res3 = boundary.run(() => {
    throw new Error('Database connection dropped');
  });
  assert.deepEqual(res3, { recovered: false, error: 'Database connection dropped' });

  // Test Async ErrorBoundary
  return boundary.runAsync(async () => {
    throw new NotFoundError('Async resource missing');
  }).then((asyncRes) => {
    assert.deepEqual(asyncRes, { recovered: true, type: 'Not Found', message: 'Async resource missing' });
  });
});
