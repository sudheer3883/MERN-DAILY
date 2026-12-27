# Day 13: Callbacks and Event Loop

## Learning Objectives
1. **Trace the Call Stack, Web APIs / libuv, Callback/Macrotask Queue, and Microtask Queue**: Understand how JavaScript handles asynchronous operations under the hood in both browser and Node.js environments.
2. **Predict Exact Execution Order**: Master the deterministic sequence of Synchronous execution $\rightarrow$ Microtasks (`queueMicrotask`, `Promise.then`) $\rightarrow$ Macrotasks (`setTimeout`, `setImmediate`, I/O).
3. **Avoid Callback Hell and CPU Starvation**: Refactor deeply nested callbacks into clean Promises / async-await and implement task batching to prevent main thread blocking.

---

## Topic Explanation

### 1. The JavaScript Execution Model
JavaScript is **single-threaded**, meaning it has only one Call Stack and executes code sequentially. To handle non-blocking asynchronous operations without freezing the UI or server, JS relies on the **Event Loop**:
- **Call Stack**: LIFO (Last In, First Out) data structure where synchronous function calls are pushed and popped.
- **Web APIs / Node.js libuv**: Environment-provided threads that handle timers, network requests, file system operations, etc., asynchronously.
- **Microtask Queue (Job Queue)**: High-priority queue for `process.nextTick`, `Promise.then/catch/finally`, and `queueMicrotask`. Microtasks are drained completely after the Call Stack clears and **before** any macrotask runs.
- **Macrotask Queue (Callback Queue)**: Queue for `setTimeout`, `setInterval`, `setImmediate`, I/O operations, and UI rendering. One macrotask is executed per event loop iteration, followed immediately by draining the entire Microtask Queue.

```
[ Call Stack ] --(empty?)--> [ Microtask Queue ] (Drained 100%) --> [ Macrotask Queue ] (Runs 1 task)
```

### 2. Promisify Utility
Node.js APIs traditionally use error-first callbacks: `fs.readFile('/path', (err, data) => { ... })`. We can convert these into modern Promise-based functions using a `promisify` wrapper:
```javascript
export function promisify(fn) {
  return function (...args) {
    return new Promise((resolve, reject) => {
      fn(...args, (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });
  };
}
```

### 3. Preventing CPU Starvation with Task Batching
Processing thousands of high-frequency events or items synchronously freezes the main thread. Using schedulers or queue batchers (`TaskScheduler`) lets you group operations or yield control back to the event loop.

---

## Practical Examples

### Example 1: Tracing Execution Order
```javascript
console.log('1. Sync Start');

setTimeout(() => {
  console.log('4. Macrotask (setTimeout)');
}, 0);

Promise.resolve().then(() => {
  console.log('3. Microtask (Promise)');
});

console.log('2. Sync End');

// Output:
// 1. Sync Start
// 2. Sync End
// 3. Microtask (Promise)
// 4. Macrotask (setTimeout)
```

---

## Coding Assignment (`eventLoopLab.js`)
We implemented:
1. `EventLoopSimulator`: Simulates and logs execution flow to prove microtask priority.
2. `promisify`: Cleanly converts error-first callbacks into Promises.
3. `TaskScheduler`: Batches async tasks to prevent main thread blocking and CPU starvation.

---

## Expected Output & Verification
- Microtasks flush entirely before macrotasks.
- Promisify resolves successful data or rejects on errors correctly.
- All unit tests pass deterministically.

---

## Testing Instructions
Run the unit test suite with Node's native test runner:
```bash
node --test curriculum/02-advanced-js-react/day-13-callbacks-and-event-loop/solution.test.js
```

---

## Interview Questions
1. **What is the exact difference between the Microtask Queue and the Macrotask Queue?**
   * *Answer*: Microtasks (`Promise.then`, `queueMicrotask`) have higher priority and are executed immediately after the Call Stack empties, before rendering or any macrotasks (`setTimeout`, I/O). The Event Loop executes *all* microtasks in the queue, but only *one* macrotask per tick.
2. **Why can heavy synchronous loops cause UI freezing or request timeouts?**
   * *Answer*: Because JS is single-threaded, a long-running synchronous loop blocks the Call Stack. While the stack is occupied, the Event Loop cannot process microtasks, macrotasks, or render UI updates.
3. **How does Node.js `process.nextTick()` compare to `queueMicrotask()`?**
   * *Answer*: `process.nextTick()` has an even higher priority in Node.js (executed before standard microtasks in the `nextTickQueue`), whereas `queueMicrotask()` is part of the standard JavaScript V8 microtask queue across both browsers and Node.js.

---

## Completion Criteria
- [x] ES module source code (`eventLoopLab.js`) implemented.
- [x] Runnable unit test suite (`solution.test.js`) passing 100%.
- [x] Comprehensive documentation (`README.md`) created.
