import test from 'node:test';
import assert from 'node:assert/strict';
import { TaskRegistry } from './es6Registry.js';

test('TaskRegistry instantiation and basic properties', () => {
  const registry = new TaskRegistry(3);
  assert.equal(registry.capacity, 3);
  assert.equal(registry.size, 0);
  assert.ok(registry.createdAt instanceof Date);
});

test('Task addition and retrieval', () => {
  const registry = new TaskRegistry(5);
  registry.addTask(1, { title: 'Learn ES6', tags: ['javascript', 'es6'] });

  const task = registry.getTask(1);
  assert.ok(task);
  assert.equal(task.title, 'Learn ES6');
  assert.deepEqual(task.tags, ['javascript', 'es6']);
  assert.equal(registry.size, 1);
});

test('Capacity enforcement and LRU eviction', () => {
  const registry = new TaskRegistry(2);
  registry.addTask('a', { title: 'Task A' });
  registry.addTask('b', { title: 'Task B' });
  
  assert.equal(registry.size, 2);
  assert.ok(registry.getTask('a'));
  assert.ok(registry.getTask('b'));

  // Adding a 3rd task should evict 'a' (oldest)
  registry.addTask('c', { title: 'Task C' });
  
  assert.equal(registry.size, 2);
  assert.equal(registry.getTask('a'), null); // Evicted
  assert.ok(registry.getTask('b'));
  assert.ok(registry.getTask('c'));
});

test('Tag tracking using Set', () => {
  const registry = new TaskRegistry(10);
  registry.addTask(1, { title: 'T1', tags: ['urgent', 'frontend'] });
  registry.addTask(2, { title: 'T2', tags: ['urgent', 'backend'] });

  assert.equal(registry.hasTag('urgent'), true);
  assert.equal(registry.hasTag('frontend'), true);
  assert.equal(registry.hasTag('database'), false);

  const allTags = registry.getAllTags();
  assert.deepEqual(allTags.sort(), ['urgent', 'frontend', 'backend'].sort());
});

test('Symbol.iterator support (for...of loop)', () => {
  const registry = new TaskRegistry(5);
  registry.addTask(1, { title: 'Task 1' });
  registry.addTask(2, { title: 'Task 2' });

  const titles = [];
  for (const task of registry) {
    titles.push(task.title);
  }

  assert.deepEqual(titles, ['Task 1', 'Task 2']);
});

test('Generator method tasksByTag', () => {
  const registry = new TaskRegistry(10);
  registry.addTask(1, { title: 'Fix bug', tags: ['bug'] });
  registry.addTask(2, { title: 'Add feature', tags: ['feature'] });
  registry.addTask(3, { title: 'Fix login', tags: ['bug', 'auth'] });

  const bugTasks = Array.from(registry.tasksByTag('bug'));
  assert.equal(bugTasks.length, 2);
  assert.equal(bugTasks[0].title, 'Fix bug');
  assert.equal(bugTasks[1].title, 'Fix login');
});

test('Encapsulation of private fields (#capacity, #tasks)', () => {
  const registry = new TaskRegistry(5);
  // Private fields cannot be accessed directly or via dot notation from outside
  assert.equal(registry.capacity, 5);
  assert.equal(registry.tasks, undefined);
  assert.equal(registry['#capacity'], undefined);
});

test('Static factory method fromArray', () => {
  const items = [
    { id: '1', title: 'One', tags: ['a'] },
    { id: '2', title: 'Two', tags: ['b'] }
  ];
  const registry = TaskRegistry.fromArray(items, 10);
  assert.equal(registry.size, 2);
  assert.equal(registry.getTask('1').title, 'One');
});
