# Day 04: Arrays and Array Methods - E-commerce Cart & Analytics Engine

Welcome to **Day 04** of the MERN60 Challenge! In this module, we explore JavaScript arrays, higher-order array transformation methods, immutability best practices, and advanced aggregation pipelines.

---

## 📚 Learning Objectives

1. **Master Higher-Order Methods**: Use `.map()`, `.filter()`, `.reduce()`, `.find()`, `.some()`, `.every()`, and `.flatMap()` effectively without mutating source arrays.
2. **Mutating vs Immutable Patterns**: Understand destructive methods (`.push()`, `.pop()`, `.splice()`, `.sort()`) versus safe immutable patterns (`.slice()`, object spreading `{ ...item }`, and `.toSorted()`).
3. **Data Aggregation Pipelines**: Solve real-world data aggregation, grouping, chunking, and reporting tasks using `.reduce()`.

---

## 🧠 Topic Explanation

Arrays are foundational data structures in JavaScript. In modern JavaScript (ES6+), functional array methods allow us to transform data cleanly and predictably without side effects.

### Key Concepts:
- **Immutability**: Transforming arrays by creating shallow copies (`[...arr]`) or new objects (`{ ...item }`) ensures predictable state management (crucial in React and Node.js APIs).
- **Transformation (`map`)**: Transforms each element into a new element of equal length.
- **Selection (`filter`)**: Returns a subset of elements matching a predicate condition.
- **Aggregation (`reduce`)**: Reduces an array of elements down to a single value (number, string, object, or nested accumulator).
- **Verification (`some`, `every`)**: Tests elements against a condition (short-circuiting).

---

## 💻 Practical Examples

### 1. Immutable Total Calculation (`reduce`)
```javascript
const cart = [{ price: 100, quantity: 2 }, { price: 50, quantity: 1 }];
const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0); // 250
```

### 2. Immutable Price Discount (`map`)
```javascript
const discounted = cart.map(item => ({
  ...item,
  price: item.price * 0.9
}));
```

---

## 🛠️ Coding Assignment: `cartEngine.js`

Implement an e-commerce cart and analytics engine containing:
- `calculateCartTotal(cart)`
- `filterByCategory(cart, category)`
- `applyCategoryDiscount(cart, category, discountPercent)`
- `findItemById(cart, id)`
- `validateMinimumQuantities(cart, minQty)`
- `hasCategory(cart, category)`
- `sortCartByPrice(cart, direction)`
- `groupBy(cart)`
- `chunk(array, size)`
- `getCartAnalytics(cart)`

---

## 🧪 Testing Instructions

Run the test suite using Node's built-in test runner:
```bash
node --test curriculum/01-js-fundamentals/day-04-arrays-and-array-methods/solution.test.js
```

---

## 🎯 Completion Criteria

- [x] Zero mutations on input arrays across all functions.
- [x] All unit tests pass successfully.
- [x] Clean, well-documented ES modules.
