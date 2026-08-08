import { Icon, ICON } from '@/components/ui/Icon';
import { cx } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string;
  tone?: 'default' | 'gold' | 'emerald' | 'crimson';
  trend?: { pct: number; label?: string } | null;
  /** When true, a downward trend is the favourable one (e.g. spending). */
  invertTrend?: boolean;
  footNote?: string;
}

/**
 * One figure in a ruled band of them. Deliberately not a tile: a
 * statistic belongs in a column of a printed form, ruled off from
 * its neighbours, not floating in a card of its own.
 */
export function StatCard({
  label,
  value,
  tone = 'default',
  trend,
  invertTrend,
  footNote,
}: StatCardProps) {
  const dir = trend
    ? trend.pct > 0.5
      ? 'up'
      : trend.pct < -0.5
        ? 'down'
        : 'flat'
    : 'flat';
  /* Rising spend reads burgundy; rising savings reads forest. */
  const good = invertTrend ? dir === 'down' : dir === 'up';
  const trendClass =
    dir === 'flat' ? 'trend--flat' : good ? 'trend--down' : 'trend--up';

  return (
    <div className="stat">
      <span className="stat__label">{label}</span>
      <span
        className={cx(
          'stat__value',
          tone === 'emerald' && 'stat__value--forest',
          tone === 'crimson' && 'stat__value--burgundy',
        )}
      >
        {value}
      </span>
      {(trend || footNote) && (
        <span className="stat__foot">
          {trend && dir !== 'flat' && (
            <span className={cx('trend', trendClass)}>
              <Icon name={dir === 'up' ? 'arrowUp' : 'arrowDown'} size={ICON.xs} />
              {Math.abs(Math.round(trend.pct))}%
            </span>
          )}
          <span>{trend?.label ?? footNote}</span>
        </span>
      )}
    </div>
  );
}
