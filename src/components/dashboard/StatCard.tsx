import { Card } from '@/components/ui/Card';
import { CrestIcon } from '@/components/ui/CrestIcon';
import { Icon } from '@/components/ui/Icon';
import type { CrestId } from '@/types';
import { cx } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string;
  crest?: CrestId;
  tone?: 'default' | 'gold' | 'emerald' | 'crimson';
  trend?: { pct: number; label?: string } | null;
  /** When true, a downward trend is good (e.g. spending). */
  invertTrend?: boolean;
  footNote?: string;
}

export function StatCard({
  label,
  value,
  crest = 'coins',
  tone = 'default',
  trend,
  invertTrend,
  footNote,
}: StatCardProps) {
  const dir = trend ? (trend.pct > 0.5 ? 'up' : trend.pct < -0.5 ? 'down' : 'flat') : 'flat';
  // For spending, "up" is bad (crimson); invertTrend keeps that mapping.
  const good = invertTrend ? dir === 'down' : dir === 'up';
  const trendClass = dir === 'flat' ? 'trend--flat' : good ? 'trend--down' : 'trend--up';

  return (
    <Card className="stat" pad={false}>
      <div style={{ padding: '18px 20px' }}>
        <div className="stat__label">
          <CrestIcon crest={crest} size={15} className="stat__crest" />
          {label}
        </div>
        <div
          className={cx(
            'stat__value',
            tone === 'gold' && 'stat__value--gold',
            tone === 'emerald' && 'stat__value--emerald',
            tone === 'crimson' && 'stat__value--crimson',
          )}
        >
          {value}
        </div>
        {(trend || footNote) && (
          <div className="stat__foot">
            {trend && dir !== 'flat' && (
              <span className={cx('trend', trendClass)}>
                <Icon name={dir === 'up' ? 'arrowUp' : 'arrowDown'} size={13} />
                {Math.abs(Math.round(trend.pct))}%
              </span>
            )}
            <span>{trend?.label ?? footNote}</span>
          </div>
        )}
      </div>
    </Card>
  );
}
