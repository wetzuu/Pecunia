import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '@/lib/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'leather' | 'stone';
  pad?: boolean;
  interactive?: boolean;
  corners?: boolean;
  children: ReactNode;
}

export function Card({
  variant = 'leather',
  pad = true,
  interactive,
  corners,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={cx(
        'card',
        variant === 'stone' && 'card--stone',
        pad && 'card--pad',
        interactive && 'card--interactive',
        className,
      )}
      {...rest}
    >
      {corners && (
        <>
          <span className="card__corner card__corner--tl" />
          <span className="card__corner card__corner--tr" />
          <span className="card__corner card__corner--bl" />
          <span className="card__corner card__corner--br" />
        </>
      )}
      {children}
    </div>
  );
}
