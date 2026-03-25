import type { ReactNode } from 'react';
import { Panel } from './Panel';
import { StatusBadge } from './StatusBadge';

type SummaryCardTone = 'default' | 'info' | 'success' | 'warning';
type SummaryCardVariant = 'default' | 'compact';

type SummaryCardProps = {
  title: string;
  value: string;
  hint?: string;
  badge?: ReactNode;
  eyebrow?: string;
  tone?: SummaryCardTone;
  variant?: SummaryCardVariant;
  className?: string;
};

const toneClassMap: Record<SummaryCardTone, string> = {
  default: 'bg-slate-50',
  info: 'bg-brand-50/70',
  success: 'bg-emerald-50',
  warning: 'bg-amber-50',
};

const valueClassMap: Record<SummaryCardVariant, string> = {
  default: 'mt-4 text-3xl font-semibold tracking-tight text-slate-900',
  compact: 'mt-3 text-2xl font-semibold tracking-tight text-slate-900',
};

export function SummaryCard({
  title,
  value,
  hint,
  badge,
  eyebrow,
  tone = 'default',
  variant = 'default',
  className = '',
}: SummaryCardProps) {
  const classes = [toneClassMap[tone], variant === 'compact' ? 'p-4' : 'p-5', className].filter(Boolean).join(' ');

  return (
    <Panel variant="subtle" className={classes}>
      <div className="flex items-start justify-between gap-3">
        <div>
          {eyebrow ? <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">{eyebrow}</p> : null}
          <p className={`${eyebrow ? 'mt-2' : ''} text-sm font-medium text-slate-500`}>{title}</p>
        </div>
        {badge ? <StatusBadge tone="info">{badge}</StatusBadge> : null}
      </div>
      <p className={valueClassMap[variant]}>{value}</p>
      {hint ? <p className="mt-2 text-sm leading-6 text-slate-500">{hint}</p> : null}
    </Panel>
  );
}
