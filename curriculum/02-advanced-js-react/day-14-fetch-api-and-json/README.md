# Day 14: Fetch API and JSON

## Phase
Phase 2: Advanced JavaScript & React

## Topic
Fetch API and JSON

## Learning Objectives
1. Perform GET, POST, PUT, DELETE requests using `fetch()` and proper headers (e.g. `Content-Type: application/json`).
2. Handle HTTP error status codes explicitly (remembering that `fetch()` only rejects on network failure, not on 4xx/5xx status codes).
3. Cancel stale requests or handle timeouts using `AbortController` and `AbortSignal`.
4. Parse JSON safely and normalize errors into structured application exceptions (`HttpError`, `TimeoutError`).

---

## Topic Explanation

### 1. The Native `fetch()` API
`fetch()` is a modern, promise-based web API for making HTTP requests in JavaScript environments (browsers, Node.js 18+).

Key characteristics of `fetch()`:
- **Promise-based**: Returns a Promise that resolves to the `Response` object.
- **Does NOT reject on 4xx/5xx**: Unlike Axios or jQuery, `fetch()` considers 404 (Not Found) or 500 (Internal Server Error) as successful HTTP roundtrips. The promise resolves successfully; you must manually check `response.ok` or `response.status`.
- **Network Failures Only**: `fetch()` only rejects if there is a network error (e.g., DNS failure, offline, CORS block).

### 2. Request Abort & Timeouts (`AbortController`)
Because `fetch()` has no built-in timeout option, `AbortController` is used to cancel pending requests:
```javascript
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 5000);

try {
  const response = await fetch('/api/data', { signal: controller.signal });
  clearTimeout(timeoutId);
} catch (err) {
  if (err.name === 'AbortError') {
    console.log('Request was cancelled or timed out');
  }
}
```

### 3. Creating a Robust HTTP Client Wrapper
Production applications require consistent URL resolution, automatic JSON serialization, interceptors, and error normalization. Building a reusable `HttpClient` class centralizes these concerns.

---

## Practical Examples

### Basic GET and POST
```javascript
import { HttpClient } from './httpClient.js';

const api = new HttpClient({ baseURL: 'https://api.example.com' });

// GET
const user = await api.get('/users/1');

// POST
const newPost = await api.post('/posts', { title: 'Hello Fetch' });
```

---

## Coding Assignment
Create an HTTP client wrapper (`httpClient.js`) supporting:
- `baseURL` and query parameter serialization.
- Request/Response interceptors.
- Automatic JSON serialization and parsing.
- Explicit status checking (`response.ok` -> throwing `HttpError`).
- Configurable timeout via `AbortController` (throwing `TimeoutError`).
- Comprehensive unit tests in `solution.test.js` with mocked fetch implementations.

---

## Expected Output
- 4xx and 5xx responses throw structured `HttpError` containing `.status`, `.data`, and `.response`.
- Timeouts abort cleanly and throw `TimeoutError`.
- All unit tests pass successfully.

---

## Testing Instructions
Run the unit test suite using Node.js built-in test runner:
```bash
node --test curriculum/02-advanced-js-react/day-14-fetch-api-and-json/solution.test.js
```

---

## Interview Questions
1. **Why doesn't `fetch()` reject on a 404 or 500 status code?**
   *Ans:* `fetch()` distinguishes between HTTP protocol errors (which are valid server responses with status codes) and network transport errors (DNS, TCP, CORS failures). You must check `response.ok` (status in range 200–299).
2. **How do you implement a request timeout with `fetch()`?**
   *Ans:* By using an `AbortController`, passing `controller.signal` to `fetch()`, and setting a `setTimeout` that calls `controller.abort()` after the threshold.
3. **What is the difference between microtasks, macrotasks, and promise resolution when fetching data?**
   *Ans:* `fetch()` returns a Promise. When the network response arrives, `.then()` callbacks are queued as microtasks.
