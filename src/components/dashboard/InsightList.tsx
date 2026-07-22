import { Icon } from '@/components/ui/Icon';
import type { Narrative } from '@/lib/insights';
import { cx } from '@/lib/utils';

export function InsightList({ narratives }: { narratives: Narrative[] }) {
  return (
    <div className="insights">
      {narratives.map((n) => (
        <div key={n.id} className={cx('insight', `insight--${n.tone}`)}>
          <span className="insight__icon">
            <Icon name="sparkle" size={18} />
          </span>
          <p className="insight__text">{n.text}</p>
        </div>
      ))}
    </div>
  );
}
