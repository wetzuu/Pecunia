import { Icon } from '@/components/ui/Icon';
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
 * A margin note: a small label with its figure, ruled off from its
 * neighbours. Deliberately not a card — statistics belong in the
 * margin of the page, not stacked in tiles.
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
  // Rising spend reads burgundy; rising savings reads forest.
  const good = invertTrend ? dir === 'down' : dir === 'up';
  const trendClass =
    dir === 'flat' ? 'trend--flat' : good ? 'trend--down' : 'trend--up';

  return (
    <div className="note">
      <span className="note__label">{label}</span>
      <span
        className={cx(
          'note__value',
          tone === 'emerald' && 'note__value--forest',
          tone === 'crimson' && 'note__value--burgundy',
        )}
      >
        {value}
      </span>
      {(trend || footNote) && (
        <span className="note__foot">
          {trend && dir !== 'flat' && (
            <span className={cx('trend', trendClass)}>
              <Icon name={dir === 'up' ? 'arrowUp' : 'arrowDown'} size={11} />
              {Math.abs(Math.round(trend.pct))}%
            </span>
          )}
          <span>{trend?.label ?? footNote}</span>
        </span>
      )}
    </div>
  );
}
