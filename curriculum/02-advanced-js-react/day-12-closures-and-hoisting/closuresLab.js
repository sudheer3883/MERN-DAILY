/**
 * Day 12: Closures and Hoisting
 * Module: closuresLab.js
 * 
 * Provides robust implementations of advanced JavaScript closure and execution context concepts:
 * 1. createBankAccount: Private state encapsulation (balance, deposit, withdraw, getBalance, getTransactionHistory).
 * 2. debounce: Coalesces rapid successive calls into a single invocation after a delay.
 * 3. throttle: Ensures a function is called at most once per specified time interval (leading/trailing options).
 * 4. curry: Transforms a function of n arguments into nested unary functions.
 * 5. TDZ Demonstrations & Hoisting explanations: Verification of let/const temporal dead zone vs var/function hoisting.
 */

/**
 * Creates a bank account object with private balance state encapsulated via closure.
 * @param {number} initialBalance 
 * @returns {Object} Bank account interface
 */
export function createBankAccount(initialBalance = 0) {
  if (typeof initialBalance !== 'number' || Number.isNaN(initialBalance) || initialBalance < 0) {
    throw new Error('Initial balance must be a non-negative number');
  }

  let balance = initialBalance;
  const history = [{ type: 'INIT', amount: initialBalance, timestamp: Date.now(), balance }];

  return {
    deposit(amount) {
      if (typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) {
        throw new Error('Deposit amount must be a positive number');
      }
      balance += amount;
      history.push({ type: 'DEPOSIT', amount, timestamp: Date.now(), balance });
      return balance;
    },
    withdraw(amount) {
      if (typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) {
        throw new Error('Withdrawal amount must be a positive number');
      }
      if (amount > balance) {
        throw new Error('Insufficient funds');
      }
      balance -= amount;
      history.push({ type: 'WITHDRAW', amount, timestamp: Date.now(), balance });
      return balance;
    },
    getBalance() {
      return balance;
    },
    getTransactionHistory() {
      // Return a shallow copy to prevent external mutation of the history array
      return [...history];
    }
  };
}

/**
 * Creates a debounced function that delays invoking func until after wait milliseconds have elapsed
 * since the last time the debounced function was invoked.
 * @param {Function} fn 
 * @param {number} delay 
 * @returns {Function} Debounced function with cancel method
 */
export function debounce(fn, delay) {
  let timerId = null;

  const debounced = function (...args) {
    const context = this;
    if (timerId !== null) {
      clearTimeout(timerId);
    }
    timerId = setTimeout(() => {
      timerId = null;
      fn.apply(context, args);
    }, delay);
  };

  debounced.cancel = function () {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  };

  return debounced;
}

/**
 * Creates a throttled function that only invokes fn at most once per every limit milliseconds.
 * Supports leading and trailing edge execution.
 * @param {Function} fn 
 * @param {number} limit 
 * @param {Object} options { leading?: boolean, trailing?: boolean }
 * @returns {Function} Throttled function
 */
export function throttle(fn, limit, options = { leading: true, trailing: true }) {
  let lastTime = 0;
  let timerId = null;
  let lastArgs = null;
  let lastContext = null;

  const throttled = function (...args) {
    const context = this;
    const now = Date.now();
    const leading = options.leading ?? true;
    const trailing = options.trailing ?? true;

    if (!lastTime && !leading) {
      lastTime = now;
    }

    const remaining = limit - (now - lastTime);

    lastArgs = args;
    lastContext = context;

    if (remaining <= 0 || remaining > limit) {
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
      lastTime = now;
      fn.apply(context, args);
    } else if (!timerId && trailing) {
      timerId = setTimeout(() => {
        lastTime = leading ? Date.now() : 0;
        timerId = null;
        fn.apply(lastContext, lastArgs);
      }, remaining);
    }
  };

  throttled.cancel = function () {
    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }
    lastTime = 0;
    lastArgs = null;
    lastContext = null;
  };

  return throttled;
}

/**
 * Curries a function of n arguments into nested unary functions.
 * Supports placeholder application if needed or standard currying.
 * @param {Function} fn 
 * @returns {Function} Curried function
 */
export function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn.apply(this, args);
    } else {
      return function (...nextArgs) {
        return curried.apply(this, args.concat(nextArgs));
      };
    }
  };
}

/**
 * Demonstrates hoisting and Temporal Dead Zone (TDZ) behavior.
 * Returns an object explaining and testing hoisting properties.
 */
export function testHoistingAndTDZ() {
  // 1. Function declaration hoisting: functions are fully hoisted (both name and definition).
  const funcDeclResult = hoistedFunc();
  function hoistedFunc() {
    return 'hoisted-function-success';
  }

  // 2. var hoisting: variable declaration is hoisted with value 'undefined'.
  let varHoistingStateBeforeAssignment = typeof varDeclared;
  var varDeclared = 'var-value';
  let varHoistingStateAfterAssignment = varDeclared;

  // 3. let / const Temporal Dead Zone (TDZ): accessing before declaration throws ReferenceError.
  let tdzDetected = false;
  let tdzErrorMessage = '';
  try {
    // Accessing uninitialized let variable
    // eslint-disable-next-line no-undef
    const val = tdzVariable; 
    void val;
  } catch (err) {
    tdzDetected = err instanceof ReferenceError;
    tdzErrorMessage = err.message;
  }
  // Now define it
  const tdzVariable = 'now-initialized';

  return {
    funcDeclResult,
    varHoistingStateBeforeAssignment,
    varHoistingStateAfterAssignment,
    tdzDetected,
    tdzErrorMessage,
    tdzVariableAfter: tdzVariable
  };
}
