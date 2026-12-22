# Day 08: Destructuring, Spread, and Rest

Welcome to **Day 08** of the MERN60 Challenge! In this module, we master JavaScript's powerful ES6+ features for unpacking and packing data: **Object/Array Destructuring**, **Rest Parameters & Patterns**, and **Spread Syntax**.

---

## 📚 Learning Objectives

1. **Nested Destructuring & Defaults**: Extract deep properties from complex objects and arrays while assigning smart fallback default values and variable aliasing.
2. **Rest Syntax (`...args`)**: Collect remaining function arguments or leftover object/array properties into clean data structures.
3. **Spread Syntax (`...syntax`)**: Spread iterables and object properties for shallow copies, immutable state patches, and payload merging.

---

## 📖 Topic Explanation

### 1. Destructuring with Defaults and Aliasing
Destructuring allows unpacking values from arrays or properties from objects into distinct variables.
```javascript
const config = { server: { port: 8080 } };
const { server: { host = 'localhost', port = 3000 } } = config;
// host = 'localhost' (default applied), port = 8080
```

### 2. Rest Parameters vs. Rest Properties
- **Function Rest Parameters**: Collects an indefinite number of arguments into an array.
  ```javascript
  function sum(...numbers) {
    return numbers.reduce((a, b) => a + b, 0);
  }
  ```
- **Object/Array Rest Properties**: Gathers remaining properties not explicitly destructured. Frequently used to strip sensitive fields (like `password` or `token`) from API payloads.
  ```javascript
  const { password, token, ...publicUser } = userRecord;
  ```

### 3. Spread Syntax for Immutability
Spread syntax (`...`) expands iterables or object properties. In modern state management (like Redux, React hooks, or backend state reducers), spread syntax is essential for **immutable updates**:
```javascript
const updatedState = {
  ...currentState,
  user: {
    ...currentState.user,
    role: 'admin'
  }
};
```

---

## 🛠️ Practical Examples

### Payload Normalizer (`payloadParser.js`)
We built a robust configuration and payload normalizer demonstrating:
- Nested object & array destructuring with defaults.
- Object rest pattern for stripping sensitive credentials (`password`, `token`, `apiKey`, etc.).
- Spread syntax for immutable state patches and query payload merging.

---

## 📝 Coding Assignment

Implement and test functions in `payloadParser.js`:
- `normalizeConfig(config)`: Deeply unpacks configuration with fallback defaults.
- `stripSensitiveFields(payload, additionalFields)`: Omits sensitive fields securely using rest patterns.
- `sumMetrics(...args)`: Accepts variable arguments using rest parameters.
- `patchState(currentState, patch)`: Immutably merges state patches.
- `mergePayloads(...payloads)`: Combines query payloads cleanly.

---

## 🚀 Expected Output

Sensitive credentials (`password`, `token`, `creditCard`) are stripped cleanly from objects, and missing nested configuration parameters fall back to safe default values without mutating source objects.

---

## 🧪 Testing Instructions

Run the test suite using Node.js built-in test runner:
```bash
node --test curriculum/01-js-fundamentals/day-08-destructuring-spread-and-rest/solution.test.js
```

---

## 💡 Interview Questions

1. **What is the difference between Rest parameters (`...rest`) and Spread syntax (`...spread`)?**
   * *Answer*: Rest parameters collect multiple elements into an array (used in function definitions or destructuring left-hand side). Spread syntax expands elements from an array or object into individual elements or properties (used in function calls or object/array literals right-hand side).
2. **How does nested destructuring assignment handle missing intermediate objects?**
   * *Answer*: If an intermediate property is `undefined` (e.g., `server` is missing in `{}`), attempting to destructure `server: { host }` will throw a `TypeError` unless a default fallback `= {}` is provided at each nesting level (e.g., `server: { host = 'localhost' } = {}`).
3. **Why is immutability important when updating state in JavaScript applications?**
   * *Answer*: Immutability prevents unintended side effects, makes state changes predictable, simplifies debugging (time-travel debugging), and enables efficient change detection in UI frameworks like React.

---

## ✅ Completion Criteria

- [x] All tests in `solution.test.js` pass successfully.
- [x] Nested destructuring with defaults and aliasing correctly tested.
- [x] Immutability verified across state patches and payload merging.
