/**
 * index.js
 * Main entry point for Day 17: Components and JSX.
 * Exports component kit items, validators, and JSX compilation/composition helpers.
 */

export { Badge, renderBadgeHtml } from './components/Badge.js';
export { StatCard, renderStatCardHtml } from './components/StatCard.js';
export { RoadmapCard, RoadmapList } from './components/RoadmapCard.js';
export { EmptyState, FragmentWrapper } from './components/EmptyState.js';
export { validateComponentProps, validateListKeys } from './utils/validators.js';

export function compileJsxMock(elementTag, props = {}, children = []) {
  return {
    type: elementTag,
    props: { ...props },
    children: Array.isArray(children) ? children : [children],
    $$typeof: Symbol.for('react.element')
  };
}

export function renderDashboardKit({ stats = [], roadmapItems = [], isEmpty = false }) {
  if (isEmpty) {
    return {
      type: 'div',
      props: { className: 'dashboard-container', 'data-testid': 'dashboard-root' },
      children: [
        {
          type: 'div',
          props: { className: 'empty-wrapper' },
          children: ['No dashboard data available.']
        }
      ]
    };
  }

  return {
    type: 'div',
    props: { className: 'dashboard-container space-y-6', 'data-testid': 'dashboard-root' },
    children: [
      {
        type: 'div',
        props: { className: 'grid grid-cols-1 md:grid-cols-3 gap-4', 'data-testid': 'stats-grid' },
        children: stats.map((stat, idx) => ({
          ...compileJsxMock('div', { key: `stat-${stat.id || idx}` }, [stat.title, stat.value])
        }))
      }
    ]
  };
}
