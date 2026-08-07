import { useMemo, useState } from 'react';
import { parseISO } from 'date-fns';
import { Sheet, Section, Stack } from '@/components/desk/Sheet';
import { Button } from '@/components/ui/Button';
import { Icon, ICON } from '@/components/ui/Icon';
import { Select, TextInput } from '@/components/ui/Field';
import { TransactionList } from '@/components/transactions/TransactionList';
import { useStore } from '@/store/useStore';
import { useEditor } from '@/store/useEditor';
import { formatCurrency } from '@/lib/format';
import { sumBy } from '@/lib/utils';
import type { TransactionType } from '@/types';

type SortKey = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

/**
 * The full transaction list, ruled into columns, with search and
 * filters above it and totals for the current view between the two.
 */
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

  return (
    <Sheet
      note="All recorded income and expenses."
      actions={
        <Button variant="primary" onClick={() => openNew('expense')}>
          <Icon name="plus" size={ICON.sm} /> Add transaction
        </Button>
      }
    >
      <Stack>
        {/* ---- finding a record ---- */}
        <div>
          <div className="finder">
            <div className="finder__search">
              <Icon name="search" size={ICON.sm} className="icon" />
              <input
                className="input"
                placeholder="Search by name or note"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search transactions"
              />
            </div>
            <Select
              aria-label="Sort order"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="select"
              style={{ width: 'auto', minWidth: 148 }}
            >
              <option value="date-desc">Most recent first</option>
              <option value="date-asc">Earliest first</option>
              <option value="amount-desc">Highest amount</option>
              <option value="amount-asc">Lowest amount</option>
            </Select>
            <Button
              variant={showFilters || activeFilters ? 'default' : 'ghost'}
              onClick={() => setShowFilters((v) => !v)}
              aria-expanded={showFilters}
            >
              <Icon name="filter" size={ICON.sm} /> Filters
              {activeFilters > 0 && (
                <span className="pill pill--gold">{activeFilters}</span>
              )}
            </Button>
          </div>

          {showFilters && (
            <div className="finder__refine">
              <div className="form-grid">
                <Select label="Type" value={type} onChange={(e) => setType(e.target.value as typeof type)}>
                  <option value="all">All types</option>
                  <option value="expense">Expenses</option>
                  <option value="income">Income</option>
                </Select>
                <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="all">All categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Select>
                <Select label="Payment method" value={method} onChange={(e) => setMethod(e.target.value)}>
                  <option value="all">All payment methods</option>
                  {methods.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </Select>
                <Select label="Month" value={month} onChange={(e) => setMonth(e.target.value)}>
                  <option value="all">All months</option>
                  {months.map((m) => (
                    <option key={m} value={m}>{monthLabel(m)}</option>
                  ))}
                </Select>
                <TextInput
                  label="Minimum amount"
                  prefix={symbol}
                  inputMode="decimal"
                  placeholder="0"
                  value={minAmount}
                  onChange={(e) => setMinAmount(e.target.value.replace(/[^0-9.]/g, ''))}
                />
                <TextInput
                  label="Maximum amount"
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
                    <Icon name="close" size={ICON.sm} /> Clear filters
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ---- what is currently in view, totalled ---- */}
        <div className="totals">
          <div className="totals__cell">
            <div className="totals__label">Transactions</div>
            <div className="totals__value">{filtered.length}</div>
          </div>
          <div className="totals__cell">
            <div className="totals__label">Expenses</div>
            <div className="totals__value" style={{ color: 'var(--burgundy)' }}>
              {formatCurrency(totalOut, symbol)}
            </div>
          </div>
          <div className="totals__cell">
            <div className="totals__label">Income</div>
            <div className="totals__value" style={{ color: 'var(--forest)' }}>
              {formatCurrency(totalIn, symbol)}
            </div>
          </div>
          <div className="totals__cell">
            <div className="totals__label">Net</div>
            <div className="totals__value">
              {formatCurrency(totalIn - totalOut, symbol, { sign: true })}
            </div>
          </div>
        </div>

        {/* ---- the worksheet itself ---- */}
        <Section
          title="All transactions"
          note={
            activeFilters > 0 || query
              ? 'Matching your filters.'
              : 'Most recent first.'
          }
          flush
        >
          <TransactionList
            transactions={filtered}
            grouped={grouped}
            showColumns
            emptyTitle={
              transactions.length === 0
                ? 'No transactions yet'
                : 'No matching transactions'
            }
            emptyText={
              transactions.length === 0
                ? 'Add your first transaction to get started.'
                : 'Try adjusting or clearing your filters.'
            }
          />
        </Section>
      </Stack>
    </Sheet>
  );
}
