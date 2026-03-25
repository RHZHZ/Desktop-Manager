import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  children: ReactNode;
  loading?: boolean;
};

const variantClassMap: Record<ButtonVariant, string> = {
  primary: 'app-button-primary',
  secondary: 'app-button-secondary',
};

export function Button({
  variant = 'secondary',
  className = '',
  children,
  type = 'button',
  loading = false,
  disabled,
  ...props
}: ButtonProps) {
  const classes = [variantClassMap[variant], 'inline-flex items-center justify-center gap-2', className].filter(Boolean).join(' ');

  return (
    <button type={type} className={classes} disabled={disabled || loading} {...props}>
      {loading ? <span className="h-4 w-4 rounded-full border-2 border-current/30 border-t-current animate-spin" aria-hidden="true" /> : null}
      <span>{children}</span>
    </button>
  );
}
