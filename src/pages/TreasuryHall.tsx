import { useState } from 'react';
import { format } from 'date-fns';
import { Spread } from '@/components/book/Spread';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/dashboard/StatCard';
import { InsightList } from '@/components/dashboard/InsightList';
import { QuickActions } from '@/components/shortcuts/QuickActions';
import { ShortcutManager } from '@/components/shortcuts/ShortcutManager';
import { CategoryDonut } from '@/components/charts/Charts';
import { CategoryLegend } from '@/components/charts/CategoryLegend';
import { TransactionList } from '@/components/transactions/TransactionList';
import { EmptyState } from '@/components/ui/EmptyState';
import { useStore } from '@/store/useStore';
import { useInsights } from '@/hooks/useInsights';
import { formatCurrency, formatDate } from '@/lib/format';

/**
 * The opening of the volume. The verso carries what was counted —
 * the balance, the day's running figures, and the observations
 * written beneath. The recto carries what it amounts to.
 */
export function TreasuryHall() {
  const symbol = useStore((s) => s.settings.currencySymbol);
  const transactions = useStore((s) => s.transactions);
  const ins = useInsights();
  const [manageOpen, setManageOpen] = useState(false);

  const recent = transactions.slice(0, 5);
  const today = new Date();

  const factoids = [
    {
      label: 'Largest single expense',
      value: ins.largestExpense
        ? formatCurrency(ins.largestExpense.amount, symbol)
        : '—',
      sub: ins.largestExpense?.title,
    },
    {
      label: 'Smallest expense',
      value: ins.smallestExpense
        ? formatCurrency(ins.smallestExpense.amount, symbol)
        : '—',
      sub: ins.smallestExpense?.title,
    },
    {
      label: 'Average daily spend',
      value: formatCurrency(ins.avgDaily, symbol),
      sub: 'this month',
    },
    {
      label: 'Average entry',
      value: formatCurrency(ins.avgTransaction, symbol),
      sub: `${ins.monthTxnCount} entries`,
    },
    {
      label: 'Heaviest day',
      value: ins.mostExpensiveDay
        ? formatCurrency(ins.mostExpensiveDay.total, symbol)
        : '—',
      sub: ins.mostExpensiveDay
        ? formatDate(ins.mostExpensiveDay.date, 'MMMM d')
        : undefined,
    },
  ];

  /* ---------------- verso: what was counted ---------------- */
  const left = (
    <>
      <Card pad={false}>
        <div className="opening">
          <div>
            <span className="opening__label">Balance carried forward</span>
            <span className="opening__figure">
              {formatCurrency(ins.balance, symbol)}
            </span>
            <p className="opening__note">
              Entered this {format(today, 'EEEE')}, {format(today, 'd MMMM')}.
            </p>
          </div>
        </div>

        <div className="notes-row">
          <StatCard
            label="Spent today"
            value={formatCurrency(ins.spentToday, symbol)}
          />
          <StatCard
            label="This week"
            value={formatCurrency(ins.spentWeek, symbol)}
          />
          <StatCard
            label="This month"
            value={formatCurrency(ins.spentMonth, symbol)}
            trend={{ pct: ins.monthChangePct, label: 'against last' }}
            invertTrend
          />
        </div>
      </Card>

      <Card variant="stone" className="card--bound">
        <div className="card__header">
          <h2 className="card__title">Observations</h2>
          <span className="label">Noted</span>
        </div>
        <InsightList narratives={ins.narratives} />
      </Card>

      <Card>
        <div className="card__header">
          <h2 className="card__title">Standing entries</h2>
        </div>
        <QuickActions onManage={() => setManageOpen(true)} />
      </Card>
    </>
  );

  /* ---------------- recto: what it amounts to ---------------- */
  const right = (
    <>
      <Card pad={false}>
        <div className="notes-row notes-row--recto">
          <StatCard
            label="Received"
            value={formatCurrency(ins.monthIncome, symbol)}
            tone="emerald"
            footNote="this month"
          />
          <StatCard
            label="Net savings"
            value={formatCurrency(ins.netMonth, symbol)}
            tone={ins.netMonth >= 0 ? 'emerald' : 'crimson'}
            footNote={`${Math.round(ins.savingsRate)}% kept`}
          />
        </div>
      </Card>

      <Card>
        <div className="card__header">
          <h2 className="card__title">Where it went</h2>
        </div>
        {ins.categoryTotals.length > 0 ? (
          <div className="donut-wrap">
            <div style={{ position: 'relative', height: 176 }}>
              <CategoryDonut
                data={ins.categoryTotals}
                centerLabel="This month"
                centerValue={formatCurrency(ins.spentMonth, symbol, {
                  compact: true,
                })}
              />
            </div>
            <CategoryLegend data={ins.categoryTotals.slice(0, 5)} />
          </div>
        ) : (
          <EmptyState
            title="Nothing spent this month."
            text="As entries accumulate, their shape will appear here."
            art="chart"
          />
        )}
      </Card>

      <Card>
        <div className="card__header">
          <h2 className="card__title">Recent entries</h2>
        </div>
        <TransactionList
          transactions={recent}
          grouped={false}
          compact
          emptyTitle="The page is still blank."
          emptyText="Nothing has been recorded yet."
        />
      </Card>

      <Card>
        <div className="card__header">
          <h2 className="card__title">At a glance</h2>
        </div>
        <div className="factoids">
          {factoids.map((f) => (
            <div className="factoid" key={f.label}>
              <span className="factoid__label">{f.label}</span>
              <span className="factoid__leader" aria-hidden="true" />
              <span className="factoid__value">
                {f.value}
                {f.sub && <small>{f.sub}</small>}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </>
  );

  return (
    <>
      <Spread note="today’s page" left={left} right={right} />
      <ShortcutManager open={manageOpen} onClose={() => setManageOpen(false)} />
    </>
  );
}
