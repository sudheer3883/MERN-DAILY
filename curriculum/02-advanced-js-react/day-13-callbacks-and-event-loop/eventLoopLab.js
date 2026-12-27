/**
 * Day 13: Callbacks and Event Loop in JavaScript
 * eventLoopLab.js - Event Loop Simulator & Task Scheduler
 *
 * Implements:
 * 1. EventLoopSimulator / Execution Tracing: Records execution order of sync code,
 *    microtasks (Promise.then, queueMicrotask), and macrotasks (setTimeout, setImmediate).
 * 2. Promisify Utility: Converts Node-style error-first callbacks `(err, data)` into Promises.
 * 3. Batch Task Scheduler / Debouncer: Prevents CPU starvation and handles async tasks smoothly.
 */

export class EventLoopSimulator {
  constructor() {
    this.executionLog = [];
  }

  /**
   * Resets the execution log.
   */
  reset() {
    this.executionLog = [];
  }

  /**
   * Simulates and records execution steps in a controlled async flow to verify
   * the exact ordering of Synchronous -> Microtask -> Macrotask.
   *
   * @param {Function} [customTaskFlow] - Optional function to run custom async operations
   * @returns {Promise<string[]>} The execution log array
   */
  async runSimulation(customTaskFlow) {
    this.reset();

    this.executionLog.push('1. Sync: Start');

    // Macrotask 1: setTimeout 0ms
    setTimeout(() => {
      this.executionLog.push('6. Macrotask: setTimeout 1');
    }, 0);

    // Microtask 1: queueMicrotask
    queueMicrotask(() => {
      this.executionLog.push('3. Microtask: queueMicrotask 1');
    });

    // Microtask 2: Promise.resolve().then
    Promise.resolve().then(() => {
      this.executionLog.push('4. Microtask: Promise.then 1');
    });

    // Macrotask 2: setTimeout 0ms
    setTimeout(() => {
      this.executionLog.push('7. Macrotask: setTimeout 2');
    }, 0);

    // Another Microtask nested or queued
    Promise.resolve().then(() => {
      this.executionLog.push('5. Microtask: Promise.then 2 (nested/queued)');
    });

    if (customTaskFlow && typeof customTaskFlow === 'function') {
      customTaskFlow(this);
    }

    this.executionLog.push('2. Sync: End');

    // Wait slightly to allow all microtasks and macrotasks to settle and push to log
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(this.executionLog);
      }, 50);
    });
  }

  /**
   * Returns current execution log.
   */
  getLog() {
    return this.executionLog;
  }
}

/**
 * Promisify Utility
 * Converts a standard Node.js error-first callback function `fn(...args, callback(err, data))`
 * into a function that returns a Promise.
 *
 * @param {Function} fn - Function with Node-style error-first callback
 * @returns {Function} Promisified function returning a Promise
 */
export function promisify(fn) {
  return function (...args) {
    return new Promise((resolve, reject) => {
      fn(...args, (err, result) => {
        if (err) {
          reject(err);
        } else {
          resolve(result);
        }
      });
    });
  };
}

/**
 * Task Batcher / Scheduler (Anti-CPU Starvation)
 * Batches high-frequency async tasks or items using microtasks/macrotasks
 * to prevent main thread blocking.
 */
export class TaskScheduler {
  constructor(batchHandler, delayMs = 10) {
    this.queue = [];
    this.batchHandler = batchHandler;
    this.delayMs = delayMs;
    this.timer = null;
  }

  /**
   * Adds an item to the batch queue.
   * @param {*} item
   */
  addTask(item) {
    this.queue.push(item);
    if (!this.timer) {
      this.timer = setTimeout(() => {
        this.flush();
      }, this.delayMs);
    }
  }

  /**
   * Flushes the queued items in a single batch.
   */
  flush() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.queue.length > 0) {
      const itemsToProcess = [...this.queue];
      this.queue = [];
      this.batchHandler(itemsToProcess);
    }
  }
}
