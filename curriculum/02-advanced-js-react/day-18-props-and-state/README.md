# Day 18: Props and State — Advanced JavaScript & React

Welcome to **Day 18** of the MERN60 Challenge! Today, you master the foundational data mechanics of React: **Props** (read-only configuration passed down from parent to child) and **State** (mutable, encapsulated component memory that triggers re-renders).

---

## Learning Objectives

1. **Distinguish Immutable Read-Only Props from Mutable Component State**: Understand why props must never be mutated by child components (one-way data flow) and how state drives internal component re-rendering.
2. **Lift State Up to the Lowest Common Ancestor**: Synchronize sibling components (e.g., Search Bar, Filter Panel, and Task List) by elevating shared state and passing down callback handlers via props.
3. **Avoid Derived-State Duplication Bugs**: Compute derived statistics (totals, completion rates, filtered subsets) on the fly during render or via pure selectors rather than duplicating source-of-truth state.

---

## Topic Explanation

### 1. Props (Properties)
* **Read-Only**: Props flow strictly top-down (parent to child). A child component must never modify its received props.
* **Component Configuration**: Like function parameters, props configure how a component renders its output.

### 2. State
* **Encapsulated & Mutable**: State represents data that changes over time within a component (e.g., input values, toggled flags, task lists).
* **Triggers Re-renders**: Updating state via setter functions (`useState` or reducers) schedules a component re-render with fresh data.

### 3. Lifting State Up
When two or more sibling components need to share data or reflect each other's changes, you remove local state from the siblings and place it in their **closest common ancestor**. The ancestor passes down the state as props and passes down updater callbacks (handlers) so siblings can trigger state transitions.

---

## Practical Examples

### Pure State Transition Reducer & Selector
```javascript
export function taskBoardReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_TASK_STATUS':
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload.id
            ? { ...task, status: nextStatus(task.status) }
            : task
        )
      };
    default:
      return state;
  }
}
```

---

## Coding Assignment

Implement a stateful TaskBoard model and widget (`taskBoardModel.js`) featuring:
- **Immutable State Reducer**: Supporting task creation, status cycling, updates, deletions, and filter adjustments.
- **Derived Statistics Selector**: Computing total tasks, completed/in-progress counts, and completion percentages without duplicating state.
- **Pure Filtering Engine**: Filtering tasks by search query, status, and category simultaneously.

---

## Expected Output

- Task filtering, toggling, and derived statistics stay perfectly synchronized.
- Unit tests (`solution.test.js`) pass successfully with `node --test`.

---

## Testing Instructions

Run the test suite using Node's native test runner:
```bash
node --test curriculum/02-advanced-js-react/day-18-props-and-state/solution.test.js
```

---

## Interview Questions

1. **Why are props considered read-only in React?**
   * *Answer:* React enforces one-way (unidirectional) data flow. If child components could mutate props directly, debugging data flow across a large component tree would become extremely difficult, and parent components would lose control over their children's rendering.
2. **What is "Lifting State Up" and when do you need it?**
   * *Answer:* Lifting state up involves moving state from lower-level components to their nearest common ancestor when multiple sibling components need to reflect or modify the same data.
3. **What is a "derived-state duplication bug" and how do you avoid it?**
   * *Answer:* Storing computed values (like `completedCount`) as independent state variables alongside `tasks` leads to synchronization bugs when `tasks` update without updating the derived state counter. Avoid this by computing derived values directly during render or via pure selector functions.
