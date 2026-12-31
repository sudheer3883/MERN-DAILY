# Day 17: Components and JSX

## Learning Objectives
- Compose reusable functional components and understand JSX compilation under the hood.
- Render lists properly with stable unique `key` props (never array index for dynamic or reorderable lists).
- Use React Fragments and children composition patterns for flexible, maintainable UI layouts.
- Implement robust prop validation and key integrity checks.

---

## Topic Explanation

### 1. Functional Components & JSX Compilation
In React, a component is simply a JavaScript function that accepts `props` and returns JSX (or React elements). Under the hood, JSX is compiled by Babel or TypeScript into standard JavaScript function calls:
```jsx
// JSX
const element = <div className="card">Hello React</div>;

// Compiled equivalent (React.createElement)
const element = React.createElement('div', { className: 'card' }, 'Hello React');
```

### 2. List Rendering & Key Integrity
When rendering lists (`Array.prototype.map`), React requires every list item to have a unique `key` prop. 
- **Why never use array index (`index`) as key for dynamic lists?** If items are reordered, inserted, or deleted, index-based keys lead to stale component state, subtle UI bugs, and poor rendering performance.
- **Best Practice:** Use stable unique identifiers (e.g., `item.id`, database UUIDs, or slugified keys).

### 3. Fragments & Children Composition
- **Fragments (`<>...</>` or `<React.Fragment>`):** Allow grouping multiple elements without adding redundant DOM wrapper nodes (`<div>`).
- **Children Composition:** Passing components or elements via the `children` prop enables powerful layout wrappers and reusable container components.

---

## Practical Examples

### Badge Component
```javascript
export function Badge({ label, variant = 'neutral', size = 'md' }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-sm font-medium ${variants[variant]}`}>
      {label}
    </span>
  );
}
```

### Roadmap List with Key Integrity
```javascript
export function RoadmapList({ items = [] }) {
  return (
    <div className="space-y-4">
      {items.map(item => (
        <RoadmapCard key={item.id} {...item} />
      ))}
    </div>
  );
}
```

---

## Coding Assignment
Build a reusable UI component kit (`Badge`, `StatCard`, `RoadmapCard`, `EmptyState`) along with prop validation helpers and list-key integrity validation (`validateListKeys`).

---

## Expected Output
Structured UI component virtual trees and HTML renders that pass all unit tests without key warnings or prop type mismatches.

---

## Interview Questions
1. **What happens under the hood when JSX is compiled?**
   *JSX is transformed into `React.createElement(type, props, ...children)` calls which produce immutable virtual DOM descriptor objects.*
2. **Why is using the array index as a `key` considered an anti-pattern for dynamic lists?**
   *Indices change when items are reordered or filtered out, causing React to mismatch component instances, preserve stale local state, and trigger incorrect DOM mutations.*
3. **How does React.Fragment improve DOM structure?**
   *It allows returning multiple sibling nodes from a component without introducing unnecessary wrapper `<div>` elements that can break CSS flexbox or grid layouts.*

---

## Testing Instructions
Run the test suite using Node's native test runner:
```bash
node --test curriculum/02-advanced-js-react/day-17-components-and-jsx/solution.test.js
```

---

## Completion Criteria
- [x] Reusable functional components (`Badge`, `StatCard`, `RoadmapCard`, `EmptyState`) implemented.
- [x] List rendering with stable unique `key` validation.
- [x] Prop validation helper utilities.
- [x] All tests passing successfully.
