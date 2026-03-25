import type { ReactNode } from 'react';
import { Panel } from './Panel';
import { StatusBadge } from './StatusBadge';

type EmptyStateProps = {
  title: string;
  description: string;
  badge?: ReactNode;
  action?: ReactNode;
  className?: string;
};

export function EmptyState({ title, description, badge, action, className = '' }: EmptyStateProps) {
  const classes = ['border-dashed px-5 py-8 text-center', className].filter(Boolean).join(' ');

  return (
    <Panel variant="subtle" className={classes}>
      <div className="flex flex-col items-center gap-3">
        {badge ? <StatusBadge tone="info">{badge}</StatusBadge> : null}
        <div>
          <p className="text-base font-semibold text-slate-900">{title}</p>
          <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
        </div>
        {action ? <div className="pt-1">{action}</div> : null}
      </div>
    </Panel>
  );
}
