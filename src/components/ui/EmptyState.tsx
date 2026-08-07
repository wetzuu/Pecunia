import type { ReactNode } from 'react';

/** What the empty area is for, which decides the drawing. */
type EmptyArt = 'transactions' | 'chart' | 'budget';

interface EmptyStateProps {
  title: string;
  text?: string;
  action?: ReactNode;
  art?: EmptyArt;
}

/**
 * Drawn on the same 24 grid as the icon set and at the same optical
 * weight, so an empty area reads as part of the interface rather than
 * as an illustration dropped into it.
 */
const ART: Record<EmptyArt, JSX.Element> = {
  transactions: (
    <>
      <path d="M4.5 5.6a1.4 1.4 0 0 1 1.4-1.4h12.2v15.2H5.9a1.4 1.4 0 0 0-1.4 1.4z" />
      <path d="M4.5 20.8a1.4 1.4 0 0 0 1.4 1.4h12.2" />
      <path d="M8.2 8.6h6.6M8.2 12h4.4" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V4M4 20h16" />
      <path d="M8 20v-5.5M12 20v-9.5M16 20v-3.5M20 20v-11" />
    </>
  ),
  budget: (
    <>
      <path d="M4.5 8.5h15v11h-15z" />
      <path d="M4.5 8.5a7.5 7.5 0 0 1 15 0" />
      <path d="M4.5 12.5h15" />
      <path d="M12 11.4v2.2" />
    </>
  ),
};

const STROKE_PX = 1.4;
const SIZE = 44;

export function EmptyState({
  title,
  text,
  action,
  art = 'transactions',
}: EmptyStateProps) {
  return (
    <div className="empty">
      <svg
        className="empty__art"
        width={SIZE}
        height={SIZE}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={(STROKE_PX * 24) / SIZE}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        {ART[art]}
      </svg>
      <h3 className="empty__title">{title}</h3>
      {text && <p className="empty__text">{text}</p>}
      {action && <div className="empty__action">{action}</div>}
    </div>
  );
}
