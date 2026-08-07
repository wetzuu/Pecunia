import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '@/lib/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * `plain` writes straight onto the sheet — the default, and what
   * most things should be. `slip` is a smaller, warmer stock tipped
   * onto the page: an index card, a receipt, a pasted note.
   */
  variant?: 'plain' | 'slip';
  pad?: boolean;
  interactive?: boolean;
  corners?: boolean;
  children: ReactNode;
}

export function Card({
  variant = 'plain',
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
        variant === 'slip' && 'card--slip',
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
