/**
 * interactiveComponentsModel.js
 * 
 * Implements pure state transition functions and accessible behavioral models for:
 * 1. Accordion Component (supports both single-expanded / exclusive mode and multi-expanded mode).
 * 2. ConfirmDialog Component (modal dialog with focus trapping state, backdrop click handling, and Escape key dismissal).
 * 3. Synthetic Event simulation helpers (`preventDefault`, `stopPropagation`, keyboard event handling).
 * 
 * Designed for robust Node unit testing (`node --test`) without requiring full DOM/JSDOM setups,
 * while maintaining exact React state patterns and accessibility best practices.
 */

/**
 * Accordion State Model
 * 
 * @param {Object} state - { expandedIds: Set<string> or Array<string>, multiple: boolean }
 * @param {Object} action - { type: 'TOGGLE_PANEL' | 'EXPAND_ALL' | 'COLLAPSE_ALL' | 'SET_MULTIPLE', payload: { id, multiple } }
 * @returns {Object} new state
 */
export function accordionReducer(state, action) {
  if (!state || typeof state !== 'object') {
    throw new TypeError('state must be an object');
  }
  if (!action || typeof action.type !== 'string') {
    throw new TypeError('action must be an object with a type string');
  }

  // Ensure expandedIds is a Set for internal purity or normalize to Array
  const expandedList = Array.isArray(state.expandedIds) 
    ? state.expandedIds 
    : Array.from(state.expandedIds || []);
  const multiple = Boolean(state.multiple);

  switch (action.type) {
    case 'TOGGLE_PANEL': {
      const { id } = action.payload || {};
      if (!id) return state;

      const isCurrentlyExpanded = expandedList.includes(id);

      if (multiple) {
        // In multiple mode, toggle the specific panel
        const newExpanded = isCurrentlyExpanded
          ? expandedList.filter(item => item !== id)
          : [...expandedList, id];
        return { ...state, expandedIds: newExpanded };
      } else {
        // In exclusive (single) mode, if already open close it, else open only this one
        const newExpanded = isCurrentlyExpanded ? [] : [id];
        return { ...state, expandedIds: newExpanded };
      }
    }

    case 'EXPAND_ALL': {
      const { allIds = [] } = action.payload || {};
      if (!multiple) {
        // Exclusive mode doesn't support expand all unless only 1 item exists
        return state;
      }
      return { ...state, expandedIds: [...allIds] };
    }

    case 'COLLAPSE_ALL': {
      return { ...state, expandedIds: [] };
    }

    case 'SET_MULTIPLE': {
      const { multiple: newMultiple } = action.payload || {};
      const nextMultiple = Boolean(newMultiple);
      let nextExpanded = expandedList;
      if (!nextMultiple && expandedList.length > 1) {
        // If switching to exclusive mode and multiple panels are open, keep only the first one
        nextExpanded = [expandedList[0]];
      }
      return { ...state, multiple: nextMultiple, expandedIds: nextExpanded };
    }

    default:
      return state;
  }
}

/**
 * ConfirmDialog State Model
 * 
 * Manages modal open/closed state, busy/loading status during async confirmation,
 * and keyboard event handling (Escape key closing).
 * 
 * @param {Object} state - { isOpen: boolean, isBusy: boolean, error: string|null }
 * @param {Object} action - { type: 'OPEN_DIALOG' | 'CLOSE_DIALOG' | 'START_BUSY' | 'SET_ERROR' | 'RESET_DIALOG' }
 * @returns {Object} new state
 */
export function confirmDialogReducer(state, action) {
  if (!state || typeof state !== 'object') {
    throw new TypeError('state must be an object');
  }
  if (!action || typeof action.type !== 'string') {
    throw new TypeError('action must be an object with a type string');
  }

  const isOpen = Boolean(state.isOpen);
  const isBusy = Boolean(state.isBusy);

  switch (action.type) {
    case 'OPEN_DIALOG': {
      return { isOpen: true, isBusy: false, error: null };
    }
    case 'CLOSE_DIALOG': {
      // Do not close if busy with async action unless forced
      if (isBusy && !action.payload?.force) {
        return state;
      }
      return { isOpen: false, isBusy: false, error: null };
    }
    case 'START_BUSY': {
      return { ...state, isBusy: true, error: null };
    }
    case 'SET_ERROR': {
      const { error = 'An error occurred' } = action.payload || {};
      return { ...state, isBusy: false, error };
    }
    case 'RESET_DIALOG': {
      return { isOpen: false, isBusy: false, error: null };
    }
    default:
      return state;
  }
}

/**
 * Synthetic Event Helper (Simulating React's SyntheticEvent behaviors)
 * 
 * Demonstrates clean handling of preventDefault, stopPropagation, and keyboard checks.
 * @param {Object} nativeEvent 
 * @returns {Object} synthetic event wrapper
 */
export function createSyntheticEvent(nativeEvent = {}) {
  let defaultPrevented = false;
  let propagationStopped = false;

  return {
    nativeEvent,
    get defaultPrevented() {
      return defaultPrevented;
    },
    get propagationStopped() {
      return propagationStopped;
    },
    preventDefault() {
      defaultPrevented = true;
      if (typeof nativeEvent.preventDefault === 'function') {
        nativeEvent.preventDefault();
      }
    },
    stopPropagation() {
      propagationStopped = true;
      if (typeof nativeEvent.stopPropagation === 'function') {
        nativeEvent.stopPropagation();
      }
    }
  };
}

