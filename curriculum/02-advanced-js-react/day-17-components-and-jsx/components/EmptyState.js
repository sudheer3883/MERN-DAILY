/**
 * EmptyState.js
 * EmptyState component with children composition and React.Fragment emulation.
 */
export function EmptyState({ icon = '📭', title, description, children, action }) {
  return {
    type: 'div', // React.Fragment / wrapper container
    props: {
      className: 'text-center py-12 px-4 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50',
      'data-testid': 'empty-state'
    },
    children: [
      {
        type: 'div',
        props: { className: 'text-4xl mb-3' },
        children: [icon]
      },
      {
        type: 'h3',
        props: { className: 'text-lg font-semibold text-slate-900 mb-1' },
        children: [title]
      },
      description ? {
        type: 'p',
        props: { className: 'text-sm text-slate-500 max-w-sm mx-auto mb-6' },
        children: [description]
      } : null,
      children ? {
        type: 'div',
        props: { className: 'flex justify-center gap-3', 'data-testid': 'empty-state-children' },
        children: Array.isArray(children) ? children : [children]
      } : null,
      action ? {
        type: 'div',
        props: { className: 'mt-4', 'data-testid': 'empty-state-action' },
        children: [action]
      } : null
    ].filter(Boolean)
  };
}

/**
 * FragmentWrapper helper demonstrating React.Fragment semantics.
 */
export function FragmentWrapper({ items = [] }) {
  return {
    type: 'react-fragment',
    props: {},
    children: items.map((item, idx) => ({
      key: item.id || `frag-${idx}`,
      type: 'span',
      props: { className: 'fragment-item' },
      children: [item.text || item]
    }))
  };
}
