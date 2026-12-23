# Day 09: Promises and Async/Await

## Learning Objectives
- **Promise States & Microtasks**: Master the lifecycle of Promises (`pending`, `fulfilled`, `rejected`) and JavaScript's microtask execution queue (`queueMicrotask`, `Promise.resolve()`).
- **Async/Await Excellence**: Write clean asynchronous control flow using `async/await`, structured `try/catch/finally` blocks, and error propagation.
- **Concurrent Orchestration**: Coordinate multiple asynchronous operations efficiently using `Promise.all`, `Promise.allSettled`, `Promise.race`, and custom concurrency limiters.

---

## Topic Explanation

### 1. Promise States & Microtask Queue
A Promise is a proxy for a value not necessarily known when the promise is created. It transitions through three states:
1. **Pending**: Initial state, neither fulfilled nor rejected.
2. **Fulfilled**: Operation completed successfully, yielding a value.
3. **Rejected**: Operation failed, yielding an error reason.

Once settled (fulfilled or rejected), a promise's state is immutable. Callbacks passed to `.then()`, `.catch()`, or `await` expressions are scheduled on the **Microtask Queue**, which runs immediately after the current synchronous execution stack clears and before any macrotasks (like `setTimeout`).

### 2. Async/Await & Try/Catch/Finally
`async/await` is syntactic sugar over Promises that allows writing asynchronous code resembling synchronous procedural code:
```javascript
async function fetchUserProfile(userId) {
  try {
    const response = await fetch(`/api/users/${userId}`);
    if (!response.ok) throw new Error('User not found');
    return await response.json();
  } catch (error) {
    console.error('Failed to fetch user:', error.message);
    throw error;
  } finally {
    releaseConnectionResources();
  }
}
```

### 3. Concurrent Combinators & Orchestration
- **`Promise.all([p1, p2, p3])`**: Resolves when all promises fulfill. Fails *fast* if any promise rejects.
- **`Promise.allSettled([p1, p2, p3])`**: Resolves when all promises settle (either fulfilled or rejected), providing an array of status objects (`{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }`). Ideal for batch operations where partial failures are acceptable.
- **`Promise.race([p1, p2])`**: Settles as soon as the *first* promise settles (fulfilled or rejected). Commonly used with timeout wrappers.

---

## Practical Examples

### Timeout Wrapper (`Promise.race`)
```javascript
export async function withTimeout(promise, timeoutMs, message = 'Timeout') {
  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(message)), timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timeoutId);
  }
}
```

### Promise Retry with Exponential Backoff
```javascript
export async function promiseRetry(fn, { retries = 3, delayMs = 100 } = {}) {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      attempt++;
      if (attempt > retries) throw err;
      await new Promise(res => setTimeout(res, delayMs * Math.pow(2, attempt - 1)));
    }
  }
}
```

---

## Coding Assignment
Implement `asyncQueue.js` featuring:
1. `promiseRetry(fn, options)`: Retries transient failures with backoff and jitter.
2. `withTimeout(promiseOrFn, timeoutMs, timeoutMessage)`: Rejects slow tasks exceeding `timeoutMs`.
3. `promisePool(tasks, concurrency)`: Executes async tasks while enforcing a strict maximum concurrency cap `N` and preserving return order.
4. `batchFetcher(taskFns)`: Uses `Promise.allSettled` to execute multiple tasks, returning structured successes, failures, and summary metrics.

---

## Expected Output
- Timeout wrapper rejects slow promises cleanly while cleaning up timers.
- Concurrency pool never exceeds max `N` active tasks while correctly returning results in original array order.
- Retry mechanism recovers from transient network glitches before exhausting retries.

---

## Testing Instructions
Run the unit test suite using Node.js test runner:
\`\`\`bash
node --test curriculum/01-js-fundamentals/day-09-promises-and-async-await/solution.test.js
\`\`\`

---

## Interview Questions
1. **What is the difference between `Promise.all` and `Promise.allSettled`?**
   * *Answer*: `Promise.all` fails fast as soon as any promise rejects. `Promise.allSettled` waits for all promises to settle regardless of success or failure, returning an array of descriptor objects with status and value/reason.
2. **How does the microtask queue differ from the macrotask queue in the JavaScript event loop?**
   * *Answer*: Microtasks (Promises, `queueMicrotask`, `process.nextTick`) have higher priority and execute immediately after the currently executing script finishes, before the event loop moves to rendering or macrotasks (`setTimeout`, `setInterval`, `setImmediate`).
3. **Why is `clearTimeout` crucial when implementing promise timeout wrappers?**
   * *Answer*: If the primary promise fulfills or rejects before the timeout fires, clearing the timeout prevents unnecessary timer overhead and potential memory leaks/unhandled timer callbacks in Node.js event loops.

---

## Completion Criteria
- [x] All async orchestration tests pass without unhandled rejections.
- [x] Clean ES Module structure with JSDoc type annotations.
- [x] Comprehensive test coverage verifying retries, timeouts, pools, and batch settlements.
