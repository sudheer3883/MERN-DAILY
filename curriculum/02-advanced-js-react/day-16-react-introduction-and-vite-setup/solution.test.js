/**
 * solution.test.js
 * Comprehensive unit tests for Day 16: React Introduction and Vite Setup.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  formatGreeting,
  calculateViteMetrics,
  sanitizeComponentName,
  Header,
  renderHeaderElement,
  App,
  createAppState,
  handleIncrement,
  handleUpdateName
} from './index.js';

test('formatGreeting creates correct greeting string', () => {
  assert.equal(formatGreeting('Alice'), 'Hello, Alice! Welcome to React & Vite.');
  assert.equal(formatGreeting(''), 'Hello, Developer! Welcome to React & Vite.');
  assert.equal(formatGreeting('   '), 'Hello, Developer! Welcome to React & Vite.');
});

test('calculateViteMetrics computes performance score and status correctly', () => {
  const metrics = calculateViteMetrics({ modulesCount: 10, hmrLatencyMs: 20, bundleSizeKb: 50 });
  assert.equal(metrics.modulesCount, 10);
  assert.equal(metrics.hmrLatencyMs, 20);
  assert.equal(metrics.bundleSizeKb, 50);
  assert.equal(metrics.status, 'Lightning Fast HMR');
  assert.equal(typeof metrics.performanceScore, 'number');

  const slowMetrics = calculateViteMetrics({ hmrLatencyMs: 45, bundleSizeKb: 100 });
  assert.equal(slowMetrics.status, 'Needs Optimization');
});

test('sanitizeComponentName cleans input strings into valid component names', () => {
  assert.equal(sanitizeComponentName('user profile'), 'Userprofile');
  assert.equal(sanitizeComponentName('dashboard-widget!'), 'Dashboardwidget');
  assert.equal(sanitizeComponentName(''), 'DefaultComponent');
  assert.equal(sanitizeComponentName(null), 'DefaultComponent');
});

test('Header component renders HTML string and virtual element structure', () => {
  const html = Header({ title: 'Test Title', version: '18.3.0', viteVersion: '5.4.0' });
  assert.ok(html.includes('Test Title'));
  assert.ok(html.includes('⚡ Vite v5.4.0'));
  assert.ok(html.includes('⚛️ React v18.3.0'));

  const virtual = renderHeaderElement({ title: 'Virtual Title' });
  assert.equal(virtual.type, 'header');
  assert.equal(virtual.props.title, 'Virtual Title');
  assert.equal(virtual.children.length, 4);
});

test('App state management and unidirectional data flow work as expected', () => {
  let state = createAppState('alex');
  assert.equal(state.userName, 'Alex');
  assert.equal(state.counter, 0);

  state = handleIncrement(state);
  assert.equal(state.counter, 1);

  state = handleUpdateName(state, 'samuel dev');
  assert.equal(state.userName, 'Samueldev');

  const appOutput = App(state);
  assert.ok(appOutput.greeting.includes('Samueldev'));
  assert.equal(appOutput.counter, 1);
  assert.ok(appOutput.renderString.includes('Samueldev\'s React Workspace'));
  assert.ok(appOutput.renderString.includes('Clicks: 1'));
});
