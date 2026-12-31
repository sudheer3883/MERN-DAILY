/**
 * solution.test.js
 * Comprehensive test suite for Day 17: Components and JSX.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  Badge,
  renderBadgeHtml,
  StatCard,
  renderStatCardHtml,
  RoadmapCard,
  RoadmapList,
  EmptyState,
  FragmentWrapper,
  validateComponentProps,
  validateListKeys,
  compileJsxMock
} from './index.js';

test('Badge component renders correct properties and html string', () => {
  const badge = Badge({ label: 'Active', variant: 'success', size: 'md' });
  assert.equal(badge.type, 'span');
  assert.ok(badge.props.className.includes('bg-emerald-100'));
  assert.equal(badge.children[0], 'Active');

  const html = renderBadgeHtml({ label: 'Pending', variant: 'warning' });
  assert.ok(html.includes('Pending'));
  assert.ok(html.includes('bg-amber-100'));
});

test('StatCard component structures metrics and change badges correctly', () => {
  const card = StatCard({
    title: 'Total Users',
    value: '1,420',
    change: '12%',
    changeType: 'positive',
    icon: '👥'
  });

  assert.equal(card.type, 'div');
  assert.equal(card.children.length, 2);
  
  const html = renderStatCardHtml({
    title: 'Revenue',
    value: '$45,200',
    change: '8.4%',
    changeType: 'positive',
    icon: '💰'
  });
  assert.ok(html.includes('Revenue'));
  assert.ok(html.includes('$45,200'));
  // The badge label for positive change should include the '+' prefix
  assert.ok(html.includes('+8.4%'));
});

test('RoadmapCard and RoadmapList enforce stable unique keys', () => {
  const items = [
    { id: 'rm-1', title: 'Design System', status: 'completed', tags: ['ui', 'core'], dueDate: 'Oct 2024' },
    { id: 'rm-2', title: 'State Management', status: 'in-progress', tags: ['react', 'hooks'], dueDate: 'Nov 2024' }
  ];

  const list = RoadmapList({ items });
  assert.equal(list.type, 'div');
  assert.equal(list.children.length, 2);
  assert.equal(list.children[0].props.key, 'rm-1');
  assert.equal(list.children[1].props.key, 'rm-2');

  // Test key validation helper
  const keyCheck = validateListKeys(items);
  assert.equal(keyCheck.hasUniqueKeys, true);

  // Test duplicate key detection
  const duplicateItems = [
    { id: 'rm-1', title: 'A' },
    { id: 'rm-1', title: 'B' }
  ];
  const duplicateCheck = validateListKeys(duplicateItems);
  assert.equal(duplicateCheck.hasUniqueKeys, false);
  assert.equal(duplicateCheck.duplicateKeys.length, 1);

  assert.throws(() => {
    RoadmapList({ items: duplicateItems });
  }, /duplicate key/i);
});

test('EmptyState component supports children composition and custom actions', () => {
  const empty = EmptyState({
    icon: '📂',
    title: 'No Projects Found',
    description: 'Get started by creating your first project repository.',
    children: { type: 'button', props: {}, children: ['Create Project'] }
  });

  assert.equal(empty.type, 'div');
  assert.equal(empty.children.length, 4); // icon, title, description, children wrapper
  assert.equal(empty.children[3].type, 'div');

  const fragment = FragmentWrapper({ items: ['A', 'B', 'C'] });
  assert.equal(fragment.type, 'react-fragment');
  assert.equal(fragment.children.length, 3);
  assert.equal(fragment.children[0].key, 'frag-0');
});

test('validateComponentProps validates types and enums correctly', () => {
  const spec = {
    title: { type: 'string', required: true },
    count: { type: 'number', required: false },
    status: { type: 'string', enum: ['active', 'inactive'] }
  };

  const validResult = validateComponentProps('TestComp', { title: 'Hello', count: 5, status: 'active' }, spec);
  assert.equal(validResult.isValid, true);

  const invalidResult = validateComponentProps('TestComp', { count: 'not-a-number', status: 'unknown' }, spec);
  assert.equal(invalidResult.isValid, false);
  assert.ok(invalidResult.errors.length >= 3); // missing required title, count type mismatch, invalid status enum
});

test('compileJsxMock creates valid React element representation', () => {
  const mockEl = compileJsxMock('button', { className: 'btn', onClick: () => {} }, 'Click me');
  assert.equal(mockEl.type, 'button');
  assert.equal(mockEl.props.className, 'btn');
  assert.equal(mockEl.children[0], 'Click me');
  assert.equal(mockEl.$$typeof, Symbol.for('react.element'));
});
