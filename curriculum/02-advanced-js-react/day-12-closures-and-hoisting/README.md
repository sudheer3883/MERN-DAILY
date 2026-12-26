# Day 12: Closures and Hoisting

## Learning Objectives
1. **Execution Context Creation vs. Execution Phase**: Understand how JavaScript engines create lexical/variable environments, scope chains, and `this` binding before executing code line by line.
2. **Hoisting & Temporal Dead Zone (TDZ)**: Master how `var` and `function` declarations are hoisted into memory during creation, whereas `let` and `const` declarations remain in the Temporal Dead Zone until execution reaches their initialization statement.
3. **Closures & Data Privacy**: Leverage function scopes and lexical environments to encapsulate private state (e.g., bank account balances) that cannot be accessed or tampered with externally.
4. **Functional Utilities**: Implement industry-standard utility patterns including `debounce`, `throttle`, and function `curry`.

---

## Topic Explanation

### 1. Execution Context & Hoisting
When JavaScript code runs, the engine sets up an **Execution Context**:
- **Creation Phase**: Memory is allocated for variables and functions. 
  - `var` variables are initialized with `undefined`.
  - Function declarations are fully hoisted (both identifier and function body).
  - `let` and `const` variables are hoisted to their block scope, but **not initialized**. Accessing them before their declaration line throws a `ReferenceError` (this uninitialized period is the **Temporal Dead Zone** or **TDZ**).
- **Execution Phase**: Code executes line-by-line, assigning values and evaluating expressions.

### 2. Closures
A **closure** is the combination of a function bundled together (enclosed) with references to its lexical environment. Even after the outer function has finished executing and returned, inner functions retain access to the outer function's variables.

**Primary Uses**:
- **Data Privacy**: Encapsulating internal state (like private bank balances or tokens) without exposing them globally or via public object properties.
- **Stateful Functions / Memoization**: Maintaining counters, caches, or configuration state across multiple calls.
- **Currying & Partial Application**: Pre-loading arguments into functions.

### 3. Debounce vs. Throttle
- **Debounce**: Coalesces rapid successive calls into a single call executed after a specified quiet period (`delay`) has elapsed. Ideal for search autocomplete or window resize handlers.
- **Throttle**: Ensures a function is called at most once per specified interval (`limit`). Ideal for scroll position tracking or infinite scrolling.

---

## Practical Examples

### Private Bank Account (Closure)
```javascript
export function createBankAccount(initialBalance = 0) {
  let balance = initialBalance; // Private variable in closure scope
  
  return {
    deposit(amount) {
      balance += amount;
      return balance;
    },
    getBalance() {
      return balance;
    }
  };
}

const account = createBankAccount(100);
console.log(account.balance); // undefined (cannot access private state directly)
console.log(account.deposit(50)); // 150
```

### Debounce Utility
```javascript
export function debounce(fn, delay) {
  let timerId = null;
  return function (...args) {
    if (timerId) clearTimeout(timerId);
    timerId = setTimeout(() => fn.apply(this, args), delay);
  };
}
```

---

## Coding Assignment
Implement `closuresLab.js` containing:
1. `createBankAccount(initialBalance)`: Encapsulates balance and transaction history securely.
2. `debounce(fn, delay)`: Coalesces rapid calls with cancel support.
3. `throttle(fn, limit, options)`: Limits call frequency with leading/trailing execution support.
4. `curry(fn)`: Transforms an $n$-ary function into nested unary functions.
5. `testHoistingAndTDZ()`: Demonstrates function hoisting, `var` hoisting (`undefined`), and `let`/`const` TDZ (`ReferenceError`).

---

## Expected Output
- Private balance cannot be accessed directly (`account.balance === undefined`).
- Debounced functions coalesce rapid rapid calls into single executions.
- `curry(add)(1)(2)(3)` correctly returns `6`.
- TDZ tests successfully catch `ReferenceError` when accessing `let` variables prior to initialization.

---

## Testing Instructions
Run unit tests using Node's built-in test runner:
```bash
node --test curriculum/02-advanced-js-react/day-12-closures-and-hoisting/solution.test.js
```

---

## Completion Criteria
- [x] All closure, currying, debounce, and throttle tests pass deterministically.
- [x] Private state isolation verified (`createBankAccount`).
- [x] Hoisting and TDZ behavior verified.
- [x] Zero external npm dependencies.
