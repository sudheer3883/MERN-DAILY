/**
 * Day 09: Promises and Async/Await
 * Module: asyncQueue.js
 * 
 * Provides robust asynchronous utilities including promiseRetry, withTimeout,
 * promisePool (concurrency limiter), and batchFetcher (using Promise.allSettled).
 */

/**
 * Retries an asynchronous operation up to retries times with exponential backoff and jitter.
 * 
 * @param {Function} fn - Async function returning a promise.
 * @param {Object} options - Retry configuration options.
 * @param {number} [options.retries=3] - Maximum number of retry attempts.
 * @param {number} [options.delayMs=100] - Initial delay in milliseconds.
 * @param {number} [options.backoffFactor=2] - Multiplier for delay on each retry.
 * @param {Function} [options.onRetry] - Callback invoked on each retry attempt `(error, attempt)`.
 * @returns {Promise<any>} - Resolves with the operation result or rejects with the last error.
 */
export async function promiseRetry(fn, options = {}) {
  const {
    retries = 3,
    delayMs = 100,
    backoffFactor = 2,
    onRetry = () => {}
  } = options;

  let attempt = 0;

  while (true) {
    try {
      return await fn();
    } catch (error) {
      attempt++;
      if (attempt > retries) {
        throw error;
      }
      
      const currentDelay = delayMs * Math.pow(backoffFactor, attempt - 1);
      // Add a slight jitter (0 - 20ms) to prevent thundering herd
      const jitter = Math.random() * 20;
      const totalWait = currentDelay + jitter;

      onRetry(error, attempt);

      await new Promise(resolve => setTimeout(resolve, totalWait));
    }
  }
}

/**
 * Wraps a promise or async function with a timeout. Rejects if the operation
 * does not settle within timeoutMs.
 * 
 * @param {Promise<any>|Function} promiseOrFn - A Promise or a function returning a Promise.
 * @param {number} timeoutMs - Timeout duration in milliseconds.
 * @param {string} [timeoutMessage] - Custom error message upon timeout.
 * @returns {Promise<any>} - Resolves or rejects based on the inner promise or timeout.
 */
export async function withTimeout(promiseOrFn, timeoutMs, timeoutMessage = 'Operation timed out') {
  let timerId;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => {
      reject(new Error(timeoutMessage));
    }, timeoutMs);
  });

  try {
    const targetPromise = typeof promiseOrFn === 'function' ? promiseOrFn() : promiseOrFn;
    const result = await Promise.race([targetPromise, timeoutPromise]);
    return result;
  } finally {
    clearTimeout(timerId);
  }
}

/**
 * Executes an array of async task-returning functions with a strict concurrency limit.
 * 
 * @param {Function[]} tasks - Array of functions that return promises when called.
 * @param {number} [concurrency=2] - Maximum number of concurrent active promises.
 * @returns {Promise<any[]>} - Resolves with an array of results in the original task order.
 */
export async function promisePool(tasks, concurrency = 2) {
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return [];
  }

  const limit = Math.max(1, concurrency);
  const results = new Array(tasks.length);
  let currentIndex = 0;

  async function worker() {
    while (currentIndex < tasks.length) {
      const index = currentIndex++;
      try {
        results[index] = await tasks[index]();
      } catch (error) {
        // Store error so Promise.all or manual handling can catch, or rethrow
        throw { index, error };
      }
    }
  }

  // Create worker pool of size `limit` or `tasks.length`
  const workerCount = Math.min(limit, tasks.length);
  const workers = Array.from({ length: workerCount }, () => worker());

  try {
    await Promise.all(workers);
    return results;
  } catch (failure) {
    // If any worker threw a structured error, we can rethrow the error
    if (failure && typeof failure === 'object' && 'error' in failure) {
      throw failure.error;
    }
    throw failure;
  }
}

/**
 * Batches an array of items or task functions and executes them using Promise.allSettled,
 * categorizing results into successful and failed outcomes.
 * 
 * @param {Function[]} taskFns - Array of functions returning promises.
 * @returns {Promise<{ successes: any[], failures: { index: number, reason: any }[], summary: Object }>}
 */
export async function batchFetcher(taskFns) {
  if (!Array.isArray(taskFns) || taskFns.length === 0) {
    return {
      successes: [],
      failures: [],
      summary: { total: 0, successful: 0, failed: 0, successRate: '0.00%' }
    };
  }

  const promises = taskFns.map(fn => fn());
  const settledResults = await Promise.allSettled(promises);

  const successes = [];
  const failures = [];

  settledResults.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      successes.push({ index, value: result.value });
    } else {
      failures.push({ index, reason: result.reason });
    }
  });

  const total = taskFns.length;
  const successful = successes.length;
  const failed = failures.length;
  const successRate = total > 0 ? ((successful / total) * 100).toFixed(2) + '%' : '0.00%';

  return {
    successes,
    failures,
    summary: {
      total,
      successful,
      failed,
      successRate
    }
  };
}
