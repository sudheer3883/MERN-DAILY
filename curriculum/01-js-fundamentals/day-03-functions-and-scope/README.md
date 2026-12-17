# Day 03: Functions and Scope in JavaScript

Welcome to **Day 03** of the **MERN60 Challenge**! Today, we dive deep into JavaScript functions—comparing function declarations, expressions, and arrow functions—while mastering lexical scope, block scope, default parameters, pure functions, and higher-order functional utilities like `compose`, `pipe`, `memoize`, and `once`.

---

## 📚 Learning Objectives

1. **Compare Function Definitions**: Contrast function declarations (hoisted), function expressions (not hoisted), and arrow functions (lexical `this`).
2. **Master Scope and Closure**: Understand global scope, function scope, block scope (`let`/`const`), lexical scoping, and how closures encapsulate state (e.g., counters).
3. **Write Robust Functions**: Utilize default parameters, rest parameters, and adhere to pure functional programming principles (no side effects, deterministic outputs).
4. **Build Higher-Order Functions (HOFs)**: Implement powerful functional patterns including function composition (`compose`, `pipe`), caching (`memoize`), and execution guards (`once`).

---

## 🧠 Topic Explanation

### 1. Function Declarations vs. Expressions vs. Arrow Functions
- **Function Declarations**: `function add(a, b) { return a + b; }` - Hoisted entirely to the top of their scope.
- **Function Expressions**: `const add = function(a, b) { return a + b; };` - Not hoisted; assigned when execution reaches the line.
- **Arrow Functions**: `const add = (a, b) => a + b;` - Concise syntax, no own `this` binding (inherits lexical `this`), cannot be used as constructors.

### 2. Scope & Lexical Environment
- **Global Scope**: Accessible everywhere in the module/script.
- **Function Scope (`var`)**: Confined to the function body.
- **Block Scope (`let` / `const`)**: Confined to the nearest curly braces `{}` (if statements, loops, blocks).
- **Lexical Scope**: Inner functions have access to variables declared in their outer enclosing scopes.

### 3. Pure Functions & Higher-Order Functions
- **Pure Functions**: Given the same input, always return the exact same output without causing observable side effects.
- **Higher-Order Functions**: Functions that take one or more functions as arguments, return a function, or both (e.g., `compose`, `pipe`, `memoize`).

---

## 💻 Practical Examples

### 1. Function Composition (`compose` and `pipe`)
- **`compose(f, g)(x)`**: Evaluates right-to-left: `f(g(x))`.
- **`pipe(f, g)(x)`**: Evaluates left-to-right: `g(f(x))`.

```javascript
export function pipe(...fns) {
  return (x) => fns.reduce((acc, fn) => fn(acc), x);
}

export function compose(...fns) {
  return (x) => fns.reduceRight((acc, fn) => fn(acc), x);
}
```

### 2. Memoization (Caching Results)
```javascript
export function memoize(fn) {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
}
```

### 3. Execution Guard (`once`)
```javascript
export function once(fn) {
  let called = false;
  let result;
  return (...args) => {
    if (!called) {
      called = true;
      result = fn(...args);
    }
    return result;
  };
}
```

---

## 📋 Coding Assignment (`fnToolkit.js`)

Implement the following utility functions inside `fnToolkit.js`:
1. `createCounter(initialValue = 0)`: Scope-isolated closure counter returning `{ increment, decrement, getValue, reset }`.
2. `pipe(...fns)`: Left-to-right function composition.
3. `compose(...fns)`: Right-to-left function composition.
4. `memoize(fn)`: Caches function return values based on serialized arguments.
5. `once(fn)`: Ensures the underlying function is executed at most once, returning the cached initial result on subsequent calls.
6. `safeInvoke(fn, defaultValue = null, ...args)`: Safely executes a function catching any thrown errors.

---

## 🧪 Testing Instructions

Run the test suite using Node.js built-in test runner:
```bash
node --test curriculum/01-js-fundamentals/day-03-functions-and-scope/solution.test.js
```

---

## 🎯 Completion Criteria

- [x] All functional toolkit utilities implemented cleanly with ES modules.
- [x] Zero external npm dependencies.
- [x] Comprehensive unit test suite verifying `compose`, `pipe`, `memoize` cache hits, `once` invocation limits, and scope isolation.
- [x] Clean README documentation with learning objectives and interview questions.

---

## 💡 Interview Questions

1. **What is lexical scope?**
   * *Answer*: Lexical scope means that a function's scope is determined by where the function is defined in the source code, not where it is called. Inner scopes have access to outer scopes.
2. **What is the difference between `compose` and `pipe`?**
   * *Answer*: Both combine multiple functions. `compose` executes functions from right to left (mathematical notation $f(g(x))$), whereas `pipe` executes functions from left to right (data flow notation).
3. **How does a closure preserve state?**
   * *Answer*: A closure retains access to its outer function's variables even after the outer function has finished executing, enabling private state encapsulation.
