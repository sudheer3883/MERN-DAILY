/**
 * Day 11: DOM and Events
 * Module: domController.js
 * 
 * Provides secure DOM manipulation (safe HTML escaping against XSS),
 * event delegation utilities, debounced event handlers, and a Todo & Filter Controller.
 */

/**
 * Escapes unsafe HTML characters to prevent XSS.
 * @param {string} str 
 * @returns {string}
 */
export function escapeHTML(str) {
  if (typeof str !== 'string') {
    str = String(str ?? '');
  }
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Creates a debounced function that delays invoking func until after wait milliseconds
 * have elapsed since the last time the debounced function was invoked.
 * @param {Function} func 
 * @param {number} wait 
 * @returns {Function}
 */
export function debounce(func, wait = 300) {
  let timeoutId = null;
  const debounced = function(...args) {
    const context = this;
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      func.apply(context, args);
      timeoutId = null;
    }, wait);
  };
  debounced.cancel = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };
  return debounced;
}

/**
 * Sets up event delegation on a container element for a specific target selector and event type.
 * @param {Element} container - Parent element listening to bubbled events
 * @param {string} eventType - e.g. 'click', 'input', 'change'
 * @param {string} targetSelector - CSS selector for target elements (e.g. '.todo-item', 'button')
 * @param {Function} handler - Callback invoked with (event, matchedTargetElement)
 * @returns {Function} cleanup function to remove listener
 */
export function delegateEvent(container, eventType, targetSelector, handler) {
  if (!container || typeof container.addEventListener !== 'function') {
    throw new Error('Invalid container element provided for event delegation.');
  }

  const listener = (event) => {
    const matchedTarget = event.target.closest(targetSelector);
    // Ensure matchedTarget is within container
    if (matchedTarget && container.contains(matchedTarget)) {
      handler.call(matchedTarget, event, matchedTarget);
    }
  };

  container.addEventListener(eventType, listener);

  return () => {
    container.removeEventListener(eventType, listener);
  };
}

/**
 * TodoListController manages state, filtering, search, and DOM rendering
 * using DocumentFragment for performance and delegation for event handling.
 */
export class TodoListController {
  /**
   * @param {Object} options
   * @param {Element} options.container - DOM container element for todos
   * @param {Element} options.inputEl - Input element for new todos
   * @param {Element} options.searchEl - Search input element
   * @param {Element} options.filterContainer - Element containing filter buttons
   * @param {Element} options.counterEl - Element displaying active count/stats
   */
  constructor({ container, inputEl, searchEl, filterContainer, counterEl } = {}) {
    this.container = container;
    this.inputEl = inputEl;
    this.searchEl = searchEl;
    this.filterContainer = filterContainer;
    this.counterEl = counterEl;

    this.todos = [];
    this.filter = 'all'; // 'all' | 'active' | 'completed'
    this.searchQuery = '';

    this._cleanupFns = [];
    this.init();
  }

  /**
   * Initialize state and attach event listeners
   */
  init() {
    if (this.container) {
      // Delegate click actions on todo items (toggle, delete, edit)
      const cleanupClick = delegateEvent(this.container, 'click', '[data-action]', (event, target) => {
        const action = target.getAttribute('data-action');
        const id = Number(target.closest('[data-id]')?.getAttribute('data-id'));
        if (!isNaN(id)) {
          if (action === 'toggle') {
            this.toggleTodo(id);
          } else if (action === 'delete') {
            this.deleteTodo(id);
          }
        }
      });
      this._cleanupFns.push(cleanupClick);
    }

    if (this.inputEl) {
      const handleKeydown = (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          const text = this.inputEl.value.trim();
          if (text) {
            this.addTodo(text);
            this.inputEl.value = '';
          }
        }
      };
      this.inputEl.addEventListener('keydown', handleKeydown);
      this._cleanupFns.push(() => {
        this.inputEl.removeEventListener('keydown', handleKeydown);
      });
    }

    if (this.searchEl) {
      const debouncedSearch = debounce((event) => {
        this.searchQuery = event.target.value.trim().toLowerCase();
        this.render();
      }, 150);

      this.searchEl.addEventListener('input', debouncedSearch);
      this._cleanupFns.push(() => {
        this.searchEl.removeEventListener('input', debouncedSearch);
        debouncedSearch.cancel();
      });
    }

    if (this.filterContainer) {
      const cleanupFilter = delegateEvent(this.filterContainer, 'click', '[data-filter]', (event, target) => {
        const filterName = target.getAttribute('data-filter');
        if (filterName) {
          this.setFilter(filterName);
        }
      });
      this._cleanupFns.push(cleanupFilter);
    }

