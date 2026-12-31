/**
 * RoadmapCard.js
 * RoadmapCard component showcasing project milestones, tasks, and list-key integrity.
 */
import { Badge } from './Badge.js';

export function RoadmapCard({ id, title, description, status = 'planned', tags = [], dueDate }) {
  const statusVariantMap = {
    completed: 'success',
    'in-progress': 'primary',
    planned: 'warning',
    backlog: 'neutral'
  };

  const statusVariant = statusVariantMap[status] || 'neutral';

  return {
    type: 'article',
    props: {
      key: String(id), // Stable unique key for list rendering
      id: `roadmap-${id}`,
      className: 'bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:border-slate-300 transition-all',
      'data-testid': 'roadmap-card',
      'data-id': String(id)
    },
    children: [
      {
        type: 'div',
        props: { className: 'flex items-start justify-between gap-4 mb-2' },
        children: [
          {
            type: 'h3',
            props: { className: 'text-base font-semibold text-slate-900' },
            children: [title]
          },
          Badge({ label: status, variant: statusVariant, size: 'sm', className: 'capitalize' })
        ]
      },
      description ? {
        type: 'p',
        props: { className: 'text-sm text-slate-600 mb-4' },
        children: [description]
      } : null,
      {
        type: 'div',
        props: { className: 'flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100' },
        children: [
          {
            type: 'div',
            props: { className: 'flex flex-wrap gap-1.5', 'data-testid': 'roadmap-tags' },
            children: tags.map((tag, idx) => {
              // Ensure stable key for tags as well if tags are objects or strings
              const tagKey = typeof tag === 'object' && tag.id ? tag.id : `${id}-tag-${idx}`;
              const tagLabel = typeof tag === 'object' && tag.label ? tag.label : tag;
              const badgeTree = Badge({ label: tagLabel, variant: 'neutral', size: 'sm' });
              return {
                ...badgeTree,
                props: { ...badgeTree.props, key: String(tagKey) }
              };
            })
          },
          dueDate ? {
            type: 'span',
            props: { className: 'text-xs font-medium text-slate-500', 'data-testid': 'roadmap-due-date' },
            children: [`Due: ${dueDate}`]
          } : null
        ].filter(Boolean)
      }
    ].filter(Boolean)
  };
}

export function RoadmapList({ items = [] }) {
  // Validate stable unique keys for list rendering
  const keySet = new Set();
  for (const item of items) {
    if (!item.id && item.id !== 0) {
      throw new Error(`RoadmapList item missing required unique 'id' prop for key stability.`);
    }
    const keyStr = String(item.id);
    if (keySet.has(keyStr)) {
      throw new Error(`RoadmapList encountered duplicate key '${keyStr}'. Stable unique keys are required.`);
    }
    keySet.add(keyStr);
  }

  return {
    type: 'div',
    props: {
      className: 'space-y-4',
      'data-testid': 'roadmap-list'
    },
    children: items.map(item => RoadmapCard(item))
  };
}
