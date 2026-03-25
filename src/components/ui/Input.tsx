import type { InputHTMLAttributes } from 'react';

type InputProps = InputHTMLAttributes<HTMLInputElement>;

export function Input({ className = '', type = 'text', ...props }: InputProps) {
  const classes = ['app-input', className].filter(Boolean).join(' ');

  return <input type={type} className={classes} {...props} />;
}
