import { useStore } from '@/store/useStore';
import { formatCurrency } from '@/lib/format';
import type { CategoryTotal } from '@/lib/insights';

export function CategoryLegend({ data }: { data: CategoryTotal[] }) {
  const symbol = useStore((s) => s.settings.currencySymbol);
  return (
    <div className="legend">
      {data.map((c) => (
        <div className="legend__item" key={c.categoryId}>
          <span className="legend__swatch" style={{ background: c.color }} />
          <span className="legend__name">{c.name}</span>
          <span className="legend__val">{formatCurrency(c.total, symbol)}</span>
          <span className="legend__pct">{Math.round(c.share)}%</span>
        </div>
      ))}
    </div>
  );
}
