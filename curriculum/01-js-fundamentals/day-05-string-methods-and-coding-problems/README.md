# Day 05: String Methods and Coding Problems

Welcome to Day 05 of the **MERN60 Challenge**! Today, we master JavaScript string manipulation methods, Unicode handling, case normalization, and advanced algorithmic string problem-solving.

---

## Learning Objectives

1. **Master String Built-ins**: `.slice()`, `.split()`, `.join()`, `.trim()`, `.replaceAll()`, `.padStart()`, `.includes()`, and Regular Expressions (`RegExp`).
2. **Algorithmic Problem Solving**: Implement robust solutions for Palindromes, Anagrams, Title-Case formatting, CamelCase-to-Kebab conversion, and Longest Substring Without Repeating Characters.
3. **Unicode & Case Normalization**: Safely handle multi-byte characters, emojis, and case insensitivity using modern Unicode regex flags (`/u`).
4. **Time & Space Complexity**: Design $O(n)$ linear-time solutions using sliding windows and frequency maps.

---

## Topic Explanation

### 1. Palindrome Check
A palindrome reads the same forward and backward. When validating natural language strings (e.g., *"A man, a plan, a canal: Panama"*), we must:
- Normalize case (`.toLowerCase()`).
- Filter out non-alphanumeric characters and whitespace using regex or Unicode-aware character testing (`/[\p{L}\p{N}]/u`).
- Compare characters from both ends using a two-pointer approach in $O(n)$ time and $O(n)$ space.

### 2. Anagram Validator
Two strings are anagrams if they contain the exact same characters with the same frequencies, disregarding order and non-alphanumeric characters. A frequency counter object in $O(n)$ time ensures optimal validation without sorting ($O(n \log n)$).

### 3. Title-Case Formatter
Transforming standard sentences into Title Case requires capitalising the first letter of each significant word. Intelligent title-case formatters also preserve minor words (e.g., *a, an, the, and, but, or, for, to, in*) in lowercase unless they appear as the first or last word of the title, and correctly format hyphenated terms (e.g., *post-mortem*).

### 4. CamelCase to Kebab-Case
Converting camelCase or PascalCase (e.g., `backgroundColor`, `DOMParser`) to kebab-case (`background-color`, `dom-parser`) is essential for URL slugs, CSS class generation, and CLI arguments. We use regex lookahead/lookbehind patterns to insert hyphens before uppercase transitions.

### 5. Longest Substring Without Repeating Characters
A classic coding interview problem solved efficiently in $O(n)$ time using the **Sliding Window** technique with a `Map` storing character indices.

---

## Practical Examples

### Palindrome Validation
```javascript
import { isPalindrome } from './stringProblems.js';

console.log(isPalindrome('Racecar')); // true
console.log(isPalindrome('A man, a plan, a canal: Panama')); // true
console.log(isPalindrome('hello')); // false
```

### CamelCase to Kebab-Case
```javascript
import { camelToKebab } from './stringProblems.js';

console.log(camelToKebab('backgroundColor')); // 'background-color'
console.log(camelToKebab('XMLHttpRequest')); // 'xml-http-request'
```

---

## Coding Assignment

Implement the following functions in `stringProblems.js`:
1. `isPalindrome(str)`
2. `areAnagrams(str1, str2)`
3. `toTitleCase(str)`
4. `camelToKebab(str)`
5. `longestUniqueSubstring(str)`

---

## Expected Output

All functions must pass edge cases including:
- Empty strings `""`
- Whitespace-only strings `"   "`
- Punctuation-heavy strings
- Mixed-case strings
- Non-string type inputs (throwing `TypeError`)

---

## Interview Questions

1. **What is the difference between `.substring()`, `.substr()`, and `.slice()` in JavaScript?**
   - *Answer*: `.slice()` accepts negative indices counting from the end of the string and takes `(start, end)`. `.substring()` treats negative indices as `0` and swaps arguments if `start > end`. `.substr()` (deprecated) takes `(start, length)`.
2. **How does JavaScript store strings internally?**
   - *Answer*: Strings are stored as sequences of 16-bit UTF-16 code units. Characters outside the Basic Multilingual Plane (like emojis) use surrogate pairs (two code units).
3. **How do you achieve $O(n)$ time complexity when finding the longest unique substring?**
   - *Answer*: By using a sliding window with a `Map` that tracks the last seen index of each character, jumping the left boundary instantly when a duplicate is encountered within the current window.

---

## Testing Instructions

Run tests with Node's built-in test runner:
```bash
node --test curriculum/01-js-fundamentals/day-05-string-methods-and-coding-problems/solution.test.js
```

---

## Completion Criteria

- [x] All 5 string utility modules implemented cleanly in ES module format.
- [x] Comprehensive unit tests passing successfully.
- [x] $O(n)$ time complexity achieved for algorithmic functions.
- [x] Zero external npm dependencies.
