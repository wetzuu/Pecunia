import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from '@/lib/utils';

type Variant = 'default' | 'primary' | 'danger' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: 'md' | 'sm';
  block?: boolean;
  iconOnly?: boolean;
  children?: ReactNode;
}

export function Button({
  variant = 'default',
  size = 'md',
  block,
  iconOnly,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={cx(
        'btn',
        variant === 'primary' && 'btn--primary',
        variant === 'danger' && 'btn--danger',
        variant === 'ghost' && 'btn--ghost',
        size === 'sm' && 'btn--sm',
        block && 'btn--block',
        iconOnly && 'btn--icon',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
