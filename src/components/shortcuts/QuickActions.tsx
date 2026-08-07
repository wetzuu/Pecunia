import { motion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { useToast } from '@/store/useToast';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { Icon, ICON } from '@/components/ui/Icon';
import { formatCurrency } from '@/lib/format';

interface QuickActionsProps {
  onManage: () => void;
}

/**
 * Saved transactions that can be added in one click, without
 * opening the full form.
 */
export function QuickActions({ onManage }: QuickActionsProps) {
  const shortcuts = useStore((s) => s.shortcuts);
  const fireShortcut = useStore((s) => s.fireShortcut);
  const symbol = useStore((s) => s.settings.currencySymbol);
  const notify = useToast((s) => s.notify);

  return (
    <div className="slips">
      {shortcuts.map((sc) => (
        <motion.button
          key={sc.id}
          className="slip"
          whileTap={{ scale: 0.975 }}
          onClick={() => {
            fireShortcut(sc.id);
            notify(
              `${sc.label} added · ${formatCurrency(sc.amount, symbol)}`,
              sc.type === 'income' ? 'income' : 'gold',
            );
          }}
          aria-label={`Add ${sc.label}, ${formatCurrency(sc.amount, symbol)}`}
        >
          <span className="slip__mark">
            <CategoryIcon icon={sc.icon} size={18} />
          </span>
          <span className="slip__body">
            <span className="slip__label">{sc.label}</span>
            <span className="slip__amount">
              {formatCurrency(sc.amount, symbol)}
            </span>
          </span>
        </motion.button>
      ))}
      <button className="slip slip--add" onClick={onManage}>
        <span className="slip__mark">
          <Icon name="plus" size={ICON.md} />
        </span>
        <span className="slip__body">
          <span className="slip__label">Manage</span>
          <span className="slip__amount">Add, edit or reorder</span>
        </span>
      </button>
    </div>
  );
}
