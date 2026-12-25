/**
 * Day 11: DOM and Events
 * Test Suite: solution.test.js
 * 
 * Verifies HTML escaping (XSS prevention), debounced functions,
 * event delegation patterns, and TodoListController behavior.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeHTML,
  debounce,
  delegateEvent,
  TodoListController
} from './domController.js';

// --- Mock DOM Helper Classes for Node environment testing ---
class MockElement {
  constructor(tagName = 'div') {
    this.tagName = tagName.toUpperCase();
    this.className = '';
    this.attributes = new Map();
    this.children = [];
    this.parentNode = null;
    this.textContent = '';
    this.value = '';
    this.checked = false;
    this._listeners = new Map();
  }

  getAttribute(name) {
    return this.attributes.get(name) ?? null;
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
  }

  removeAttribute(name) {
    this.attributes.delete(name);
  }

  appendChild(child) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  }

  removeChild(child) {
    const index = this.children.indexOf(child);
    if (index !== -1) {
      this.children.splice(index, 1);
      child.parentNode = null;
    }
    return child;
  }

  contains(el) {
    if (el === this) return true;
    let curr = el;
    while (curr) {
      if (curr === this) return true;
      curr = curr.parentNode;
    }
    return false;
  }

  closest(selector) {
    let curr = this;
    while (curr) {
      if (curr._matchesSelector(selector)) {
        return curr;
      }
      curr = curr.parentNode;
    }
    return null;
  }

  _matchesSelector(selector) {
    if (selector.startsWith('.')) {
      const cls = selector.slice(1);
      return this.className.split(/\s+/).includes(cls);
    }
    if (selector.startsWith('[')) {
      // e.g. [data-action] or [data-id] or [data-filter="active"]
      const match = selector.match(/\[([\w-]+)(?:="([^"]+)")?\]/);
      if (match) {
        const attrName = match[1];
        const attrVal = match[2];
        if (this.attributes.has(attrName)) {
          if (attrVal !== undefined) {
            return this.attributes.get(attrName) === attrVal;
          }
          return true;
        }
      }
    }
    if (this.tagName.toLowerCase() === selector.toLowerCase()) {
      return true;
    }
    return false;
  }

  addEventListener(type, listener) {
    if (!this._listeners.has(type)) {
      this._listeners.set(type, []);
    }
    this._listeners.get(type).push(listener);
  }

  removeEventListener(type, listener) {
    if (!this._listeners.has(type)) return;
    const listeners = this._listeners.get(type);
    const index = listeners.indexOf(listener);
    if (index !== -1) {
      listeners.splice(index, 1);
    }
  }

  dispatchEvent(event) {
    event.target = event.target || this;
    let curr = this;
    const path = [];
    while (curr) {
      path.push(curr);
      curr = curr.parentNode;
    }

    // Trigger listeners (bubbling simulation)
    for (const el of path) {
      if (event.cancelBubble) break;
      const listeners = el._listeners.get(event.type);
      if (listeners) {
        for (const listener of [...listeners]) {
          listener.call(el, event);
        }
      }
    }
  }

  querySelectorAll(selector) {
    const results = [];
    const walk = (node) => {
      for (const child of node.children) {
        if (child._matchesSelector(selector)) {
          results.push(child);
        }
        walk(child);
      }
    };
    walk(this);
    return results;
  }

  set innerHTML(html) {
    this.children = [];
    this.textContent = '';
  }

  get innerHTML() {
    return this.children.map(c => `<${c.tagName.toLowerCase()}>${c.textContent}</${c.tagName.toLowerCase()}>`).join('');
  }
}

class MockDocument {
  createElement(tagName) {
    return new MockElement(tagName);
  }
  createDocumentFragment() {
    return new MockElement('fragment');
  }
}

// --- Tests ---

test('escapeHTML - escapes dangerous XSS injection strings correctly', () => {
  const malicious = '<script>alert("XSS & attack");</script>';
  const escaped = escapeHTML(malicious);

  assert.equal(
    escaped,
    '&lt;script&gt;alert(&quot;XSS &amp; attack&quot;);&lt;/script&gt;'
  );
  assert.equal(escapeHTML(null), '');
  assert.equal(escapeHTML(123), '123');
});

test('debounce - delays function execution and coalesces rapid calls', async () => {
  let callCount = 0;
  const debounced = debounce(() => {
    callCount++;
  }, 30);

  debounced();
  debounced();
  debounced();

  assert.equal(callCount, 0, 'Should not fire immediately');

  await new Promise(resolve => setTimeout(resolve, 60));
  assert.equal(callCount, 1, 'Should fire exactly once after delay');
});

test('delegateEvent - triggers handler only when target matches selector within container', () => {
  const container = new MockElement('div');
  const child1 = new MockElement('button');
  child1.className = 'btn-primary';
  const child2 = new MockElement('span');
  child2.className = 'text';

  container.appendChild(child1);
  container.appendChild(child2);

  let triggeredCount = 0;
  let clickedTarget = null;

  const cleanup = delegateEvent(container, 'click', '.btn-primary', (event, target) => {
    triggeredCount++;
    clickedTarget = target;
  });

  // Click child2 (should NOT trigger)
  const event1 = { type: 'click', target: child2 };
  child2.dispatchEvent(event1);
  assert.equal(triggeredCount, 0);

  // Click child1 (SHOULD trigger)
  const event2 = { type: 'click', target: child1 };
  child1.dispatchEvent(event2);
  assert.equal(triggeredCount, 1);
  assert.equal(clickedTarget, child1);

  // Test cleanup
  cleanup();
  child1.dispatchEvent(event2);
  assert.equal(triggeredCount, 1, 'Should not trigger after cleanup');
});

test('TodoListController - manages adding, toggling, filtering, and deleting todos', () => {
  const container = new MockElement('div');
  const inputEl = new MockElement('input');
  const searchEl = new MockElement('input');
  const filterContainer = new MockElement('div');
  const counterEl = new MockElement('div');

  // Stub global document for controller render
  global.document = new MockDocument();

  const controller = new TodoListController({
    container,
    inputEl,
    searchEl,
    filterContainer,
    counterEl
  });

  // 1. Add todos
  const todo1 = controller.addTodo('Learn DOM and Events');
  const todo2 = controller.addTodo('Build React Components');

  assert.equal(controller.todos.length, 2);
  assert.equal(controller.todos[0].text, 'Learn DOM and Events');
  assert.equal(controller.todos[0].completed, false);

  // 2. Toggle todo completion
  controller.toggleTodo(todo1.id);
  assert.equal(controller.todos[0].completed, true);

  // 3. Filter todos ('active' vs 'completed' vs 'all')
  controller.setFilter('active');
  let filtered = controller.getFilteredTodos();
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].text, 'Build React Components');

  controller.setFilter('completed');
  filtered = controller.getFilteredTodos();
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].text, 'Learn DOM and Events');

  controller.setFilter('all');
  assert.equal(controller.getFilteredTodos().length, 2);

  // 4. Delete todo
  controller.deleteTodo(todo2.id);
  assert.equal(controller.todos.length, 1);
  assert.equal(controller.todos[0].id, todo1.id);

  controller.destroy();
  delete global.document;
});
