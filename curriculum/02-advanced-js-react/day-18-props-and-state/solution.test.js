/**
 * solution.test.js
 * Comprehensive test suite for Day 18: Props and State.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  initialTasks,
  computeTaskStats,
  filterTasks,
  taskBoardReducer,
  TaskCard,
  TaskList,
  TaskBoardWidget
} from './taskBoardModel.js';

test('computeTaskStats computes totals and completion rate correctly', () => {
  const tasks = [
    { id: '1', status: 'completed' },
    { id: '2', status: 'completed' },
    { id: '3', status: 'in-progress' },
    { id: '4', status: 'pending' }
  ];

  const stats = computeTaskStats(tasks);
  assert.equal(stats.total, 4);
  assert.equal(stats.completed, 2);
  assert.equal(stats.inProgress, 1);
  assert.equal(stats.pending, 1);
  assert.equal(stats.completionRate, '50%');

  const emptyStats = computeTaskStats([]);
  assert.equal(emptyStats.total, 0);
  assert.equal(emptyStats.completionRate, '0%');

  assert.throws(() => computeTaskStats('not-an-array'), /TypeError/);
});

test('filterTasks correctly filters by search query, status, and category', () => {
  const tasks = [
    { id: '1', title: 'Learn React Hooks', status: 'completed', category: 'React' },
    { id: '2', title: 'Build Redux Store', status: 'in-progress', category: 'Redux' },
    { id: '3', title: 'React Router Setup', status: 'pending', category: 'React' }
  ];

  // No filters
  const all = filterTasks(tasks, {});
  assert.equal(all.length, 3);

  // Status filter
  const completed = filterTasks(tasks, { status: 'completed' });
  assert.equal(completed.length, 1);
  assert.equal(completed[0].id, '1');

  // Category filter
  const reactTasks = filterTasks(tasks, { category: 'React' });
  assert.equal(reactTasks.length, 2);

  // Search filter
  const searchResults = filterTasks(tasks, { search: 'router' });
  assert.equal(searchResults.length, 1);
  assert.equal(searchResults[0].id, '3');

  // Combined filters
  const combined = filterTasks(tasks, { category: 'React', status: 'pending', search: 'setup' });
  assert.equal(combined.length, 1);
  assert.equal(combined[0].id, '3');

  const noMatch = filterTasks(tasks, { search: 'nonexistent' });
  assert.equal(noMatch.length, 0);
});

test('taskBoardReducer handles immutable actions correctly without mutating state', () => {
  const initialState = {
    tasks: [...initialTasks],
    filters: { search: '', status: 'all', category: 'all' }
  };

  // 1. ADD_TASK
  const stateAfterAdd = taskBoardReducer(initialState, {
    type: 'ADD_TASK',
    payload: { title: 'New Test Task', category: 'Testing', priority: 'high' }
  });

  assert.equal(stateAfterAdd.tasks.length, initialState.tasks.length + 1);
  assert.equal(stateAfterAdd.tasks[0].title, 'New Test Task');
  assert.equal(initialState.tasks.length, initialTasks.length); // original state immutable

  // 2. TOGGLE_TASK_STATUS (cycles pending -> in-progress -> completed -> pending)
  const taskId = initialState.tasks[3].id; // pending task
  const initialStatus = initialState.tasks[3].status;
  
  const stateAfterToggle1 = taskBoardReducer(initialState, {
    type: 'TOGGLE_TASK_STATUS',
    payload: { id: taskId }
  });
  const toggledTask = stateAfterToggle1.tasks.find(t => t.id === taskId);
  assert.notEqual(toggledTask.status, initialStatus);

  // 3. SET_SEARCH and SET_STATUS_FILTER
  const stateAfterSearch = taskBoardReducer(initialState, {
    type: 'SET_SEARCH',
    payload: { search: 'jsx' }
  });
  assert.equal(stateAfterSearch.filters.search, 'jsx');
  assert.equal(initialState.filters.search, ''); // immutable

  const stateAfterStatusFilter = taskBoardReducer(stateAfterSearch, {
    type: 'SET_STATUS_FILTER',
    payload: { status: 'completed' }
  });
  assert.equal(stateAfterStatusFilter.filters.status, 'completed');
  assert.equal(stateAfterStatusFilter.filters.search, 'jsx'); // retained

  // 4. DELETE_TASK
  const deleteId = initialState.tasks[0].id;
  const stateAfterDelete = taskBoardReducer(initialState, {
    type: 'DELETE_TASK',
    payload: { id: deleteId }
  });
  assert.equal(stateAfterDelete.tasks.length, initialState.tasks.length - 1);
  assert.equal(stateAfterDelete.tasks.some(t => t.id === deleteId), false);

  // 5. RESET_FILTERS
  const stateAfterReset = taskBoardReducer(stateAfterStatusFilter, {
    type: 'RESET_FILTERS'
  });
  assert.equal(stateAfterReset.filters.search, '');
  assert.equal(stateAfterReset.filters.status, 'all');
  assert.equal(stateAfterReset.filters.category, 'all');
});

test('TaskBoardWidget and TaskList render components correctly with derived state', () => {
  const state = {
    tasks: initialTasks,
    filters: { search: 'React', status: 'completed', category: 'all' }
  };

  const widget = TaskBoardWidget(state, () => {});
  assert.equal(widget.type, 'div');
  assert.equal(widget.stats.total, initialTasks.length);
  assert.ok(widget.filteredCount > 0);

  // Test TaskCard actions trigger correctly
  let toggledId = null;
  const card = TaskCard({
    task: initialTasks[0],
    onToggleStatus: (id) => { toggledId = id; }
  });

  assert.equal(card.type, 'div');
  const toggleBtn = card.children.find(c => c.type === 'button' && c.props.className === 'toggle-btn');
  toggleBtn.props.onClick();
  assert.equal(toggledId, initialTasks[0].id);
});
