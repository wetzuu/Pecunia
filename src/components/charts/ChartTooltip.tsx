import type { TooltipProps } from 'recharts';
import { formatCurrency } from '@/lib/format';

interface Props extends TooltipProps<number, string> {
  symbol: string;
}

/** A slip of note paper held against the figure being read. */
export function ChartTooltip({ active, payload, label, symbol }: Props) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="chart-tooltip">
      {label != null && <div className="chart-tooltip__label">{label}</div>}
      {payload.map((entry, i) => (
        <div className="chart-tooltip__row" key={i}>
          <span className="chart-tooltip__key">
            <span
              className="chart-tooltip__swatch"
              style={{ background: (entry.color as string) ?? 'var(--sepia)' }}
            />
            {entry.name}
          </span>
          <span className="chart-tooltip__val">
            {formatCurrency(Number(entry.value), symbol)}
          </span>
        </div>
      ))}
    </div>
  );
}
