import { useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  CategoryDonut,
  DailySpendingChart,
  IncomeExpenseChart,
  SpendingTrendChart,
  WeekdayComparisonChart,
  YearlyNetChart,
} from '@/components/charts/Charts';
import { CategoryLegend } from '@/components/charts/CategoryLegend';
import { useStore } from '@/store/useStore';
import { useInsights } from '@/hooks/useInsights';
import { buildWeekdayComparison } from '@/lib/insights';
import { formatCurrency } from '@/lib/format';

export function Reports() {
  const transactions = useStore((s) => s.transactions);
  const symbol = useStore((s) => s.settings.currencySymbol);
  const ins = useInsights();

  const weekday = useMemo(
    () => buildWeekdayComparison(transactions, new Date()),
    [transactions],
  );

  const yearTrend = ins.monthlyTrend;
  const hasData = transactions.length > 0;

  if (!hasData) {
    return (
      <div className="page">
        <Card>
          <EmptyState
            title="No records to chart yet."
            text="Add a few entries and your trends will slowly take shape here."
            art="chart"
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="report-strip">
        <div className="report-strip__cell">
          <div className="report-strip__label">Spent This Month</div>
          <div className="report-strip__value">{formatCurrency(ins.spentMonth, symbol)}</div>
        </div>
        <div className="report-strip__cell">
          <div className="report-strip__label">Spent This Year</div>
          <div className="report-strip__value">{formatCurrency(ins.spentYear, symbol)}</div>
        </div>
        <div className="report-strip__cell">
          <div className="report-strip__label">Avg. Daily Spend</div>
          <div className="report-strip__value">{formatCurrency(ins.avgDaily, symbol)}</div>
        </div>
        <div className="report-strip__cell">
          <div className="report-strip__label">Savings Rate</div>
          <div className="report-strip__value" style={{ color: 'var(--emerald)' }}>
            {Math.round(ins.savingsRate)}%
          </div>
        </div>
      </div>

      <div className="chart-grid chart-grid--wide">
        <Card>
          <div className="card__header">
            <div>
              <h2 className="card__title">Monthly Spending Trend</h2>
              <p className="section-head__sub">Spending across the past twelve months.</p>
            </div>
          </div>
          <div className="chart-card__body">
            <SpendingTrendChart data={yearTrend} />
          </div>
        </Card>
      </div>

      <div className="chart-grid">
        <Card>
          <div className="card__header">
            <h2 className="card__title">Category Breakdown</h2>
          </div>
          {ins.categoryTotals.length > 0 ? (
            <div className="donut-wrap">
              <div style={{ position: 'relative', height: 230 }}>
                <CategoryDonut
                  data={ins.categoryTotals}
                  centerLabel="This month"
                  centerValue={formatCurrency(ins.spentMonth, symbol, { compact: true })}
                />
              </div>
              <CategoryLegend data={ins.categoryTotals} />
            </div>
          ) : (
            <EmptyState title="No spending this month." art="chart" />
          )}
        </Card>

        <Card>
          <div className="card__header">
            <h2 className="card__title">Income vs Expenses</h2>
          </div>
          <div className="chart-card__body">
            <IncomeExpenseChart data={yearTrend} />
          </div>
        </Card>

        <Card>
          <div className="card__header">
            <h2 className="card__title">Daily Spending</h2>
            <span className="section-head__sub">This month</span>
          </div>
          <div className="chart-card__body">
            <DailySpendingChart data={ins.dailyTotals} />
          </div>
        </Card>

        <Card>
          <div className="card__header">
            <h2 className="card__title">Weekly Comparison</h2>
            <span className="section-head__sub">This week vs last</span>
          </div>
          <div className="chart-card__body">
            <WeekdayComparisonChart data={weekday} />
          </div>
        </Card>
      </div>

      <div className="chart-grid chart-grid--wide">
        <Card>
          <div className="card__header">
            <div>
              <h2 className="card__title">Yearly Overview</h2>
              <p className="section-head__sub">Net saved each month, income less expenses.</p>
            </div>
          </div>
          <div className="chart-card__body">
            <YearlyNetChart data={yearTrend} />
          </div>
        </Card>
      </div>

      <Card>
        <div className="card__header">
          <h2 className="card__title">Top Categories</h2>
          <span className="section-head__sub">This month</span>
        </div>
        {ins.categoryTotals.length > 0 ? (
          <div className="budget-list">
            {ins.categoryTotals.slice(0, 6).map((c) => (
              <div key={c.categoryId} style={{ display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: 'var(--ink-soft)' }}>{c.name}</span>
                  <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                    {formatCurrency(c.total, symbol)}{' '}
                    <span className="muted" style={{ fontWeight: 400 }}>
                      · {Math.round(c.share)}%
                    </span>
                  </span>
                </div>
                <div className="bar">
                  <div
                    className="bar__fill"
                    style={{ width: `${c.share}%`, background: c.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="No categories to rank yet." art="chart" />
        )}
      </Card>
    </div>
  );
}
