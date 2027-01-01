/**
 * taskBoardModel.js
 * Pure state transition functions, filter logic, and derived statistics for TaskBoard.
 * Adheres strictly to React principles: props are read-only, state is immutable,
 * state is lifted to the lowest common ancestor, and derived state is computed on the fly.
 */

/**
 * Initial task list
 */
export const initialTasks = [
  { id: 'task-1', title: 'Learn JSX and Components', status: 'completed', category: 'React', priority: 'high' },
  { id: 'task-2', title: 'Master Props and Read-only Data Flow', status: 'completed', category: 'React', priority: 'high' },
  { id: 'task-3', title: 'Lift State Up to Lowest Common Ancestor', status: 'in-progress', category: 'React', priority: 'urgent' },
  { id: 'task-4', title: 'Prevent Derived State Duplication Bugs', status: 'pending', category: 'Architecture', priority: 'medium' },
  { id: 'task-5', title: 'Build Stateful TaskBoard Component', status: 'pending', category: 'React', priority: 'high' }
];

/**
 * Computes derived statistics from tasks list (without duplicating state).
 * @param {Array} tasks 
 * @returns {Object} { total, completed, inProgress, pending, completionRate }
 */
export function computeTaskStats(tasks) {
  if (!Array.isArray(tasks)) {
    throw new TypeError('tasks must be an array');
  }

  const total = tasks.length;
  if (total === 0) {
    return { total: 0, completed: 0, inProgress: 0, pending: 0, completionRate: '0%' };
  }

  let completed = 0;
  let inProgress = 0;
  let pending = 0;

  for (const task of tasks) {
    if (task.status === 'completed') completed++;
    else if (task.status === 'in-progress') inProgress++;
    else if (task.status === 'pending') pending++;
  }

  const rate = Math.round((completed / total) * 100);

  return {
    total,
    completed,
    inProgress,
    pending,
    completionRate: `${rate}%`
  };
}

/**
 * Filters tasks based on search query, status filter, and category filter.
 * Pure function: does not mutate tasks or filters.
 * @param {Array} tasks 
 * @param {Object} filters - { search: string, status: string, category: string }
 * @returns {Array} filtered tasks
 */
export function filterTasks(tasks, filters = {}) {
  if (!Array.isArray(tasks)) {
    throw new TypeError('tasks must be an array');
  }

  const search = (filters.search || '').trim().toLowerCase();
  const status = filters.status || 'all';
  const category = filters.category || 'all';

  return tasks.filter(task => {
    // Status filter
    if (status !== 'all' && task.status !== status) {
      return false;
    }
    // Category filter
    if (category !== 'all' && task.category !== category) {
      return false;
    }
    // Search filter (matches title or category)
    if (search) {
      const matchTitle = task.title.toLowerCase().includes(search);
      const matchCategory = task.category.toLowerCase().includes(search);
      if (!matchTitle && !matchCategory) {
        return false;
      }
    }
    return true;
  });
}

/**
 * Pure state reducer for task board actions.
 * Immutable updates: returns new state objects/arrays instead of mutating existing ones.
 * 
 * Actions supported:
 * - { type: 'ADD_TASK', payload: { title, category, priority } }
 * - { type: 'TOGGLE_TASK_STATUS', payload: { id } }
 * - { type: 'UPDATE_TASK', payload: { id, title, status, category, priority } }
 * - { type: 'DELETE_TASK', payload: { id } }
 * - { type: 'SET_SEARCH', payload: { search } }
 * - { type: 'SET_STATUS_FILTER', payload: { status } }
 * - { type: 'SET_CATEGORY_FILTER', payload: { category } }
 * - { type: 'RESET_FILTERS' }
 * 
 * @param {Object} state - current state { tasks, filters }
 * @param {Object} action - action object { type, payload }
 * @returns {Object} new state { tasks, filters }
 */
