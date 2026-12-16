# Day 02: Conditional Statements and Loops

Welcome to **Day 02** of the **MERN60 Challenge**! Today, we master control flow in JavaScript by combining conditional branching (`if/else`, `switch`, ternary expressions) with iteration constructs (`for`, `while`, `do-while`, `for...of`, `for...in`) and flow control keywords (`break`, `continue`, early returns).

---

## 📚 Learning Objectives

1. **Write Clean Branching Logic**: Construct deterministic decision trees using `if...else` chains, `switch` selectors, and conditional ternary expressions (`condition ? trueVal : falseVal`).
2. **Master Iteration Constructs**: Execute loops using `for` (counter-controlled), `while` / `do-while` (condition-controlled), `for...of` (iterable values), and `for...in` (object properties).
3. **Control Execution Cleanly**: Manage loop flow and performance with `break`, `continue`, and early function returns.
4. **Handle Boundary Conditions**: Robustly guard against negative numbers, zero, `NaN`, `Infinity`, and invalid types.

---

## 🧠 Topic Explanation

### 1. Conditional Branching
- **`if/else`**: Best for complex boolean expressions and ranges.
- **`switch`**: Ideal for discrete equality matches against a single expression. Always use `break` to prevent fall-through unless intentional.
- **Ternary Operators**: Concise inline conditional assignments.

### 2. Iteration Constructs
- **`for` loop**: Standard index-based iteration.
- **`while` / `do-while`**: Iteration based on dynamic boolean conditions.
- **`for...of`**: Iterates over iterable objects (Arrays, Strings, Maps, Sets).
- **`for...in`**: Iterates over enumerable properties of an object.

### 3. Control Flow Keywords
- **`break`**: Immediately exits the enclosing loop or switch statement.
- **`continue`**: Skips the current iteration and proceeds to the next loop cycle.
- **Early Return**: Exits a function immediately when a guard condition is met, avoiding deeply nested "pyramid of doom" code.

---

## 💻 Practical Examples

### Multiplication Table Generator
```javascript
export function generateMultiplicationTable(n) {
  if (n <= 0) return [];
  const table = [];
  for (let i = 1; i <= n; i++) {
    const row = [];
    for (let j = 1; j <= n; j++) {
      row.push(i * j);
    }
    table.push(row);
  }
  return table;
}
```

### Sieve of Eratosthenes (Prime Sieve)
```javascript
export function generatePrimeSieve(n) {
  if (n < 2) return [];
  const isPrime = new Array(n + 1).fill(true);
  for (let p = 2; p * p <= n; p++) {
    if (isPrime[p]) {
      for (let i = p * p; i <= n; i += p) {
        isPrime[i] = false;
      }
    }
  }
  const primes = [];
  for (let i = 2; i <= n; i++) {
    if (isPrime[i]) primes.push(i);
  }
  return primes;
}
```

---

## 📋 Coding Assignment (`analyzer.js`)

Implement the following functions inside `analyzer.js`:
1. `generateMultiplicationTable(n)`: Generates an $N \times N$ matrix. Returns `[]` if $n \le 0$.
2. `generatePrimeSieve(n)`: Returns all prime numbers up to $N$ using the Sieve of Eratosthenes. Returns `[]` if $n < 2$.
3. `generateFizzBuzzVariant(n)`: FizzBuzz variant where multiples of 3 are "Fizz", 5 are "Buzz", and 7 are "Whizz" (combinable like "FizzWhizz").
4. `menuRouter(command, params)`: Switch-driven router handling `'TABLE'`, `'PRIMES'`, `'FIZZBUZZ'`, `'CHECK_EVEN'`, and `'SUM_RANGE'`.
5. `analyzeObjectProperties(obj)`: Iterates object properties using `for...in`.
6. `findFirstIndexForOf(numbers, target)`: Iterates array using `for...of` with early return.

---

## 🧪 Testing Instructions

Run the test suite using Node.js built-in test runner:
```bash
node --test curriculum/01-js-fundamentals/day-02-conditional-statements-and-loops/solution.test.js
```

---

## 🎯 Completion Criteria

- [x] All functions return deterministic outputs.
- [x] Boundary conditions (0, 1, negative numbers, `NaN`, non-numbers) handled safely.
- [x] Unit test suite passes successfully.
- [x] Clean ES module code with zero external dependencies.

---

## 💡 Interview Questions

1. **What is the difference between `for...of` and `for...in`?**
   * *Answer*: `for...of` iterates over iterable values (like arrays, strings), whereas `for...in` iterates over enumerable property keys of an object.
2. **Why should you avoid deep `if/else` nesting?**
   * *Answer*: Deep nesting reduces readability and maintainability (often called the "Pyramid of Doom"). Use early returns and guard clauses instead.
3. **How does `switch` compare values under the hood?**
   * *Answer*: `switch` uses strict equality (`===`) comparison, so type coercion does not occur between case values and the expression.
