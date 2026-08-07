import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { Icon, ICON } from '@/components/ui/Icon';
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
 * One row of the transaction table.
 *
 * Ruled into the same six columns as the headings above it: time,
 * description, category, payment, amount, and the space where the
 * row's actions appear on hover. The amount is monospaced and right
 * aligned, so decimal points line up down the whole table.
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
      aria-label={`${txn.title}, ${formatCurrency(txn.amount, symbol)}. Edit transaction.`}
    >
      <span className="txn-row__time">{formatTime(txn.time)}</span>

      <span className="txn-row__main">
        <span className="txn-row__mark" data-income={isIncome}>
          <CategoryIcon icon={category?.icon ?? 'other'} size={ICON.sm} />
        </span>
        <span className="txn-row__title">{txn.title}</span>
        {txn.recurring && (
          <span className="recurring-mark" title={`Repeats ${txn.recurring}`}>
            <Icon name="repeat" size={ICON.sm} />
          </span>
        )}
      </span>

      <span className="txn-row__cat">{category?.name ?? 'Unfiled'}</span>

      <span className="txn-row__method">{txn.paymentMethod}</span>

      <span className="txn-row__amount" data-income={isIncome}>
        {formatCurrency(isIncome ? txn.amount : -txn.amount, symbol, {
          sign: true,
        })}
      </span>

      <span className="txn-row__actions">
        <button
          className="btn btn--icon btn--sm"
          onClick={(e) => {
            e.stopPropagation();
            onEdit(txn);
          }}
          aria-label={`Edit ${txn.title}`}
        >
          <Icon name="edit" size={ICON.sm} />
        </button>
        <button
          className="btn btn--icon btn--sm"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(txn);
          }}
          aria-label={`Remove ${txn.title}`}
        >
          <Icon name="trash" size={ICON.sm} />
        </button>
      </span>
    </div>
  );
}