    this.render();
  }

  /**
   * Adds a new todo item
   * @param {string} text 
   * @returns {Object} added todo
   */
  addTodo(text) {
    if (!text || typeof text !== 'string') return null;
    const todo = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      text: text.trim(),
      completed: false,
      createdAt: new Date().toISOString()
    };
    this.todos.push(todo);
    this.render();
    return todo;
  }

  /**
   * Toggles completion status of a todo by id
   * @param {number} id 
   */
  toggleTodo(id) {
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      this.render();
    }
  }

  /**
   * Deletes a todo by id
   * @param {number} id 
   */
  deleteTodo(id) {
    const initialLen = this.todos.length;
    this.todos = this.todos.filter(t => t.id !== id);
    if (this.todos.length !== initialLen) {
      this.render();
    }
  }

  /**
   * Sets current filter mode ('all', 'active', 'completed')
   * @param {string} filterName 
   */
  setFilter(filterName) {
    if (['all', 'active', 'completed'].includes(filterName)) {
      this.filter = filterName;
      this.render();
    }
  }

  /**
   * Gets filtered and searched todos
   * @returns {Array}
   */
  getFilteredTodos() {
    return this.todos.filter(todo => {
      // Filter match
      let matchesFilter = true;
      if (this.filter === 'active') matchesFilter = !todo.completed;
      if (this.filter === 'completed') matchesFilter = todo.completed;

      // Search match
      let matchesSearch = true;
      if (this.searchQuery) {
        matchesSearch = todo.text.toLowerCase().includes(this.searchQuery);
      }

      return matchesFilter && matchesSearch;
    });
  }

  /**
   * Renders todos to container using DocumentFragment for performance,
   * updates counter and active filter UI.
   */
  render() {
    const filtered = this.getFilteredTodos();

    if (this.container && typeof document !== 'undefined') {
      this.container.innerHTML = '';
      const fragment = document.createDocumentFragment();

      if (filtered.length === 0) {
        const emptyEl = document.createElement('div');
        emptyEl.className = 'todo-empty';
        emptyEl.textContent = this.todos.length === 0 ? 'No todos yet. Add one above!' : 'No matching todos found.';
        fragment.appendChild(emptyEl);
      } else {
        filtered.forEach(todo => {
          const itemEl = document.createElement('div');
          itemEl.className = `todo-item ${todo.completed ? 'completed' : ''}`;
          itemEl.setAttribute('data-id', todo.id);

          // Construct inner structure safely with textContent or escaped HTML
          const checkboxEl = document.createElement('input');
          checkboxEl.type = 'checkbox';
          checkboxEl.checked = todo.completed;
          checkboxEl.setAttribute('data-action', 'toggle');
          checkboxEl.setAttribute('aria-label', `Toggle ${todo.text}`);

          const textSpan = document.createElement('span');
          textSpan.className = 'todo-text';
          textSpan.textContent = todo.text; // Safe from XSS!

          const deleteBtn = document.createElement('button');
          deleteBtn.type = 'button';
          deleteBtn.className = 'todo-delete';
          deleteBtn.setAttribute('data-action', 'delete');
          deleteBtn.setAttribute('aria-label', `Delete ${todo.text}`);
          deleteBtn.textContent = 'Delete';

          itemEl.appendChild(checkboxEl);
          itemEl.appendChild(textSpan);
          itemEl.appendChild(deleteBtn);

          fragment.appendChild(itemEl);
        });
      }

      this.container.appendChild(fragment);
    }

    if (this.counterEl) {
      const activeCount = this.todos.filter(t => !t.completed).length;
      const completedCount = this.todos.filter(t => t.completed).length;
      this.counterEl.textContent = `${activeCount} active, ${completedCount} completed (${this.todos.length} total)`;
    }

    if (this.filterContainer) {
      const filterButtons = this.filterContainer.querySelectorAll('[data-filter]');
      filterButtons.forEach(btn => {
        if (btn.getAttribute('data-filter') === this.filter) {
          btn.classList.add('active');
          btn.setAttribute('aria-current', 'true');
        } else {
          btn.classList.remove('active');
          btn.removeAttribute('aria-current');
        }
      });
    }
  }

  /**
   * Cleanup all event listeners
   */
  destroy() {
    this._cleanupFns.forEach(fn => fn());
    this._cleanupFns = [];
  }
}