export function taskBoardReducer(state, action) {
  if (!state || typeof state !== 'object') {
    throw new TypeError('state must be an object');
  }
  if (!action || typeof action.type !== 'string') {
    throw new TypeError('action must be an object with a type string');
  }

  const tasks = state.tasks || [];
  const filters = state.filters || { search: '', status: 'all', category: 'all' };

  switch (action.type) {
    case 'ADD_TASK': {
      const { title, category = 'General', priority = 'medium' } = action.payload || {};
      if (!title || typeof title !== 'string' || !title.trim()) {
        throw new Error('ADD_TASK requires a non-empty title string');
      }
      const newTask = {
        id: `task-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        title: title.trim(),
        status: 'pending',
        category,
        priority
      };
      return {
        ...state,
        tasks: [newTask, ...tasks]
      };
    }

    case 'TOGGLE_TASK_STATUS': {
      const { id } = action.payload || {};
      const updatedTasks = tasks.map(task => {
        if (task.id === id) {
          let nextStatus = 'pending';
          if (task.status === 'pending') nextStatus = 'in-progress';
          else if (task.status === 'in-progress') nextStatus = 'completed';
          else if (task.status === 'completed') nextStatus = 'pending';

          return { ...task, status: nextStatus };
        }
        return task;
      });
      return {
        ...state,
        tasks: updatedTasks
      };
    }

    case 'UPDATE_TASK': {
      const { id, ...updates } = action.payload || {};
      const updatedTasks = tasks.map(task => {
        if (task.id === id) {
          return { ...task, ...updates };
        }
        return task;
      });
      return {
        ...state,
        tasks: updatedTasks
      };
    }

    case 'DELETE_TASK': {
      const { id } = action.payload || {};
      const filteredTasks = tasks.filter(task => task.id !== id);
      return {
        ...state,
        tasks: filteredTasks
      };
    }

    case 'SET_SEARCH': {
      const { search = '' } = action.payload || {};
      return {
        ...state,
        filters: { ...filters, search }
      };
    }

    case 'SET_STATUS_FILTER': {
      const { status = 'all' } = action.payload || {};
      return {
        ...state,
        filters: { ...filters, status }
      };
    }

    case 'SET_CATEGORY_FILTER': {
      const { category = 'all' } = action.payload || {};
      return {
        ...state,
        filters: { ...filters, category }
      };
    }

    case 'RESET_FILTERS': {
      return {
        ...state,
        filters: { search: '', status: 'all', category: 'all' }
      };
    }

    default:
      return state;
  }
}

/**
 * Component representation mocks for React-like testing without DOM/JSX engine dependency.
 */
export function TaskCard({ task, onToggleStatus, onDelete }) {
  return {
    type: 'div',
    props: {
      className: `task-card priority-${task.priority} status-${task.status}`,
      'data-testid': `task-${task.id}`
    },
    children: [
      { type: 'span', props: { className: 'task-title' }, children: [task.title] },
      { type: 'span', props: { className: 'task-category' }, children: [task.category] },
      { type: 'span', props: { className: 'task-status' }, children: [task.status] },
      {
        type: 'button',
        props: {
          className: 'toggle-btn',
          onClick: () => onToggleStatus && onToggleStatus(task.id)
        },
        children: ['Toggle']
      },
      {
        type: 'button',
        props: {
          className: 'delete-btn',
          onClick: () => onDelete && onDelete(task.id)
        },
        children: ['Delete']
      }
    ]
  };
}

export function TaskList({ tasks, onToggleStatus, onDelete }) {
  if (!tasks || tasks.length === 0) {
    return {
      type: 'div',
      props: { className: 'empty-tasks' },
      children: ['No tasks match your filters.']
    };
  }

  return {
    type: 'div',
    props: { className: 'task-list' },
    children: tasks.map(task => TaskCard({ task, onToggleStatus, onDelete }))
  };
}

export function TaskBoardWidget(state, dispatch) {
  const safeState = state || {};
  const tasks = safeState.tasks || [];
  const filters = safeState.filters || { search: '', status: 'all', category: 'all' };

  const filtered = filterTasks(tasks, filters);
  const stats = computeTaskStats(tasks);

  return {
    type: 'div',
    props: { className: 'task-board-container' },
    stats,
    filteredCount: filtered.length,
    children: [
      {
        type: 'header',
        props: { className: 'board-header' },
        children: [`TaskBoard (Total: ${stats.total}, Completed: ${stats.completionRate})`]
      },
      TaskList({
        tasks: filtered,
        onToggleStatus: (id) => dispatch && dispatch({ type: 'TOGGLE_TASK_STATUS', payload: { id } }),
        onDelete: (id) => dispatch && dispatch({ type: 'DELETE_TASK', payload: { id } })
      })
    ]
  };
}
