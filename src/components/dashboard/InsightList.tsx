import type { Narrative } from '@/lib/insights';
import { cx } from '@/lib/utils';

export function InsightList({ narratives }: { narratives: Narrative[] }) {
  if (narratives.length === 0) return null;

  return (
    <>
      <div className="memo__list">
        {narratives.map((n, i) => (
          <p key={n.id} className={cx('memo__item', `memo__item--${n.tone}`)}>
            <span className="memo__mark" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            {n.text}
          </p>
        ))}
      </div>
      <p className="memo__sign">Based on this month’s activity</p>
    </>
  );
}
