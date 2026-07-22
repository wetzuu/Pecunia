import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  text?: string;
  action?: ReactNode;
  art?: 'ledger' | 'coins' | 'chart' | 'chest';
}

const ART: Record<string, JSX.Element> = {
  ledger: (
    <path d="M14 8h26a6 6 0 0 1 6 6v30H22a8 8 0 0 1-8-8zM14 42a8 8 0 0 1 8-8h24M22 16h14M22 22h10" />
  ),
  coins: (
    <>
      <ellipse cx="22" cy="20" rx="12" ry="6" />
      <path d="M10 20v10c0 3.3 5.4 6 12 6s12-2.7 12-6V20" />
      <ellipse cx="38" cy="34" rx="12" ry="6" />
      <path d="M26 34v8c0 3.3 5.4 6 12 6s12-2.7 12-6v-8" />
    </>
  ),
  chart: <path d="M10 46V14M10 46h40M18 46V30M28 46V20M38 46V34M48 46V24" />,
  chest: (
    <>
      <path d="M10 26h40v22H10z" />
      <path d="M10 26a20 20 0 0 1 40 0" />
      <path d="M10 32h40M30 30v6" />
    </>
  ),
};

export function EmptyState({ title, text, action, art = 'ledger' }: EmptyStateProps) {
  return (
    <div className="empty">
      <svg
        className="empty__art"
        width={72}
        height={72}
        viewBox="0 0 60 60"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {ART[art]}
      </svg>
      <h3 className="empty__title">{title}</h3>
      {text && <p className="empty__text">{text}</p>}
      {action && <div style={{ marginTop: 6 }}>{action}</div>}
    </div>
  );
}
