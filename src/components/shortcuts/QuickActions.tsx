import { motion } from 'framer-motion';
import { useStore } from '@/store/useStore';
import { useToast } from '@/store/useToast';
import { CrestIcon } from '@/components/ui/CrestIcon';
import { Icon } from '@/components/ui/Icon';
import { formatCurrency } from '@/lib/format';

interface QuickActionsProps {
  onManage: () => void;
}

/** The elegant one-tap shortcut buttons — "+ Jeepney Ride" etc. */
export function QuickActions({ onManage }: QuickActionsProps) {
  const shortcuts = useStore((s) => s.shortcuts);
  const fireShortcut = useStore((s) => s.fireShortcut);
  const symbol = useStore((s) => s.settings.currencySymbol);
  const notify = useToast((s) => s.notify);

  return (
    <div className="shortcut-bar">
      {shortcuts.map((sc) => (
        <motion.button
          key={sc.id}
          className="shortcut"
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            fireShortcut(sc.id);
            notify(
              `${sc.label} added · ${formatCurrency(sc.amount, symbol)}`,
              sc.type === 'income' ? 'income' : 'gold',
            );
          }}
          aria-label={`Record ${sc.label}, ${formatCurrency(sc.amount, symbol)}`}
        >
          <span className="shortcut__crest">
            <CrestIcon crest={sc.crest} size={18} />
          </span>
          <span className="shortcut__body">
            <span className="shortcut__label">{sc.label}</span>
            <span className="shortcut__amount">
              {formatCurrency(sc.amount, symbol)}
            </span>
          </span>
        </motion.button>
      ))}
      <button className="shortcut shortcut--add" onClick={onManage}>
        <span className="shortcut__crest" style={{ background: 'transparent' }}>
          <Icon name="plus" size={18} />
        </span>
        <span className="shortcut__body">
          <span className="shortcut__label">Manage Shortcuts</span>
          <span className="shortcut__amount">Create · reorder · edit</span>
        </span>
      </button>
    </div>
  );
}
