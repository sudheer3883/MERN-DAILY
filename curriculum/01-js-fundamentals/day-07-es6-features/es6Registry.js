/**
 * ES6 Features - TaskRegistry & LRU-inspired Cache Implementation
 * 
 * Demonstrates:
 * - ES6 Classes with private fields (#) and static methods
 * - Map and Set data structures
 * - Symbol.iterator and generator protocols
 * - Enhanced object literals and template literals
 * - ES Modules (export/import)
 */

export class TaskRegistry {
  // Private fields
  #capacity;
  #tasks;
  #tags;
  #createdAt;

  static DEFAULT_CAPACITY = 100;
  static registryCount = 0;

  constructor(capacity = TaskRegistry.DEFAULT_CAPACITY) {
    if (typeof capacity !== 'number' || capacity <= 0) {
      throw new Error('Capacity must be a positive number');
    }
    this.#capacity = capacity;
    this.#tasks = new Map(); // key -> task object
    this.#tags = new Set();  // unique tag collection
    this.#createdAt = new Date();
    TaskRegistry.registryCount++;
  }

  get capacity() {
    return this.#capacity;
  }

  get size() {
    return this.#tasks.size;
  }

  get createdAt() {
    return this.#createdAt;
  }

  /**
   * Add or update a task. If capacity is exceeded, evicts the oldest (first inserted) task.
   */
  addTask(id, { title, description = '', tags = [] } = {}) {
    if (!id || (typeof id !== 'string' && typeof id !== 'number')) {
      throw new Error('Task ID must be a valid string or number');
    }

    const key = String(id);

    // If task already exists, remove it first so it updates position (insertion order for Map)
    if (this.#tasks.has(key)) {
      this.#tasks.delete(key);
    } else if (this.#tasks.size >= this.#capacity) {
      // Evict oldest entry (first key in Map iterator)
      const oldestKey = this.#tasks.keys().next().value;
      if (oldestKey !== undefined) {
        this.#tasks.delete(oldestKey);
      }
    }

    // Process tags
    const normalizedTags = new Set(tags);
    for (const tag of normalizedTags) {
      this.#tags.add(tag);
    }

    // Enhanced object literal usage
    const task = {
      id: key,
      title,
      description,
      tags: Array.from(normalizedTags),
      updatedAt: new Date(),
      // Method inside object literal
      summary() {
        return `[Task #${this.id}] ${this.title} (${this.tags.join(', ')})`;
      }
    };

    this.#tasks.set(key, task);
    return task;
  }

  getTask(id) {
    const key = String(id);
    return this.#tasks.get(key) || null;
  }

  removeTask(id) {
    const key = String(id);
    return this.#tasks.delete(key);
  }

  hasTag(tag) {
    return this.#tags.has(tag);
  }

  getAllTags() {
    return Array.from(this.#tags);
  }

  // Symbol.iterator support allowing `for (const task of registry)`
  *[Symbol.iterator]() {
    for (const task of this.#tasks.values()) {
      yield task;
    }
  }

  // Custom iterator method for filtering by tag
  *tasksByTag(tag) {
    for (const task of this.#tasks.values()) {
      if (task.tags.includes(tag)) {
        yield task;
      }
    }
  }

  // Static helper to create a registry with preset tasks
  static fromArray(tasksArray, capacity = TaskRegistry.DEFAULT_CAPACITY) {
    const registry = new TaskRegistry(capacity);
    for (const item of tasksArray) {
      registry.addTask(item.id, item);
    }
    return registry;
  }
}
