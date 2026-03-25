import type { ButtonHTMLAttributes } from 'react';
import { Panel } from './Panel';

type ToastTone = 'success' | 'warning' | 'info';

type ToastProps = {
  title: string;
  description: string;
  tone?: ToastTone;
  actionLabel?: string;
  onAction?: ButtonHTMLAttributes<HTMLButtonElement>['onClick'];
  onClose?: ButtonHTMLAttributes<HTMLButtonElement>['onClick'];
  className?: string;
};

const toneClassMap: Record<ToastTone, string> = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
  info: 'border-sky-200 bg-sky-50 text-sky-900',
};

export function Toast({
  title,
  description,
  tone = 'info',
  actionLabel,
  onAction,
  onClose,
  className = '',
}: ToastProps) {
  const classes = [toneClassMap[tone], 'px-4 py-3 shadow-soft backdrop-blur', className].filter(Boolean).join(' ');

  return (
    <Panel variant="subtle" className={classes} role="status" aria-live="polite">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold">{title}</p>
          <p className="mt-1 text-xs leading-5 opacity-80">{description}</p>
          {actionLabel && onAction ? (
            <button
              type="button"
              onClick={onAction}
              className="mt-3 rounded-full border border-current/15 px-3 py-1.5 text-xs font-medium opacity-90 transition hover:bg-black/5"
            >
              {actionLabel}
            </button>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full px-2 py-1 text-xs opacity-70 transition hover:bg-black/5 hover:opacity-100"
        >
          关闭
        </button>
      </div>
    </Panel>
  );
}
