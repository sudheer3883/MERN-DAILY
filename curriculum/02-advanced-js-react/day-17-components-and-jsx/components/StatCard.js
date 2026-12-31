/**
 * StatCard.js
 * StatCard component for dashboard metrics, counts, and performance indicators.
 */
import { Badge } from './Badge.js';

export function StatCard({ title, value, change, changeType = 'neutral', icon = '📊' }) {
  const changeVariantMap = {
    positive: 'success',
    negative: 'danger',
    neutral: 'neutral'
  };

  const badgeVariant = changeVariantMap[changeType] || 'neutral';
  const badgeLabel = change ? `${changeType === 'positive' ? '+' : ''}${change}` : null;

  return {
    type: 'div',
    props: {
      className: 'bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow',
      'data-testid': 'stat-card'
    },
    children: [
      {
        type: 'div',
        props: { className: 'flex items-center justify-between mb-3' },
        children: [
          {
            type: 'span',
            props: { className: 'text-sm font-medium text-slate-500' },
            children: [title]
          },
          {
            type: 'span',
            props: { className: 'text-xl p-2 bg-slate-50 rounded-lg' },
            children: [icon]
          }
        ]
      },
      {
        type: 'div',
        props: { className: 'flex items-baseline justify-between' },
        children: [
          {
            type: 'span',
            props: { className: 'text-2xl font-bold text-slate-900', 'data-testid': 'stat-value' },
            children: [String(value)]
          },
          badgeLabel ? Badge({ label: badgeLabel, variant: badgeVariant, size: 'sm' }) : null
        ].filter(Boolean)
      }
    ]
  };
}

export function renderStatCardHtml(props) {
  const tree = StatCard(props);
  const badgeObj = tree.children[1].children[1];
  const changeBadgeHtml = badgeObj ? 
    `<span class="${badgeObj.props.className}" data-testid="${badgeObj.props['data-testid']}" data-variant="${badgeObj.props['data-variant']}" data-size="${badgeObj.props['data-size']}">${badgeObj.children[0]}</span>` : '';

  return `<div class="${tree.props.className}" data-testid="stat-card">` +
    `<div class="flex items-center justify-between mb-3">` +
      `<span class="text-sm font-medium text-slate-500">${props.title}</span>` +
      `<span class="text-xl p-2 bg-slate-50 rounded-lg">${props.icon || '📊'}</span>` +
    `</div>` +
    `<div class="flex items-baseline justify-between">` +
      `<span class="text-2xl font-bold text-slate-900" data-testid="stat-value">${props.value}</span>` +
      changeBadgeHtml +
    `</div>` +
  `</div>`;
}
