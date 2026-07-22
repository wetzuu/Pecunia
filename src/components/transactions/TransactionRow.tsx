import { CrestIcon } from '@/components/ui/CrestIcon';
import { Icon } from '@/components/ui/Icon';
import { formatCurrency, formatTime } from '@/lib/format';
import type { Category, Transaction } from '@/types';

interface TransactionRowProps {
  txn: Transaction;
  category?: Category;
  symbol: string;
  onEdit: (t: Transaction) => void;
  onDelete: (t: Transaction) => void;
  compact?: boolean;
}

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
      className="txn-row"
      onClick={() => onEdit(txn)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onEdit(txn);
        }
      }}
    >
      <span className="txn-row__crest" data-income={isIncome}>
        <CrestIcon crest={category?.crest ?? 'shield'} size={20} />
      </span>

      <div className="txn-row__main">
        <div className="txn-row__title">
          {txn.title}
          {txn.recurring && (
            <span className="recurring-badge" title={`Recurs ${txn.recurring}`}>
              <Icon name="repeat" size={14} />
            </span>
          )}
        </div>
        <div className="txn-row__sub">
          <span>{category?.name ?? 'Unknown'}</span>
          <span className="txn-row__dot" />
          <span>{txn.paymentMethod}</span>
          {!compact && (
            <>
              <span className="txn-row__dot" />
              <span>{formatTime(txn.time)}</span>
            </>
          )}
        </div>
      </div>

      <div className="txn-row__right">
        <span className="txn-row__amount" data-income={isIncome}>
          {formatCurrency(isIncome ? txn.amount : -txn.amount, symbol, { sign: true })}
        </span>
        {!compact && (
          <div className="txn-row__actions">
            <button
              className="btn btn--ghost btn--icon btn--sm"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(txn);
              }}
              aria-label={`Edit ${txn.title}`}
            >
              <Icon name="edit" size={15} />
            </button>
            <button
              className="btn btn--ghost btn--icon btn--sm"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(txn);
              }}
              aria-label={`Delete ${txn.title}`}
            >
              <Icon name="trash" size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
