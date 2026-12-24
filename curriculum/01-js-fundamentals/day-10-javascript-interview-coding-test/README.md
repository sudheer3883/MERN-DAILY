# Day 10: JavaScript Interview Coding Test

Welcome to Day 10 of the **MERN60 Challenge**! Today marks the culmination of **Phase 1: JavaScript Fundamentals**, where you put your algorithmic problem-solving skills to the test by implementing 12 classic JavaScript interview coding problems from scratch.

---

## 📚 Learning Objectives

1. **Implement Classic Algorithms**: Code 12 foundational technical interview problems cleanly and idiomatically in vanilla JavaScript without external libraries.
2. **Big-O Complexity Analysis**: Evaluate and document both Time and Space complexity for every algorithm implemented.
3. **Robust Unit Testing**: Write comprehensive automated test suites using Node's native test runner (`node:test` and `node:assert`) covering normal operations, edge cases, and type validation.

---

## 🧠 Topic Explanation & Big-O Complexity Summary

Technical interviews test your ability to translate problem statements into optimal code while reasoning about efficiency. Below is the summary of the 12 core problems implemented in `interviewAlgorithms.js`:

| # | Problem | Description | Time Complexity | Space Complexity |
|---|---|---|---|---|
| 1 | **Reverse String** | Reverses characters in a string | $O(n)$ | $O(n)$ |
| 2 | **Palindrome Check** | Checks if alphanumeric string reads same forward & backward | $O(n)$ | $O(n)$ |
| 3 | **Prime Number** | Determines if integer $n$ is prime using trial division | $O(\sqrt{n})$ | $O(1)$ |
| 4 | **Factorial** | Computes $n!$ iteratively | $O(n)$ | $O(1)$ |
| 5 | **Fibonacci Sequence** | Generates first $n$ Fibonacci numbers | $O(n)$ | $O(n)$ |
| 6 | **Armstrong Number** | Checks if sum of digits raised to power of digit count equals $n$ | $O(d)$ | $O(d)$ |
| 7 | **Reverse Number** | Reverses digits of signed integers | $O(d)$ | $O(d)$ |
| 8 | **Sum of Digits** | Computes mathematical sum of digits of $n$ | $O(d)$ | $O(1)$ |
| 9 | **Second Largest** | Finds second largest element in array in single pass | $O(n)$ | $O(1)$ |
| 10 | **Remove Duplicates** | Filters duplicate values using a Hash Set while keeping order | $O(n)$ | $O(n)$ |
| 11 | **Anagram Check** | Compares character frequency maps of two strings | $O(n + m)$ | $O(n + m)$ |
| 12 | **FizzBuzz** | Generates FizzBuzz sequence up to $n$ | $O(n)$ | $O(n)$ |

*(Note: $n$ represents input length/size, and $d$ represents the number of digits in a number).*

---

## 💻 Coding Assignment

Implement and test all 12 core JS interview problems in:
- `curriculum/01-js-fundamentals/day-10-javascript-interview-coding-test/interviewAlgorithms.js`
- `curriculum/01-js-fundamentals/day-10-javascript-interview-coding-test/solution.test.js`

---

## 🚀 Testing Instructions

Run the automated test suite using Node.js native test runner:

```bash
node --test curriculum/01-js-fundamentals/day-10-javascript-interview-coding-test/solution.test.js
```

Ensure all tests pass successfully with 100% test coverage across all 12 algorithms.

---

## 🙋 Frequently Asked Interview Questions

1. **Why is `O(sqrt(n))` optimal for checking prime numbers?**
   - If a number $n$ can be factored into two factors $a \times b = n$, then either $a \le \sqrt{n}$ or $b \le \sqrt{n}$. Therefore, checking divisibility up to $\sqrt{n}$ is sufficient to guarantee whether any divisors exist.

2. **How do you find the second largest number without sorting the array?**
   - By maintaining two tracking variables (`largest` and `second`) and performing a single linear scan ($O(n)$). When encountering a number greater than `largest`, update `second = largest` and `largest = current`. If it's between `largest` and `second`, update `second` only.

3. **What is the difference between Time and Space complexity in recursive vs iterative solutions?**
   - Iterative solutions (like iterative factorial or Fibonacci with array) often achieve $O(1)$ auxiliary space, whereas recursive solutions consume call stack space proportional to the maximum depth of recursion ($O(n)$).

---

## ✅ Completion Criteria

- [x] All 12 algorithms implemented in ES Module format.
- [x] Time and space complexity documented for every function.
- [x] Comprehensive automated test suite passing successfully via `node --test`.
- [x] Zero external dependencies.
