import type { ButtonHTMLAttributes, ReactNode } from 'react';

type FilterChipProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  active?: boolean;
  children: ReactNode;
};

export function FilterChip({ active = false, className = '', children, type = 'button', ...props }: FilterChipProps) {
  const classes = [
    active ? 'app-button-primary' : 'app-button-secondary',
    'rounded-full px-4 py-2 text-sm',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
