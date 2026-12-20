# Day 06: Objects and Object Methods

Welcome to Day 06 of the **MERN60 Challenge**! Today, we master JavaScript objects, static object helper methods, property descriptors, cloning strategies, and `this` context binding.

---

## Learning Objectives

1. **Object Static Methods**: Use `Object.keys()`, `Object.values()`, `Object.entries()`, `Object.fromEntries()`, and `Object.assign()`.
2. **Cloning & Immutability**: Understand shallow vs. deep cloning, including modern `structuredClone()` and recursive deep merge patterns.
3. **Property Descriptors**: Inspect and configure property attributes (`writable`, `enumerable`, `configurable`, `get`, `set`) with `Object.defineProperty()`.
4. **Context Binding**: Master `this` binding and explicit invocation using `.call()`, `.apply()`, and `.bind()`.
5. **Robust Object Utilities**: Implement production-grade utility functions for `pick`, `omit`, `deepMerge`, `deepEqual`, and `flattenObject`.

---

## Topic Explanation

### 1. Static Object Methods & Entries
- `Object.keys(obj)` returns an array of a given object's own enumerable property names.
- `Object.values(obj)` returns an array of values.
- `Object.entries(obj)` returns an array of `[key, value]` pairs, enabling array methods like `.filter()` and `.map()` on objects when combined with `Object.fromEntries()`.

### 2. Shallow vs. Deep Cloning
- **Shallow Copy**: `Object.assign({}, obj)` or spread `{ ...obj }` copies top-level primitives by value and nested references by address (causing mutation leaks).
- **Deep Copy**: `structuredClone(obj)` or custom recursive cloning duplicates all nested structures recursively.

### 3. Property Descriptors & Immutability
JavaScript properties have hidden attributes:
- `writable`: Can the value be changed?
- `enumerable`: Does it show up in `for...in` or `Object.keys()`?
- `configurable`: Can the property be deleted or its attributes modified?
- `Object.freeze()` and `Object.seal()` prevent mutations at different levels.

### 4. Function Context (`this`, `call`, `apply`, `bind`)
- `call(thisArg, arg1, arg2...)`: Invokes a function with a specified `this` context and comma-separated arguments.
- `apply(thisArg, [argsArray])`: Invokes a function with a specified `this` context and an array of arguments.
- `bind(thisArg, arg1...)`: Returns a new bound function locked to `thisArg`.

---

## Practical Examples

### Picking and Omitting Properties
```javascript
import { pick, omit } from './objectUtils.js';

const user = { id: 1, name: 'Alice', role: 'admin', token: 'secret_123' };

// Pick only public fields
const publicUser = pick(user, ['id', 'name', 'role']);
console.log(publicUser); // { id: 1, name: 'Alice', role: 'admin' }

// Omit sensitive fields
const safeUser = omit(user, ['token']);
console.log(safeUser); // { id: 1, name: 'Alice', role: 'admin', token: undefined (omitted) }
```

### Deep Equal with Circular References
```javascript
import { deepEqual } from './objectUtils.js';

const objA = { x: 1 };
objA.self = objA;

const objB = { x: 1 };
objB.self = objB;

console.log(deepEqual(objA, objB)); // true
```

---

## Coding Assignment

Implement the following object utility functions in `objectUtils.js`:
1. `isPlainObject(value)`
2. `pick(obj, keys)`
3. `omit(obj, keys)`
4. `deepMerge(target, ...sources)`
5. `deepEqual(a, b)`
6. `flattenObject(obj, prefix, res)`

---

## Expected Output

Nested objects merge and compare accurately without mutating inputs, and flatten objects into dot notation correctly.

---

## Interview Questions

1. **What is the difference between `Object.freeze()` and `Object.seal()`?**
   - *Answer*: `Object.freeze()` makes an object immutable (properties cannot be added, deleted, or modified). `Object.seal()` prevents adding or deleting properties, but existing properties can still be modified if they are writable.
2. **How does `structuredClone()` differ from `JSON.parse(JSON.stringify(obj))`?**
   - *Answer*: `structuredClone()` supports circular references, `Date`, `RegExp`, `Map`, `Set`, `BigInt`, and `ArrayBuffer`. `JSON.parse(JSON.stringify())` fails on circular references, drops functions, undefined values, symbols, and converts Dates to ISO strings.
3. **When would you use `.apply()` instead of `.call()`?**
   - *Answer*: Use `.apply()` when you have an array of arguments ready to pass to the function, whereas `.call()` expects individual comma-separated arguments.

---

## Testing Instructions

Run the test suite using Node's built-in test runner:
```bash
node --test curriculum/01-js-fundamentals/day-06-objects-and-object-methods/solution.test.js
```

---

## Completion Criteria

- [x] Object utility library implemented cleanly in ES module format.
- [x] All unit tests passing successfully for `pick`, `omit`, `deepMerge`, `deepEqual`, and `flattenObject`.
- [x] Circular reference and null/edge-case handling verified.
- [x] Zero external npm dependencies.
