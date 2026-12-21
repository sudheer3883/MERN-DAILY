# Day 07: ES6 Features & Advanced Data Structures

Welcome to Day 07 of the **MERN60 Challenge**! Today we dive deep into modern ECMAScript (ES6+) features, exploring advanced object capabilities, ES Modules, collections (`Map`, `Set`), symbols, and robust object-oriented encapsulation using private class fields.

---

## 📚 Learning Objectives

1. **Modern Syntax & Literals**: Master template literals, enhanced object literals (property shorthand, computed property names, method definitions).
2. **ES Modules (`import`/`export`)**: Structure clean, modular applications with default and named exports.
3. **Advanced Collections**: Leverage `Map` for ordered key-value storage and `Set` for unique collection management.
4. **Iterators & Symbols**: Implement custom iteration protocols using `Symbol.iterator` and generator functions (`function*`).
5. **Class Encapsulation**: Write concise classes featuring true private fields (`#fieldName`) and static methods/properties.

---

## 🧠 Topic Explanation

### 1. Enhanced Object Literals & Template Literals
ES6 simplified object creation:
```javascript
const role = 'admin';
const user = {
  name: 'Alice',
  role, // Property shorthand (same as role: role)
  ['is' + role.toUpperCase()]: true, // Computed property name
  greet() { // Method definition shorthand
    return `Hello, I am ${this.name}`; // Template literal interpolation
  }
};
```

### 2. Map vs Set
- **`Map`**: Key-value store where *any* value (objects, primitives) can be a key, maintaining insertion order and offering $O(1)$ lookups and size tracking.
- **`Set`**: Collection of unique values of any type, perfect for tags, deduplication, and fast membership checks (`.has()`).

### 3. Private Class Fields (`#`)
Before ES2022, privacy in JavaScript was simulated using closures or symbols (`_private`). Native `#` syntax enforces true runtime privacy:
```javascript
class SecureVault {
  #secret = 'Top Secret';
  reveal() {
    return this.#secret;
  }
}
const vault = new SecureVault();
// vault.#secret -> SyntaxError: Private field '#secret' must be declared in an enclosing class
```

### 4. Iterators & Generators (`Symbol.iterator`)
Making custom classes iterable allows them to be consumed via `for...of` loops, spread syntax (`...`), and array destructuring:
```javascript
class Playlist {
  #tracks = ['Song A', 'Song B'];
  *[Symbol.iterator]() {
    for (const track of this.#tracks) {
      yield track;
    }
  }
}
```

---

## 💻 Coding Assignment

Implement a `TaskRegistry` class in `es6Registry.js` that:
- Uses private fields (`#capacity`, `#tasks`, `#tags`, `#createdAt`) to manage state securely.
- Utilizes a `Map` for task storage with automatic capacity eviction (FIFO / LRU-style oldest eviction).
- Uses a `Set` to track unique tags across all registered tasks.
- Implements `Symbol.iterator` for native `for...of` iteration over tasks.
- Provides generator methods like `tasksByTag(tag)`.

---

## 🚀 Practical Examples

```javascript
import { TaskRegistry } from './es6Registry.js';

const registry = new TaskRegistry(2); // Max capacity 2

registry.addTask(1, { title: 'Setup Repo', tags: ['git', 'setup'] });
registry.addTask(2, { title: 'Write Code', tags: ['dev', 'js'] });

console.log(registry.size); // 2

// Exceeds capacity -> evicts Task 1
registry.addTask(3, { title: 'Test Code', tags: ['testing', 'js'] });
console.log(registry.getTask(1)); // null (evicted)

// Iterate using for...of (powered by Symbol.iterator)
for (const task of registry) {
  console.log(task.title);
}
```

---

## 🧪 Testing Instructions

Run the test suite using Node's built-in test runner:

```bash
node --test curriculum/01-js-fundamentals/day-07-es6-features/solution.test.js
```

---

## 📋 Interview Questions

1. **What is the difference between a plain JavaScript Object and a `Map`?**
   *Ans:* Maps allow keys of any type (including objects and functions), maintain strict insertion order, provide built-in `.size` property, and have no prototype pollution risks. Objects have prototype chains and string/Symbol keys only.
2. **How do ES6 private fields (`#`) differ from conventional `_private` naming conventions?**
   *Ans:* Conventional `_` is merely a convention and remains fully accessible from outside the class instance. `#` fields are strictly enforced at the language syntax and engine level, throwing SyntaxErrors or TypeErrors upon unauthorized external access.
3. **What is an iterable in JavaScript, and what protocol must an object implement to be iterable?**
   *Ans:* An iterable object implements the `Symbol.iterator` method, which returns an iterator object conforming to the iterator protocol (having a `.next()` method returning `{ value, done }`).
4. **Why are generator functions (`function*`) useful when working with custom collections?**
   *Ans:* Generators simplify iterator creation by suspending execution via `yield`, automatically handling state management and yielding values on-demand without needing to pre-allocate full intermediate arrays.

---

## ✅ Completion Criteria

- [x] ES module (`es6Registry.js`) created with class encapsulation and private fields.
- [x] `Map` and `Set` utilized effectively for data storage and tag tracking.
- [x] `Symbol.iterator` implemented successfully.
- [x] Unit tests (`solution.test.js`) pass successfully with `node --test`.
