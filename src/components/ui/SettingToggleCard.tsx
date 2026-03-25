import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Panel } from './Panel';

type SettingToggleCardProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  title: string;
  description: string;
  checked: boolean;
  children?: ReactNode;
};

export function SettingToggleCard({ title, description, checked, className = '', children, type = 'button', ...props }: SettingToggleCardProps) {
  const buttonClasses = [
    'relative inline-flex h-7 w-12 items-center rounded-full transition',
    checked ? 'bg-brand-500' : 'bg-slate-300',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Panel variant="subtle" className="p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-800">{title}</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
          {children ? <div className="mt-3">{children}</div> : null}
        </div>
        <button type={type} aria-pressed={checked} className={buttonClasses} {...props}>
          <span
            className={`inline-block h-5 w-5 rounded-full bg-white transition ${checked ? 'translate-x-6' : 'translate-x-1'}`}
          />
        </button>
      </div>
    </Panel>
  );
}
