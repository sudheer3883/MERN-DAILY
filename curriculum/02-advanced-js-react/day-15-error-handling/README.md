# Day 15: Advanced Error Handling & Resilience Toolkit

## Learning Objectives
- Design and implement custom Error subclasses (`ValidationError`, `NotFoundError`, `AuthError`, `RateLimitError`, `ProgrammerError`) extending built-in `Error`.
- Differentiate operational errors (expected runtime conditions like network failure or invalid user input) from programmer bugs (`ProgrammerError` / broken invariants).
- Implement Result tuple helpers (`tryCatch` and `tryCatchAsync`) for clean functional error flow.
- Build robust JSON parsing/stringifying utilities (`safeJsonParse`, `safeJsonParseResult`, `safeJsonStringify`).
- Create structured `ErrorBoundary` classes for declarative error recovery cascades.

---

## Topic Explanation

Robust error handling is what separates production-grade JavaScript applications from fragile prototypes. In modern applications, errors fall into two primary categories:

1. **Operational Errors (Expected Runtime Anomalies):**
   - Examples: Invalid user input, expired auth tokens, network timeouts, database connection drops.
   - Strategy: Catch, log appropriately, return meaningful feedback to the client (e.g., HTTP 400, 401, 404), and allow the application to continue running.

2. **Programmer Errors / Bugs (Unexpected Code Flaws):**
   - Examples: Null pointer exceptions, undefined function calls, broken system invariants.
   - Strategy: Fail fast! Mark as `isOperational = false`, throw immediately, and let the process crash or trigger high-priority alerts.

### Custom Error Hierarchy
By extending the native `Error` class and setting `Error.captureStackTrace`, we ensure that custom errors preserve correct stack traces, proper `instanceof` checks, and structured HTTP status codes.

---

## Practical Examples

### 1. Defining Custom Errors & Checking instanceof
```javascript
import { ValidationError, NotFoundError } from './errorKit.js';

try {
  throw new ValidationError('Invalid password', { password: 'too short' });
} catch (err) {
  if (err instanceof ValidationError) {
    console.warn(`Validation failed [400]:`, err.details);
  }
}
```

### 2. Result<T, E> Helpers (`tryCatch`)
Instead of nesting try/catch blocks across your entire codebase, return structured tuples:
```javascript
import { tryCatch } from './errorKit.js';

const [user, error] = tryCatch(() => JSON.parse(localStorage.getItem('currentUser')));
if (error) {
  console.error('Failed to load user session:', error.message);
}
```

### 3. ErrorBoundary for Recovery Cascades
```javascript
import { ErrorBoundary, NotFoundError, ValidationError } from './errorKit.js';

const boundary = new ErrorBoundary()
  .catch(NotFoundError, () => ({ data: null, message: 'Default fallback data' }))
  .catch(ValidationError, (err) => ({ error: err.message }))
  .fallback((err) => { throw err; });

const result = boundary.run(() => {
  throw new NotFoundError('Item missing');
});
// { data: null, message: 'Default fallback data' }
```

---

## Coding Assignment
Implement `errorKit.js` in this folder containing:
- `AppError` base class with `.statusCode`, `.isOperational`, `.timestamp`, and `.toJSON()`.
- Subclasses: `ValidationError` (400), `AuthError` (401), `NotFoundError` (404), `RateLimitError` (429), `ProgrammerError` (500, `isOperational = false`).
- `assertInvariant(condition, message)` asserting code assumptions.
- `safeJsonParse`, `safeJsonParseResult`, and `safeJsonStringify`.
- `tryCatch` and `tryCatchAsync`.
- `ErrorBoundary` class supporting `.catch(ErrorClass, handler)`, `.fallback(handler)`, `.run()`, and `.runAsync()`.

---

## Expected Output
All custom errors pass `instanceof` checks, retain stack traces, serialize cleanly to JSON, and successfully recover through `ErrorBoundary`.

---

## Interview Questions
1. **What is the difference between operational errors and programmer errors?**
   *Operational errors are predictable runtime conditions (e.g. invalid input, network drop) that should be handled gracefully. Programmer errors are bugs (e.g. calling a method on undefined) that indicate faulty code logic and require fixing the source code.*
2. **Why is `Error.captureStackTrace` important when building custom Error classes in V8?**
   *It removes the constructor call from the stack trace, pointing the stack trace directly to where the error was instantiated rather than inside the custom class constructor.*
3. **What are the benefits of using a Result tuple (`[data, error]`) over try/catch?**
   *Result tuples make error paths explicit in function signatures, avoid deep nesting of try/catch blocks, and encourage developers to handle errors before consuming data.*

---

## Testing Instructions
Run the unit test suite with Node's built-in test runner:
```bash
node --test
```

## Completion Criteria
- [x] Custom error classes and inheritance tested.
- [x] Result helpers (`tryCatch` / `tryCatchAsync`) pass all test assertions.
- [x] `ErrorBoundary` successfully intercepts and recovers specific error subclasses.
- [x] `node --test` passes successfully with zero errors.
