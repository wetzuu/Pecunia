import { useStore } from '@/store/useStore';
import { formatCurrency } from '@/lib/format';
import type { CategoryTotal } from '@/lib/insights';

/** The key to a plate, ruled as a printed index. */
export function CategoryLegend({ data }: { data: CategoryTotal[] }) {
  const symbol = useStore((s) => s.settings.currencySymbol);
  return (
    <div className="key">
      {data.map((c) => (
        <div className="key__item" key={c.categoryId}>
          <span className="key__swatch" style={{ background: c.color }} />
          <span className="key__name">{c.name}</span>
          <span className="key__val">{formatCurrency(c.total, symbol)}</span>
          <span className="key__pct">{Math.round(c.share)}%</span>
        </div>
      ))}
    </div>
  );
}
