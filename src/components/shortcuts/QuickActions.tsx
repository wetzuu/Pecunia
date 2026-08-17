import { motion } from 'framer-motion';
import { useFinanceStore } from '@/store/useFinanceStore';
import { useToastStore } from '@/store/useToastStore';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { Icon, ICON } from '@/components/ui/Icon';
import { formatCurrency } from '@/lib/format';

interface QuickActionsProps {
  onManage: () => void;
}

export function QuickActions({ onManage }: QuickActionsProps) {
  const shortcuts = useFinanceStore((s) => s.shortcuts);
  const fireShortcut = useFinanceStore((s) => s.fireShortcut);
  const symbol = useFinanceStore((s) => s.settings.currencySymbol);
  const notify = useToastStore((s) => s.notify);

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
