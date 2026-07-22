import type { TooltipProps } from 'recharts';
import { formatCurrency } from '@/lib/format';

interface Props extends TooltipProps<number, string> {
  symbol: string;
}

/** Shared aged-parchment tooltip for all charts. */
export function ChartTooltip({ active, payload, label, symbol }: Props) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="chart-tooltip">
      {label != null && <div className="chart-tooltip__label">{label}</div>}
      {payload.map((entry, i) => (
        <div className="chart-tooltip__row" key={i}>
          <span
            className="chart-tooltip__swatch"
            style={{ background: (entry.color as string) ?? 'var(--gold)' }}
          />
          <span style={{ color: 'var(--ink-faint)' }}>{entry.name}</span>
          <span style={{ marginLeft: 'auto', color: 'var(--ink)', fontWeight: 600 }}>
            {formatCurrency(Number(entry.value), symbol)}
          </span>
        </div>
      ))}
    </div>
  );
}
