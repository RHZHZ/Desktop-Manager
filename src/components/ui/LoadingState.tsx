import type { ReactNode } from 'react';
import { Panel } from './Panel';
import { StatusBadge } from './StatusBadge';

type LoadingStateProps = {
  title: string;
  description: string;
  badge?: ReactNode;
  className?: string;
};

export function LoadingState({ title, description, badge, className = '' }: LoadingStateProps) {
  const classes = ['px-5 py-6', className].filter(Boolean).join(' ');

  return (
    <Panel variant="subtle" className={classes}>
      <div className="flex items-start gap-4">
        <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/80">
          <span className="h-4 w-4 rounded-full border-2 border-slate-300 border-t-brand-500 animate-spin" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-base font-semibold text-slate-900">{title}</p>
            {badge ? <StatusBadge tone="info">{badge}</StatusBadge> : null}
          </div>
          <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
        </div>
      </div>
    </Panel>
  );
}
