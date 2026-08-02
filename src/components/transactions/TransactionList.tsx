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
  emptyTitle = 'The page is still blank.',
  emptyText = 'Nothing has been written here. Begin whenever you are ready.',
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
    return <EmptyState title={emptyTitle} text={emptyText} art="ledger" />;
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
    <>
      {showColumns && (
        <div className="ledger__head" aria-hidden="true">
          <span className="ledger__group ledger__group--particulars">
            <span className="ledger__col">Time</span>
            <span className="ledger__col">Entry</span>
            <span className="ledger__col">Section</span>
          </span>
          <span className="ledger__group ledger__group--figures">
            <span className="ledger__col">Method</span>
            <span className="ledger__col ledger__col--right">Amount</span>
            <span />
          </span>
        </div>
      )}
      {groups
        ? groups.map(([date, list]) => {
            const net = sumBy(list, (t) => (t.type === 'income' ? t.amount : -t.amount));
            return (
              <div key={date}>
                <div className="txn-group__day">
                  <span className="txn-group__label">{relativeDay(date)}</span>
                  <span className="txn-group__total">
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
        title="Strike out this entry?"
        message={
          pendingDelete
            ? `“${pendingDelete.title}” for ${formatCurrency(
                pendingDelete.amount,
                symbol,
              )} will be struck from the book. This cannot be undone.`
            : ''
        }
        confirmLabel="Strike it out"
        cancelLabel="Leave it"
        danger
        onConfirm={() => {
          if (pendingDelete) {
            deleteTransaction(pendingDelete.id);
            notify('The entry has been struck out.', 'danger');
          }
        }}
        onClose={() => setPendingDelete(null)}
      />
    </>
  );
}
