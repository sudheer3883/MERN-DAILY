/**
 * solution.test.js
 * Comprehensive unit tests for Day 19: Events and Conditional Rendering.
 * Tests accordion state transitions (exclusive vs multiple), confirm dialog state machine,
 * synthetic event handling, keyboard navigation (Escape key), and JSX component VDOM representations.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  accordionReducer,
  confirmDialogReducer,
  createSyntheticEvent,
  handleKeyboardNavigation,
  AccordionComponent,
  ConfirmDialogComponent
} from './interactiveComponentsModel.js';

test('Day 19: Accordion Reducer - Exclusive Mode (Single Panel)', () => {
  const initialState = { expandedIds: [], multiple: false };

  // Expand panel-1
  const state1 = accordionReducer(initialState, {
    type: 'TOGGLE_PANEL',
    payload: { id: 'panel-1' }
  });
  assert.deepEqual(state1.expandedIds, ['panel-1'], 'Panel 1 should be expanded');

  // Toggle panel-2 in exclusive mode should close panel-1 and open panel-2
  const state2 = accordionReducer(state1, {
    type: 'TOGGLE_PANEL',
    payload: { id: 'panel-2' }
  });
  assert.deepEqual(state2.expandedIds, ['panel-2'], 'Only panel-2 should be expanded in exclusive mode');

  // Toggle panel-2 again should close it
  const state3 = accordionReducer(state2, {
    type: 'TOGGLE_PANEL',
    payload: { id: 'panel-2' }
  });
  assert.deepEqual(state3.expandedIds, [], 'All panels should be collapsed');
});

test('Day 19: Accordion Reducer - Multiple Mode (Multi-Panel)', () => {
  const initialState = { expandedIds: ['panel-1'], multiple: true };

  // Toggle panel-2 while panel-1 is open in multiple mode
  const state1 = accordionReducer(initialState, {
    type: 'TOGGLE_PANEL',
    payload: { id: 'panel-2' }
  });
  assert.deepEqual(state1.expandedIds.sort(), ['panel-1', 'panel-2'], 'Both panel-1 and panel-2 should be expanded');

  // Expand all
  const state2 = accordionReducer(state1, {
    type: 'EXPAND_ALL',
    payload: { allIds: ['panel-1', 'panel-2', 'panel-3'] }
  });
  assert.deepEqual(state2.expandedIds.sort(), ['panel-1', 'panel-2', 'panel-3'], 'All panels should be expanded');

  // Collapse all
  const state3 = accordionReducer(state2, { type: 'COLLAPSE_ALL' });
  assert.deepEqual(state3.expandedIds, [], 'All panels should be collapsed');
});

test('Day 19: Accordion Reducer - Mode Switch (Multiple to Exclusive)', () => {
  const initialState = { expandedIds: ['panel-1', 'panel-2'], multiple: true };

  // Switch to exclusive mode should trim to first expanded panel
  const state1 = accordionReducer(initialState, {
    type: 'SET_MULTIPLE',
    payload: { multiple: false }
  });
  assert.equal(state1.multiple, false);
  assert.deepEqual(state1.expandedIds, ['panel-1'], 'Exclusive mode should keep only the first expanded panel');
});

test('Day 19: ConfirmDialog Reducer - State Machine Transitions', () => {
  const initialState = { isOpen: false, isBusy: false, error: null };

  // Open dialog
  const state1 = confirmDialogReducer(initialState, { type: 'OPEN_DIALOG' });
  assert.equal(state1.isOpen, true);
  assert.equal(state1.isBusy, false);
  assert.equal(state1.error, null);

  // Start busy (async confirmation in progress)
  const state2 = confirmDialogReducer(state1, { type: 'START_BUSY' });
  assert.equal(state2.isBusy, true);

  // Attempt to close while busy should be prevented unless forced
  const state3 = confirmDialogReducer(state2, { type: 'CLOSE_DIALOG' });
  assert.equal(state3.isOpen, true, 'Dialog should remain open while busy');

  // Set error
  const state4 = confirmDialogReducer(state3, {
    type: 'SET_ERROR',
    payload: { error: 'Network failure' }
  });
  assert.equal(state4.isBusy, false);
  assert.equal(state4.error, 'Network failure');

  // Close dialog successfully now that not busy
  const state5 = confirmDialogReducer(state4, { type: 'CLOSE_DIALOG' });
  assert.equal(state5.isOpen, false);
});

test('Day 19: SyntheticEvent and Keyboard Navigation Helpers', () => {
  let defaultPrevented = false;
  let propagationStopped = false;

  const nativeEvent = {
    preventDefault: () => { defaultPrevented = true; },
    stopPropagation: () => { propagationStopped = true; }
  };

  const synth = createSyntheticEvent(nativeEvent);
  assert.equal(synth.defaultPrevented, false);
  assert.equal(synth.propagationStopped, false);

  synth.preventDefault();
  assert.equal(synth.defaultPrevented, true);
  assert.equal(defaultPrevented, true);

  synth.stopPropagation();
  assert.equal(synth.propagationStopped, true);
  assert.equal(propagationStopped, true);

  // Keyboard navigation test
  let escapeTriggered = false;
  handleKeyboardNavigation({ key: 'Escape' }, {
    onEscape: () => { escapeTriggered = true; }
  });
  assert.equal(escapeTriggered, true, 'Escape key should trigger onEscape handler');
});

test('Day 19: Component VDOM Generation & Conditional Rendering', () => {
  const panels = [
    { id: 'p1', title: 'Panel One', content: 'Content One' },
    { id: 'p2', title: 'Panel Two', content: 'Content Two' }
  ];

  // Render Accordion with p1 expanded
  const accordionNode = AccordionComponent({
    panels,
    expandedIds: ['p1'],
    multiple: false
  });

  assert.equal(accordionNode.type, 'div');
  assert.equal(accordionNode.children.length, 2);

  // First panel should have content (expanded)
  const firstPanel = accordionNode.children[0];
  assert.equal(firstPanel.children.length, 2, 'Expanded panel should have header and content');
  assert.equal(firstPanel.children[1].props['data-testid'], 'content-p1');

  // Second panel should only have header (collapsed, content conditionally omitted)
  const secondPanel = accordionNode.children[1];
  assert.equal(secondPanel.children.length, 1, 'Collapsed panel should only have header');

  // Test ConfirmDialog closed -> returns null (early return)
  const closedDialog = ConfirmDialogComponent({ isOpen: false });
  assert.equal(closedDialog, null, 'Closed dialog must return null (early return)');

  // Test ConfirmDialog open with error -> renders error message via short-circuit &&
  const openDialog = ConfirmDialogComponent({
    isOpen: true,
    isBusy: false,
    error: 'Invalid password',
    title: 'Delete Account',
    message: 'Are you sure?'
  });

  assert.equal(openDialog.type, 'div');
  const modalBox = openDialog.children[0];
  // modalBox children: [h3, p, errorDiv, actionsDiv]
  const errorNode = modalBox.children.find(c => c && c.props && c.props['data-testid'] === 'dialog-error');
  assert.notEqual(errorNode, undefined, 'Error node should be rendered when error is truthy');
  assert.equal(errorNode.children[0], 'Invalid password');
});