/**
 * Keyboard Event Handler helper for Modals & Dialogs (Escape key & Tab trap)
 * 
 * @param {Object} event - event object with key or keyCode
 * @param {Object} handlers - { onEscape, onEnter, onTab }
 */
export function handleKeyboardNavigation(event, handlers = {}) {
  if (!event) return;
  const key = event.key || (event.keyCode === 27 ? 'Escape' : event.keyCode === 13 ? 'Enter' : null);

  if (key === 'Escape' && typeof handlers.onEscape === 'function') {
    handlers.onEscape(event);
  } else if (key === 'Enter' && typeof handlers.onEnter === 'function') {
    handlers.onEnter(event);
  } else if (key === 'Tab' && typeof handlers.onTab === 'function') {
    handlers.onTab(event);
  }
}

/**
 * Component Representation Builders (JSON VDOM nodes for unit testing React patterns)
 */

export function AccordionPanelComponent({ panel, isExpanded, onToggle }) {
  return {
    type: 'div',
    props: {
      className: `accordion-panel ${isExpanded ? 'expanded' : 'collapsed'}`,
      'data-testid': `panel-${panel.id}`
    },
    children: [
      {
        type: 'button',
        props: {
          className: 'accordion-header',
          'aria-expanded': isExpanded,
          onClick: (e) => {
            const synth = createSyntheticEvent(e);
            synth.stopPropagation();
            if (onToggle) onToggle(panel.id, synth);
          },
          onKeyDown: (e) => {
            handleKeyboardNavigation(e, {
              onEnter: () => onToggle && onToggle(panel.id, createSyntheticEvent(e))
            });
          }
        },
        children: [panel.title]
      },
      // Conditional rendering demonstration: ternary and short-circuit safety
      isExpanded ? {
        type: 'div',
        props: {
          className: 'accordion-content',
          'data-testid': `content-${panel.id}`
        },
        children: [panel.content]
      } : null
    ].filter(Boolean) // filters out null children safely to avoid rendering '0' or empty nodes
  };
}

export function AccordionComponent({ panels = [], expandedIds = [], multiple = false, onToggle }) {
  const safePanels = Array.isArray(panels) ? panels : [];
  const safeExpanded = Array.isArray(expandedIds) ? expandedIds : [];

  return {
    type: 'div',
    props: {
      className: `accordion-container ${multiple ? 'multiple' : 'exclusive'}`,
      'data-testid': 'accordion'
    },
    children: safePanels.map(panel => 
      AccordionPanelComponent({
        panel,
        isExpanded: safeExpanded.includes(panel.id),
        onToggle
      })
    )
  };
}

export function ConfirmDialogComponent({ isOpen, isBusy, error, title, message, onConfirm, onCancel }) {
  // Early return pattern demonstration: if not open, return null (renders nothing)
  if (!isOpen) {
    return null;
  }

  return {
    type: 'div',
    props: {
      className: 'dialog-backdrop',
      'data-testid': 'dialog-backdrop',
      onClick: (e) => {
        // Backdrop click to close (only if not busy)
        const synth = createSyntheticEvent(e);
        if (!isBusy && onCancel) {
          onCancel(synth);
        }
      },
      onKeyDown: (e) => {
        handleKeyboardNavigation(e, {
          onEscape: () => {
            const synth = createSyntheticEvent(e);
            if (!isBusy && onCancel) onCancel(synth);
          }
        });
      }
    },
    children: [
      {
        type: 'div',
        props: {
          className: 'dialog-modal',
          'data-testid': 'dialog-modal',
          onClick: (e) => {
            // Prevent backdrop click when clicking inside modal
            const synth = createSyntheticEvent(e);
            synth.stopPropagation();
          }
        },
        children: [
          {
            type: 'h3',
            props: { className: 'dialog-title' },
            children: [title || 'Confirm Action']
          },
          {
            type: 'p',
            props: { className: 'dialog-message' },
            children: [message || 'Are you sure you want to proceed?']
          },
          // Conditional error rendering using short-circuit && safely
          // (ensuring error string is truthy or handling null cleanly)
          error ? {
            type: 'div',
            props: { className: 'dialog-error', 'data-testid': 'dialog-error' },
            children: [error]
          } : null,
          {
            type: 'div',
            props: { className: 'dialog-actions' },
            children: [
              {
                type: 'button',
                props: {
                  className: 'btn-cancel',
                  disabled: isBusy,
                  'data-testid': 'btn-cancel',
                  onClick: (e) => {
                    const synth = createSyntheticEvent(e);
                    if (onCancel) onCancel(synth);
                  }
                },
                children: [isBusy ? 'Cancelling...' : 'Cancel']
              },
              {
                type: 'button',
                props: {
                  className: 'btn-confirm',
                  disabled: isBusy,
                  'data-testid': 'btn-confirm',
                  onClick: (e) => {
                    const synth = createSyntheticEvent(e);
                    if (onConfirm) onConfirm(synth);
                  }
                },
                children: [isBusy ? 'Processing...' : 'Confirm']
              }
            ]
          }
        ].filter(Boolean)
      }
    ]
  };
}
