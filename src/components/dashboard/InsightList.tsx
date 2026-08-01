import type { Narrative } from '@/lib/insights';
import { cx } from '@/lib/utils';

/**
 * Observations, written beneath the day's entries in a looser hand.
 * Each carries a section mark rather than an icon badge.
 */
export function InsightList({ narratives }: { narratives: Narrative[] }) {
  return (
    <div className="observations">
      {narratives.map((n) => (
        <div key={n.id} className={cx('observation', `observation--${n.tone}`)}>
          <span className="observation__mark" aria-hidden="true">
            &sect;
          </span>
          <p className="observation__text">{n.text}</p>
        </div>
      ))}
    </div>
  );
}
