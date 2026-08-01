import { useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { StatCard } from '@/components/dashboard/StatCard';
import { InsightList } from '@/components/dashboard/InsightList';
import { QuickActions } from '@/components/shortcuts/QuickActions';
import { ShortcutManager } from '@/components/shortcuts/ShortcutManager';
import { CategoryDonut } from '@/components/charts/Charts';
import { CategoryLegend } from '@/components/charts/CategoryLegend';
import { TransactionList } from '@/components/transactions/TransactionList';
import { EmptyState } from '@/components/ui/EmptyState';
import { useStore } from '@/store/useStore';
import { useEditor } from '@/store/useEditor';
import { useInsights } from '@/hooks/useInsights';
import { formatCurrency, formatDate } from '@/lib/format';

/**
 * Today's page. It opens with the balance carried forward, keeps the
 * running figures in the margin, and closes with observations written
 * beneath the day's entries.
 */
export function TreasuryHall() {
  const symbol = useStore((s) => s.settings.currencySymbol);
  const transactions = useStore((s) => s.transactions);
  const openNew = useEditor((s) => s.openNew);
  const ins = useInsights();
  const [manageOpen, setManageOpen] = useState(false);

  const recent = transactions.slice(0, 6);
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
    {
      label: 'Heaviest month',
      value: ins.highestSpendingMonth
        ? formatCurrency(ins.highestSpendingMonth.expense, symbol)
        : '—',
      sub: ins.highestSpendingMonth?.label,
    },
  ];

  return (
    <div className="page">
      {/* ---- The opening entry ---- */}
      <Card pad={false} corners>
        <div className="opening">
          <div>
            <span className="opening__label">Balance carried forward</span>
            <span className="opening__figure">
              {formatCurrency(ins.balance, symbol)}
            </span>
            <p className="opening__note">
              Entered this {format(today, 'EEEE')}, {format(today, 'd MMMM yyyy')}.
            </p>
          </div>

          <div className="opening__aside">
            <div className="opening__item">
              <span className="label">Net savings</span>
              <span
                className={
                  ins.netMonth >= 0
                    ? 'opening__value opening__value--forest'
                    : 'opening__value opening__value--burgundy'
                }
              >
                {formatCurrency(ins.netMonth, symbol)}
              </span>
            </div>
            <div className="opening__item">
              <span className="label">Month to date</span>
              <span className="opening__value">
                {Math.round(ins.savingsRate)}%
              </span>
            </div>
          </div>
        </div>

        {/* running figures, kept in the margin */}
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
          <StatCard
            label="Received"
            value={formatCurrency(ins.monthIncome, symbol)}
            tone="emerald"
            footNote="this month"
          />
        </div>
      </Card>

      {/* ---- Standing entries ---- */}
      <Card>
        <div className="card__header">
          <div>
            <h2 className="card__title">Standing entries</h2>
            <p className="section-head__sub">
              Set down in one stroke, for what you record most often.
            </p>
          </div>
        </div>
        <QuickActions onManage={() => setManageOpen(true)} />
      </Card>

      <div className="journal-cols">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
          {/* ---- Today's entries ---- */}
          <Card>
            <div className="card__header">
              <h2 className="card__title">Recent entries</h2>
              <Link to="/ledger">
                <Button variant="ghost" size="sm">
                  The ledger <Icon name="chevronRight" size={14} />
                </Button>
              </Link>
            </div>
            <TransactionList
              transactions={recent}
              grouped={false}
              compact
              emptyTitle="The page is still blank."
              emptyText="Nothing has been recorded yet. Begin whenever you are ready."
            />
          </Card>

          {/* ---- Where it went ---- */}
          <Card>
            <div className="card__header">
              <h2 className="card__title">Where it went</h2>
              <Link to="/reports">
                <Button variant="ghost" size="sm">
                  Insights <Icon name="chevronRight" size={14} />
                </Button>
              </Link>
            </div>
            {ins.categoryTotals.length > 0 ? (
              <div className="donut-wrap">
                <div style={{ position: 'relative', height: 190 }}>
                  <CategoryDonut
                    data={ins.categoryTotals}
                    centerLabel="This month"
                    centerValue={formatCurrency(ins.spentMonth, symbol, {
                      compact: true,
                    })}
                  />
                </div>
                <CategoryLegend data={ins.categoryTotals.slice(0, 6)} />
              </div>
            ) : (
              <EmptyState
                title="Nothing spent this month."
                text="As entries accumulate, their shape will appear here."
                art="chart"
              />
            )}
          </Card>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
          {/* ---- Observations ---- */}
          <Card variant="stone" className="card--bound">
            <div className="card__header">
              <h2 className="card__title">Observations</h2>
              <span className="label">Noted</span>
            </div>
            <InsightList narratives={ins.narratives} />
          </Card>

          {/* ---- The almanac ---- */}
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

          <Button variant="primary" block onClick={() => openNew('expense')}>
            <Icon name="plus" size={15} /> Record an entry
          </Button>
        </div>
      </div>

      <ShortcutManager open={manageOpen} onClose={() => setManageOpen(false)} />
    </div>
  );
}
