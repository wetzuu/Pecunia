import { useMemo, useState } from 'react';
import { addDays, addMonths, addWeeks, addYears, format, isBefore, parseISO } from 'date-fns';
import { Sheet, Section, WithAside, Stack } from '@/components/desk/Sheet';
import { Button } from '@/components/ui/Button';
import { Icon, ICON } from '@/components/ui/Icon';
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
import { clamp } from '@/lib/utils';
import type { Transaction } from '@/types';

/** When a repeating entry is next expected, counting on from its last. */
function nextOccurrence(t: Transaction, from: Date): Date | null {
  if (!t.recurring) return null;
  const step =
    t.recurring === 'weekly'
      ? (d: Date) => addWeeks(d, 1)
      : t.recurring === 'monthly'
        ? (d: Date) => addMonths(d, 1)
        : (d: Date) => addYears(d, 1);
  let due = parseISO(t.date);
  /* wind forward from the entry as recorded until it lands ahead of
     today; capped so a very old entry cannot spin */
  for (let i = 0; i < 400 && isBefore(due, from); i += 1) due = step(due);
  return isBefore(due, from) ? null : due;
}

/**
 * The summary page: the balance at the head, recent activity down the
 * main column, and insights, budgets and upcoming transactions beside
 * it.
 */
export function TreasuryHall() {
  const symbol = useStore((s) => s.settings.currencySymbol);
  const transactions = useStore((s) => s.transactions);
  const categories = useStore((s) => s.categories);
  const budgets = useStore((s) => s.budgets);
  const openNew = useEditor((s) => s.openNew);
  const ins = useInsights();
  const [manageOpen, setManageOpen] = useState(false);

  const recent = transactions.slice(0, 6);
  const today = new Date();

  /* ---- recurring transactions falling due soon ---- */
  const upcoming = useMemo(() => {
    const horizon = addDays(today, 45);
    const seen = new Set<string>();
    return transactions
      .filter((t) => t.recurring)
      .map((t) => ({ txn: t, due: nextOccurrence(t, today) }))
      .filter(
        (u): u is { txn: Transaction; due: Date } =>
          u.due !== null && isBefore(u.due, horizon),
      )
      .filter((u) => {
        /* one line per recurring transaction, not one per past instance */
        const key = u.txn.title + u.txn.amount;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => a.due.getTime() - b.due.getTime())
      .slice(0, 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions]);

  /* ---- how this month stands against each budget ---- */
  const plans = useMemo(() => {
    return budgets
      .map((b) => {
        const cat = categories.find((c) => c.id === b.categoryId);
        const spent = ins.categoryTotals.find(
          (c) => c.categoryId === b.categoryId,
        )?.total ?? 0;
        return {
          id: b.id,
          name: cat?.name ?? 'Unfiled',
          spent,
          limit: b.limit,
          pct: b.limit > 0 ? (spent / b.limit) * 100 : 0,
        };
      })
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 4);
  }, [budgets, categories, ins.categoryTotals]);

  const glance = [
    {
      label: 'Largest expense',
      value: ins.largestExpense
        ? formatCurrency(ins.largestExpense.amount, symbol)
        : '—',
      sub: ins.largestExpense?.title,
    },
    {
      label: 'Daily average',
      value: formatCurrency(ins.avgDaily, symbol),
      sub: 'this month',
    },
    {
      label: 'Average transaction',
      value: formatCurrency(ins.avgTransaction, symbol),
      sub: `${ins.monthTxnCount} transactions`,
    },
    {
      label: 'Highest spending day',
      value: ins.mostExpensiveDay
        ? formatCurrency(ins.mostExpensiveDay.total, symbol)
        : '—',
      sub: ins.mostExpensiveDay
        ? formatDate(ins.mostExpensiveDay.date, 'MMMM d')
        : undefined,
    },
  ];

  return (
    <>
      <Sheet
        note="A summary of your finances today."
        actions={
          <Button variant="primary" onClick={() => openNew('expense')}>
            <Icon name="plus" size={ICON.sm} /> Add transaction
          </Button>
        }
      >
        <Stack>
          {/* ---- balance, savings, income ---- */}
          <div className="headline">
            <div>
              <span className="headline__label">Current balance</span>
              <span className="headline__figure">
                {formatCurrency(ins.balance, symbol)}
              </span>
              <p className="headline__note">
                As of {format(today, 'd MMMM yyyy')}.
              </p>
            </div>
            <div className="headline__pair">
              <div className="headline__item">
                <span className="label">Net savings</span>
                <span
                  className={
                    ins.netMonth >= 0
                      ? 'headline__value headline__value--forest'
                      : 'headline__value headline__value--burgundy'
                  }
                >
                  {formatCurrency(ins.netMonth, symbol)}
                </span>
                <span className="headline__sub">
                  {Math.round(ins.savingsRate)}% of income kept
                </span>
              </div>
              <div className="headline__item">
                <span className="label">Income</span>
                <span className="headline__value headline__value--forest">
                  {formatCurrency(ins.monthIncome, symbol)}
                </span>
                <span className="headline__sub">this month</span>
              </div>
            </div>
          </div>

          {/* ---- spending at a glance ---- */}
          <div className="figures">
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
              label="Transactions"
              value={String(ins.monthTxnCount)}
              footNote="this month"
            />
          </div>

          <WithAside
            aside={
              <>
                {/* ---- insights ---- */}
                {ins.narratives.length > 0 && (
                  <div className="memo">
                    <div className="memo__head">
                      <h2 className="memo__title">Insights</h2>
                      <span className="label">This month</span>
                    </div>
                    <InsightList narratives={ins.narratives} />
                  </div>
                )}

                {/* ---- budgets ---- */}
                <Section
                  title="Budget progress"
                  note={plans.length > 0 ? 'This month, against your limits.' : undefined}
                >
                  {plans.length === 0 ? (
                    <EmptyState
                      title="No budgets set"
                      text="Set a monthly limit for a category to track it here."
                      art="budget"
                    />
                  ) : (
                    <div className="plan-list">
                      {plans.map((p) => {
                        const state =
                          p.pct > 100 ? 'over' : p.pct > 80 ? 'warn' : 'ok';
                        return (
                          <div className="plan" key={p.id}>
                            <div className="plan__head">
                              <div className="plan__ident">
                                <div>
                                  <div className="plan__name">{p.name}</div>
                                </div>
                              </div>
                              <div className="plan__right">
                                <div className="plan__figures">
                                  <div className="plan__spent">
                                    {formatCurrency(p.spent, symbol)}
                                  </div>
                                  <div className="plan__limit">
                                    of {formatCurrency(p.limit, symbol)}
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div
                              className="meter"
                              role="progressbar"
                              aria-valuenow={Math.round(p.pct)}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-label={`${p.name} budget used`}
                            >
                              <div
                                className="meter__fill"
                                data-state={state}
                                style={{
                                  transform: `scaleX(${clamp(p.pct, 0, 100) / 100})`,
                                }}
                              />
                              <div className="meter__ticks" aria-hidden="true" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Section>

                {/* ---- upcoming ---- */}
                <Section
                  title="Upcoming"
                  note="Recurring transactions due soon."
                >
                  {upcoming.length === 0 ? (
                    <EmptyState
                      title="Nothing upcoming"
                      text="Transactions marked as recurring appear here when they are due."
                      art="transactions"
                    />
                  ) : (
                    <div className="due-list">
                      {upcoming.map(({ txn, due }) => (
                        <div className="due" key={txn.id}>
                          <span className="due__when">
                            <span className="due__day">{format(due, 'd')}</span>
                            <span className="due__mon">
                              {format(due, 'MMM')}
                            </span>
                          </span>
                          <span>
                            <span className="due__title">{txn.title}</span>
                            <span className="due__meta">
                              {txn.recurring} · {txn.paymentMethod}
                            </span>
                          </span>
                          <span className="due__amount">
                            {formatCurrency(txn.amount, symbol)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </Section>
              </>
            }
          >
            {/* ---- quick add ----
                 Placed first in the main column: it is the fastest
                 path to recording something, so it sits above even
                 recent activity rather than being found further down
                 the page. */}
            <Section
              title="Quick add"
              note="Add common transactions in one click."
            >
              <QuickActions onManage={() => setManageOpen(true)} />
            </Section>

            {/* ---- recent transactions ---- */}
            <Section
              title="Recent transactions"
              note="Your latest activity."
              actions={
                <Button size="sm" onClick={() => openNew('expense')}>
                  <Icon name="plus" size={ICON.sm} /> Add
                </Button>
              }
            >
              <TransactionList
                transactions={recent}
                grouped={false}
                compact
                emptyTitle="No transactions yet"
                emptyText="Add your first transaction to get started."
              />
            </Section>

            {/* ---- spending by category ---- */}
            <Section title="Spending by category" note="This month.">
              {ins.categoryTotals.length > 0 ? (
                <div className="plate">
                  <div style={{ position: 'relative', height: 178 }}>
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
                  title="No spending this month"
                  text="A breakdown appears here once transactions are recorded."
                  art="chart"
                />
              )}
            </Section>

            {/* ---- statistics ---- */}
            <Section title="Statistics" note="This month.">
              <div className="index-lines">
                {glance.map((f) => (
                  <div className="index-line" key={f.label}>
                    <span className="index-line__label">{f.label}</span>
                    <span className="index-line__leader" aria-hidden="true" />
                    <span className="index-line__value">
                      {f.value}
                      {f.sub && <small>{f.sub}</small>}
                    </span>
                  </div>
                ))}
              </div>
            </Section>
          </WithAside>
        </Stack>
      </Sheet>

      <ShortcutManager open={manageOpen} onClose={() => setManageOpen(false)} />
    </>
  );
}
