import { CrestIcon } from '@/components/ui/CrestIcon';
import { Icon } from '@/components/ui/Icon';
import { formatCurrency, formatTime } from '@/lib/format';
import { cx } from '@/lib/utils';
import type { Category, Transaction } from '@/types';

interface TransactionRowProps {
  txn: Transaction;
  category?: Category;
  symbol: string;
  onEdit: (t: Transaction) => void;
  onDelete: (t: Transaction) => void;
  compact?: boolean;
}

/**
 * One line in the book — split exactly as a real cash-book is ruled:
 * the particulars (time, entry, section) on the left of the fold,
 * the figures (method, amount) on the right. The gap between the two
 * groups is the gutter itself, so nothing is ever printed over the
 * spine.
 */
export function TransactionRow({
  txn,
  category,
  symbol,
  onEdit,
  onDelete,
  compact,
}: TransactionRowProps) {
  const isIncome = txn.type === 'income';

  return (
    <div
      className={cx('txn-row', compact && 'txn-row--compact')}
      onClick={() => onEdit(txn)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onEdit(txn);
        }
      }}
      aria-label={`${txn.title}, ${formatCurrency(txn.amount, symbol)}. Edit entry.`}
    >
      <span className="txn-row__particulars">
        <span className="txn-row__date">{formatTime(txn.time)}</span>

        <span className="txn-row__main">
          <span className="txn-row__crest" data-income={isIncome}>
            <CrestIcon crest={category?.crest ?? 'shield'} size={15} />
          </span>
          <span className="txn-row__title">{txn.title}</span>
          {txn.recurring && (
            <span className="recurring-badge" title={`Repeats ${txn.recurring}`}>
              <Icon name="repeat" size={12} />
            </span>
          )}
        </span>

        <span className="txn-row__cat">{category?.name ?? 'Unfiled'}</span>
      </span>

      <span className="txn-row__figures">
        <span className="txn-row__method">{txn.paymentMethod}</span>

        <span className="txn-row__amount" data-income={isIncome}>
          {formatCurrency(isIncome ? txn.amount : -txn.amount, symbol, {
            sign: true,
          })}
        </span>

        {!compact && (
          <span className="txn-row__actions">
            <button
              className="btn btn--ghost btn--icon btn--sm"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(txn);
              }}
              aria-label={`Edit ${txn.title}`}
            >
              <Icon name="edit" size={14} />
            </button>
            <button
              className="btn btn--ghost btn--icon btn--sm"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(txn);
              }}
              aria-label={`Remove ${txn.title}`}
            >
              <Icon name="trash" size={14} />
            </button>
          </span>
        )}
      </span>
    </div>
  );
}
