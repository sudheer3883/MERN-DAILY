# Day 01: Variables, Data Types, and Operators

## Learning Objectives
1. **Differentiate Variable Declarations**: Understand the scoping, hoisting, and reassignment rules of `var`, `let`, and `const`.
2. **Master JavaScript Data Types**: Differentiate primitives (`string`, `number`, `boolean`, `null`, `undefined`, `symbol`, `bigint`) from reference types (`object`, `array`, `function`).
3. **Safe Operators & Type Coercion**: Use strict equality (`===`) over loose equality (`==`), arithmetic operators, logical operators, and modern nullish coalescing (`??`) and optional chaining (`?.`) safely.

---

## Topic Explanation

### 1. Variables: `var`, `let`, and `const`
- **`var`**: Function-scoped (or globally scoped), hoisted with `undefined` initialization, and allows redeclaration and reassignment. Avoid in modern ES6+ code.
- **`let`**: Block-scoped, hoisted without initialization (Temporal Dead Zone), allows reassignment but not redeclaration within the same scope.
- **`const`**: Block-scoped, hoisted without initialization, and requires immediate initialization. It prevents reassignment of the variable binding (though objects/arrays assigned to `const` remain mutable).

### 2. Primitive vs Reference Types
- **Primitives**: Stored directly in stack memory by value. Immutable.
  - `string`, `number`, `boolean`, `undefined`, `symbol`, `bigint`.
  - **Special Note on `null`**: `typeof null` returns `"object"` due to a historical JavaScript bug, but `null` is actually a primitive representing the intentional absence of any object value.
- **Reference Types**: Stored in heap memory, referenced by memory address. Mutable.
  - `object`, `array`, `function`, `date`, `regExp`.

### 3. Operators & Safety
- **Strict Equality (`===` vs `==`)**: Always prefer `===` and `!==` to avoid unexpected type coercion bugs (e.g. `0 == false` evaluates to `true`, whereas `0 === false` is `false`).
- **Nullish Coalescing (`??`)**: Returns the right-hand operand when the left-hand operand is `null` or `undefined` (unlike `||`, which also falls back on falsy values like `0`, `""`, or `false`).
- **Optional Chaining (`?.`)**: Safely accesses nested properties without throwing a `TypeError` if an intermediate property is `null` or `undefined`.

---

## Practical Examples

```javascript
import { getExactType, formatCurrency, calculateCompoundInterest, sanitizeUserProfile } from './converter.js';

// 1. Exact Type checking
console.log(getExactType(null)); // "null"
console.log(getExactType([1, 2])); // "array"

// 2. Safe Currency Formatting
console.log(formatCurrency(2500, 'USD')); // "$2,500.00"

// 3. Nullish Coalescing Defaults
const userSettings = { theme: null };
const activeTheme = userSettings.theme ?? 'dark';
console.log(activeTheme); // "dark" (because userSettings.theme is null)
```

---

## Coding Assignment
Build a utility module (`converter.js`) that:
1. Validates primitive types correctly (handling `null` properly).
2. Formats currency with `Intl.NumberFormat` and safe defaults.
3. Converts temperatures between Celsius and Fahrenheit.
4. Calculates compound interest safely handling edge cases (NaN, negative values).
5. Sanitizes user profiles using `?.` and `??`.
6. Compares values strictly vs loosely.

---

## Expected Output
All test suites in `solution.test.js` pass successfully with zero coercion bugs and 100% robust handling of edge cases (NaN, Infinity, `null`, `undefined`).

---

## Interview Questions
1. **Why does `typeof null` return `"object"` in JavaScript?**
   * *Answer*: This is an acknowledged historical bug in the first implementation of JavaScript where values were tagged with type descriptors, and objects were tagged with `0`. `null` was represented as the null pointer (`0x00`), mistakenly triggering the object check. It cannot be fixed now due to legacy web breakage.
2. **What is the difference between `||` (logical OR) and `??` (nullish coalescing)?**
   * *Answer*: `||` evaluates falsy values (`0`, `\"\"`, `false`, `NaN`, `null`, `undefined`), whereas `??` only falls back when the left operand is strictly `null` or `undefined`.
3. **What is the Temporal Dead Zone (TDZ)?**
   * *Answer*: The zone between the start of a block scope and the actual declaration of a `let` or `const` variable where accessing the variable throws a `ReferenceError`.

---

## Testing Instructions
Run the unit tests using Node.js built-in test runner:
```bash
node --test curriculum/01-js-fundamentals/day-01-variables-data-types-and-operators/solution.test.js
```

---

## Completion Criteria
- [x] ES module `converter.js` implemented with zero external dependencies.
- [x] Comprehensive test suite `solution.test.js` passing >= 5 test cases.
- [x] `README.md` created with thorough explanations and interview questions.
- [x] Verified via `node --check` and `node --test`.
