import type { ButtonHTMLAttributes } from 'react';

type Variant = 'default' | 'danger' | 'success' | 'warning' | 'ghost';
type Size = 'sm' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  label?: string;
}

const variantClass: Record<Variant, string> = {
  default: 'btn-akai',
  danger: 'btn-akai btn-danger',
  success: 'btn-akai btn-success',
  warning: 'btn-akai btn-warning',
  ghost: 'btn-akai btn-ghost',
};

const sizeClass: Record<Size, string> = {
  sm: 'btn-sm',
  md: '',
};

export function Button({
  variant = 'default',
  size = 'md',
  label,
  children,
  className,
  ...rest
}: ButtonProps) {
  const cls = [variantClass[variant], sizeClass[size], className].filter(Boolean).join(' ');
  return (
    <button className={cls} aria-label={label} {...rest}>
      {children}
    </button>
  );
}
