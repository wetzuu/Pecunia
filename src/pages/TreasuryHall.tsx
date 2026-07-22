import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { CrestIcon } from '@/components/ui/CrestIcon';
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
import { Link } from 'react-router-dom';

export function TreasuryHall() {
  const symbol = useStore((s) => s.settings.currencySymbol);
  const transactions = useStore((s) => s.transactions);
  const openNew = useEditor((s) => s.openNew);
  const ins = useInsights();
  const [manageOpen, setManageOpen] = useState(false);

  const recent = transactions.slice(0, 6);

  const factoids = [
    {
      crest: 'anvil' as const,
      label: 'Largest single expense',
      value: ins.largestExpense
        ? formatCurrency(ins.largestExpense.amount, symbol)
        : 'None',
      sub: ins.largestExpense?.title,
    },
    {
      crest: 'coins' as const,
      label: 'Smallest expense',
      value: ins.smallestExpense
        ? formatCurrency(ins.smallestExpense.amount, symbol)
        : 'None',
      sub: ins.smallestExpense?.title,
    },
    {
      crest: 'hourglass' as const,
      label: 'Average daily spend',
      value: formatCurrency(ins.avgDaily, symbol),
      sub: 'this month',
    },
    {
      crest: 'scroll' as const,
      label: 'Average transaction',
      value: formatCurrency(ins.avgTransaction, symbol),
      sub: `${ins.monthTxnCount} entries`,
    },
    {
      crest: 'candle' as const,
      label: 'Most expensive day',
      value: ins.mostExpensiveDay
        ? formatCurrency(ins.mostExpensiveDay.total, symbol)
        : 'None',
      sub: ins.mostExpensiveDay
        ? formatDate(ins.mostExpensiveDay.date, 'MMMM d')
        : undefined,
    },
    {
      crest: 'crown' as const,
      label: 'Highest spending month',
      value: ins.highestSpendingMonth
        ? formatCurrency(ins.highestSpendingMonth.expense, symbol)
        : 'None',
      sub: ins.highestSpendingMonth?.label,
    },
  ];

  return (
    <div className="page">
      {/* Primary balance + summary stats */}
      <div className="stat-grid">
        <StatCard
          label="Current Balance"
          value={formatCurrency(ins.balance, symbol)}
          crest="chest"
          tone="gold"
          footNote="Across all accounts"
        />
        <StatCard
          label="Spent Today"
          value={formatCurrency(ins.spentToday, symbol)}
          crest="candle"
        />
        <StatCard
          label="Spent This Week"
          value={formatCurrency(ins.spentWeek, symbol)}
          crest="hourglass"
        />
        <StatCard
          label="Spent This Month"
          value={formatCurrency(ins.spentMonth, symbol)}
          crest="scroll"
          trend={{ pct: ins.monthChangePct, label: 'vs last month' }}
          invertTrend
        />
        <StatCard
          label="Monthly Income"
          value={formatCurrency(ins.monthIncome, symbol)}
          crest="coins"
          tone="emerald"
        />
        <StatCard
          label="Net Savings"
          value={formatCurrency(ins.netMonth, symbol)}
          crest="shield"
          tone={ins.netMonth >= 0 ? 'emerald' : 'crimson'}
          footNote={`${Math.round(ins.savingsRate)}% savings rate`}
        />
      </div>

      {/* Quick actions */}
      <Card corners>
        <div className="card__header">
          <div>
            <h2 className="card__title">Quick add</h2>
            <p className="section-head__sub">
              One tap for the expenses you make most often.
            </p>
          </div>
          <span className="pill pill--gold">
            <Icon name="sparkle" size={13} /> Shortcuts
          </span>
        </div>
        <QuickActions onManage={() => setManageOpen(true)} />
      </Card>

      {/* Insights + category breakdown */}
      <div className="dash-cols">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Card>
            <div className="card__header">
              <h2 className="card__title">Where it went</h2>
              <Link to="/reports">
                <Button variant="ghost" size="sm">
                  Insights <Icon name="chevronRight" size={15} />
                </Button>
              </Link>
            </div>
            {ins.categoryTotals.length > 0 ? (
              <div className="donut-wrap">
                <div style={{ position: 'relative', height: 220 }}>
                  <CategoryDonut
                    data={ins.categoryTotals}
                    centerLabel="This month"
                    centerValue={formatCurrency(ins.spentMonth, symbol, { compact: true })}
                  />
                </div>
                <CategoryLegend data={ins.categoryTotals.slice(0, 6)} />
              </div>
            ) : (
              <EmptyState
                title="Nothing spent yet this month."
                text="As you add expenses, they’ll gather here quietly."
                art="chart"
              />
            )}
          </Card>

          <Card>
            <div className="card__header">
              <h2 className="card__title">Recent Activity</h2>
              <Link to="/ledger">
                <Button variant="ghost" size="sm">
                  Full Ledger <Icon name="chevronRight" size={15} />
                </Button>
              </Link>
            </div>
            <TransactionList transactions={recent} grouped={false} compact />
          </Card>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Card variant="stone" corners>
            <div className="card__header">
              <h2 className="card__title">Quiet notes</h2>
              <CrestIcon crest="quill" size={20} className="stat__crest" />
            </div>
            <InsightList narratives={ins.narratives} />
          </Card>

          <Card>
            <div className="card__header">
              <h2 className="card__title">At a glance</h2>
            </div>
            <div className="factoids">
              {factoids.map((f) => (
                <div className="factoid" key={f.label}>
                  <span className="factoid__label">
                    <CrestIcon crest={f.crest} size={17} className="crest" />
                    {f.label}
                  </span>
                  <span className="factoid__value">
                    {f.value}
                    {f.sub && <small>{f.sub}</small>}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Button variant="primary" block onClick={() => openNew('expense')}>
            <Icon name="plus" size={17} /> Add entry
          </Button>
        </div>
      </div>

      <ShortcutManager open={manageOpen} onClose={() => setManageOpen(false)} />
    </div>
  );
}
