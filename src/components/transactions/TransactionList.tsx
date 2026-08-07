import { useMemo, useState } from 'react';
import { TransactionRow } from './TransactionRow';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { useStore } from '@/store/useStore';
import { useEditor } from '@/store/useEditor';
import { useToast } from '@/store/useToast';
import { useCategoryMap } from '@/hooks/useInsights';
import { formatCurrency, relativeDay } from '@/lib/format';
import { sumBy } from '@/lib/utils';
import type { Transaction } from '@/types';

interface TransactionListProps {
  transactions: Transaction[];
  compact?: boolean;
  /** Group rows beneath their date, as a day's entries in a book. */
  grouped?: boolean;
  /** Print the ruled column headings above the first entry. */
  showColumns?: boolean;
  emptyTitle?: string;
  emptyText?: string;
}

export function TransactionList({
  transactions,
  compact,
  grouped = true,
  showColumns,
  emptyTitle = 'No transactions yet',
  emptyText = 'Add your first transaction to get started.',
}: TransactionListProps) {
  const symbol = useStore((s) => s.settings.currencySymbol);
  const deleteTransaction = useStore((s) => s.deleteTransaction);
  const catMap = useCategoryMap();
  const openEdit = useEditor((s) => s.openEdit);
  const notify = useToast((s) => s.notify);
  const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null);

  const groups = useMemo(() => {
    if (!grouped) return null;
    const map = new Map<string, Transaction[]>();
    for (const t of transactions) {
      const arr = map.get(t.date) ?? [];
      arr.push(t);
      map.set(t.date, arr);
    }
    return [...map.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [transactions, grouped]);

  if (transactions.length === 0) {
    return <EmptyState title={emptyTitle} text={emptyText} art="transactions" />;
  }

  const rows = (list: Transaction[]) =>
    list.map((t) => (
      <TransactionRow
        key={t.id}
        txn={t}
        category={catMap.get(t.categoryId)}
        symbol={symbol}
        compact={compact}
        onEdit={openEdit}
        onDelete={setPendingDelete}
      />
    ));

  return (
    <div className={compact ? undefined : 'worksheet'}>
      {showColumns && (
        <div className="worksheet__head" aria-hidden="true">
          <span className="worksheet__col worksheet__col--time">Time</span>
          <span className="worksheet__col">Description</span>
          <span className="worksheet__col worksheet__col--cat">Category</span>
          <span className="worksheet__col worksheet__col--method">Payment</span>
          <span className="worksheet__col worksheet__col--right">Amount</span>
          <span />
        </div>
      )}
      {groups
        ? groups.map(([date, list]) => {
            const net = sumBy(list, (t) => (t.type === 'income' ? t.amount : -t.amount));
            return (
              <div key={date}>
                <div className="txn-day">
                  <span className="txn-day__label">{relativeDay(date)}</span>
                  <span className="txn-day__total">
                    {formatCurrency(net, symbol, { sign: true })}
                  </span>
                </div>
                {rows(list)}
              </div>
            );
          })
        : rows(transactions)}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this transaction?"
        message={
          pendingDelete
            ? `“${pendingDelete.title}” for ${formatCurrency(
                pendingDelete.amount,
                symbol,
              )} will be permanently deleted. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        danger
        onConfirm={() => {
          if (pendingDelete) {
            deleteTransaction(pendingDelete.id);
            notify('Transaction deleted.', 'danger');
          }
        }}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  );
}
