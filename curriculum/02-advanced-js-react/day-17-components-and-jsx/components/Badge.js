/**
 * Badge.jsx / Badge.js
 * Badge component for tags, status indicators, and categories.
 */
export function Badge({ label, variant = 'neutral', size = 'md', className = '' }) {
  const variantClasses = {
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    primary: 'bg-blue-100 text-blue-700 border-blue-200',
    success: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-100 text-amber-700 border-amber-200',
    danger: 'bg-rose-100 text-rose-700 border-rose-200',
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5',
  };

  const currentVariant = variantClasses[variant] || variantClasses.neutral;
  const currentSize = sizeClasses[size] || sizeClasses.md;

  return {
    type: 'span',
    props: {
      className: `inline-flex items-center font-medium rounded-full border ${currentVariant} ${currentSize} ${className}`.trim(),
      'data-testid': 'ui-badge',
      'data-variant': variant,
      'data-size': size
    },
    children: [label]
  };
}

export function renderBadgeHtml({ label, variant = 'neutral', size = 'md', className = '' }) {
  const v = Badge({ label, variant, size, className });
  return `<span class="${v.props.className}" data-testid="${v.props['data-testid']}" data-variant="${v.props['data-variant']}" data-size="${v.props['data-size']}">${label}</span>`;
}
