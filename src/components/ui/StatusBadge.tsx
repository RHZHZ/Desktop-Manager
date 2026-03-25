import type { HTMLAttributes, ReactNode } from 'react';

type StatusBadgeTone = 'neutral' | 'success' | 'danger' | 'warning' | 'info';

type StatusBadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: StatusBadgeTone;
  children: ReactNode;
};

const toneClassMap: Record<StatusBadgeTone, string> = {
  neutral: 'bg-slate-100 text-slate-600',
  success: 'bg-emerald-100 text-emerald-700',
  danger: 'bg-rose-100 text-rose-700',
  warning: 'bg-amber-100 text-amber-700',
  info: 'bg-white text-slate-500',
};

export function StatusBadge({ tone = 'neutral', className = '', children, ...props }: StatusBadgeProps) {
  const classes = [
    'rounded-full px-3 py-1 text-xs font-medium',
    toneClassMap[tone],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes} {...props}>
      {children}
    </span>
  );
}
