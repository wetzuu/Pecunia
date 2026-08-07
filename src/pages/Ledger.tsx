import { useMemo, useState } from 'react';
import { parseISO } from 'date-fns';
import { Spread } from '@/components/book/Spread';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Select, TextInput } from '@/components/ui/Field';
import { TransactionList } from '@/components/transactions/TransactionList';
import { useStore } from '@/store/useStore';
import { useEditor } from '@/store/useEditor';
import { formatCurrency } from '@/lib/format';
import { sumBy } from '@/lib/utils';
import type { TransactionType } from '@/types';

type SortKey = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

export function Ledger() {
  const transactions = useStore((s) => s.transactions);
  const categories = useStore((s) => s.categories);
  const methods = useStore((s) => s.paymentMethods);
  const symbol = useStore((s) => s.settings.currencySymbol);
  const openNew = useEditor((s) => s.openNew);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [method, setMethod] = useState('all');
  const [type, setType] = useState<'all' | TransactionType>('all');
  const [month, setMonth] = useState('all');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [sort, setSort] = useState<SortKey>('date-desc');
  const [showFilters, setShowFilters] = useState(false);

  const months = useMemo(() => {
    const set = new Set<string>();
    for (const t of transactions) set.add(t.date.slice(0, 7));
    return [...set].sort((a, b) => (a < b ? 1 : -1));
  }, [transactions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = parseFloat(minAmount);
    const max = parseFloat(maxAmount);
    const result = transactions.filter((t) => {
      if (q && !t.title.toLowerCase().includes(q) && !(t.notes ?? '').toLowerCase().includes(q))
        return false;
      if (category !== 'all' && t.categoryId !== category) return false;
      if (method !== 'all' && t.paymentMethod !== method) return false;
      if (type !== 'all' && t.type !== type) return false;
      if (month !== 'all' && !t.date.startsWith(month)) return false;
      if (Number.isFinite(min) && t.amount < min) return false;
      if (Number.isFinite(max) && t.amount > max) return false;
      return true;
    });
    result.sort((a, b) => {
      switch (sort) {
        case 'date-asc':
          return parseISO(a.date + 'T' + a.time).getTime() - parseISO(b.date + 'T' + b.time).getTime();
        case 'amount-desc':
          return b.amount - a.amount;
        case 'amount-asc':
          return a.amount - b.amount;
        case 'date-desc':
        default:
          return parseISO(b.date + 'T' + b.time).getTime() - parseISO(a.date + 'T' + a.time).getTime();
      }
    });
    return result;
  }, [transactions, query, category, method, type, month, minAmount, maxAmount, sort]);

  const totalOut = sumBy(filtered.filter((t) => t.type === 'expense'), (t) => t.amount);
  const totalIn = sumBy(filtered.filter((t) => t.type === 'income'), (t) => t.amount);

  const grouped = sort.startsWith('date');
  const activeFilters =
    (category !== 'all' ? 1 : 0) +
    (method !== 'all' ? 1 : 0) +
    (type !== 'all' ? 1 : 0) +
    (month !== 'all' ? 1 : 0) +
    (minAmount ? 1 : 0) +
    (maxAmount ? 1 : 0);

  function clearFilters() {
    setCategory('all');
    setMethod('all');
    setType('all');
    setMonth('all');
    setMinAmount('');
    setMaxAmount('');
  }

  const monthLabel = (m: string) =>
    new Date(m + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  /* Both leaves are given over to one continuous account, ruled
     straight across the fold as a real ledger spread is. */
  const spread = (
    <div className="page">
      <Card>
        {/* Two halves either side of the gutter: what you look things
            up with on the verso, what you do about them on the recto.
            Nothing is set across the fold. */}
        <div className="txn-toolbar" style={{ marginBottom: showFilters ? 18 : 0 }}>
          <div className="txn-toolbar__group">
            <div className="txn-toolbar__search">
              <Icon name="search" size={15} className="icon" />
              <input
                className="input"
                placeholder="Look up an entry by name or note…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search the ledger"
              />
            </div>
          </div>

          <div className="txn-toolbar__group txn-toolbar__group--end">
            <Select
              aria-label="Order of entries"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="select"
              style={{ width: 'auto', minWidth: 150 }}
            >
              <option value="date-desc">Most recent first</option>
              <option value="date-asc">Earliest first</option>
              <option value="amount-desc">Largest sum</option>
              <option value="amount-asc">Smallest sum</option>
            </Select>
            <Button
              variant={showFilters || activeFilters ? 'default' : 'ghost'}
              onClick={() => setShowFilters((v) => !v)}
            >
              <Icon name="filter" size={14} /> Refine
              {activeFilters > 0 && (
                <span className="pill pill--gold">{activeFilters}</span>
              )}
            </Button>
            <Button variant="primary" onClick={() => openNew('expense')}>
              <Icon name="plus" size={15} /> Record
            </Button>
          </div>
        </div>

        {showFilters && (
          <>
            <hr className="rule--pen" style={{ margin: '18px 0 20px' }} />
            <div className="form-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
              <Select label="Kind" value={type} onChange={(e) => setType(e.target.value as typeof type)}>
                <option value="all">All entries</option>
                <option value="expense">Expenses</option>
                <option value="income">Income</option>
              </Select>
              <Select label="Section" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="all">All sections</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
              <Select label="Method" value={method} onChange={(e) => setMethod(e.target.value)}>
                <option value="all">All methods</option>
                {methods.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </Select>
              <Select label="Period" value={month} onChange={(e) => setMonth(e.target.value)}>
                <option value="all">The whole book</option>
                {months.map((m) => (
                  <option key={m} value={m}>{monthLabel(m)}</option>
                ))}
              </Select>
              <TextInput
                label="Not below"
                prefix={symbol}
                inputMode="decimal"
                placeholder="0"
                value={minAmount}
                onChange={(e) => setMinAmount(e.target.value.replace(/[^0-9.]/g, ''))}
              />
              <TextInput
                label="Not above"
                prefix={symbol}
                inputMode="decimal"
                placeholder="—"
                value={maxAmount}
                onChange={(e) => setMaxAmount(e.target.value.replace(/[^0-9.]/g, ''))}
              />
            </div>
            {activeFilters > 0 && (
              <div style={{ marginTop: 18 }}>
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <Icon name="close" size={13} /> Set aside all refinements
                </Button>
              </div>
            )}
          </>
        )}
      </Card>

      <div className="report-strip report-strip--wide">
        <div className="report-strip__group">
          <div className="report-strip__cell">
            <div className="report-strip__label">Entries shown</div>
            <div className="report-strip__value">{filtered.length}</div>
          </div>
          <div className="report-strip__cell">
            <div className="report-strip__label">Paid out</div>
            <div className="report-strip__value" style={{ color: 'var(--burgundy)' }}>
              {formatCurrency(totalOut, symbol)}
            </div>
          </div>
        </div>
        <div className="report-strip__group">
          <div className="report-strip__cell">
            <div className="report-strip__label">Received</div>
            <div className="report-strip__value" style={{ color: 'var(--forest)' }}>
              {formatCurrency(totalIn, symbol)}
            </div>
          </div>
          <div className="report-strip__cell">
            <div className="report-strip__label">Balance</div>
            <div className="report-strip__value">
              {formatCurrency(totalIn - totalOut, symbol, { sign: true })}
            </div>
          </div>
        </div>
      </div>

      <Card>
        <TransactionList
          transactions={filtered}
          grouped={grouped}
          showColumns
          emptyTitle={
            transactions.length === 0
              ? 'The book has not been opened.'
              : 'No entries answer to that.'
          }
          emptyText={
            transactions.length === 0
              ? 'Every page is still blank. Record your first entry whenever you are ready.'
              : 'Loosen the refinements above to bring more of the record into view.'
          }
        />
      </Card>
    </div>
  );

  return <Spread note="the whole account" wide={spread} />;
}
