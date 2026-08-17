import { useMemo } from 'react';
import { PageLayout, PageSection, PageWithAside, PageStack } from '@/components/layout/PageLayout';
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
import { useFinanceStore } from '@/store/useFinanceStore';
import { useInsights } from '@/hooks/useInsights';
import { buildWeekdayComparison } from '@/lib/insights';
import { formatCurrency } from '@/lib/format';

export function Reports() {
  const transactions = useFinanceStore((s) => s.transactions);
  const symbol = useFinanceStore((s) => s.settings.currencySymbol);
  const ins = useInsights();

  const weekday = useMemo(
    () => buildWeekdayComparison(transactions, new Date()),
    [transactions],
  );

  const yearTrend = ins.monthlyTrend;

  if (transactions.length === 0) {
    return (
      <PageLayout note="Spending trends and this month in detail.">
        <EmptyState
          title="No data to report yet"
          text="Add a few transactions and charts will appear here."
          art="chart"
        />
      </PageLayout>
    );
  }

  return (
    <PageLayout note="Spending trends and this month in detail.">
      <PageStack>
        <div className="totals">
          <div className="totals__cell">
            <div className="totals__label">Spent this month</div>
            <div className="totals__value">
              {formatCurrency(ins.spentMonth, symbol)}
            </div>
          </div>
          <div className="totals__cell">
            <div className="totals__label">Spent this year</div>
            <div className="totals__value">
              {formatCurrency(ins.spentYear, symbol)}
            </div>
          </div>
          <div className="totals__cell">
            <div className="totals__label">Daily average</div>
            <div className="totals__value">
              {formatCurrency(ins.avgDaily, symbol)}
            </div>
          </div>
          <div className="totals__cell">
            <div className="totals__label">Savings rate</div>
            <div className="totals__value" style={{ color: 'var(--forest)' }}>
              {Math.round(ins.savingsRate)}%
            </div>
          </div>
        </div>

        <PageWithAside
          aside={
            <>
              <PageSection title="Spending by category" note="This month.">
                {ins.categoryTotals.length > 0 ? (
                  <div className="plate">
                    <div style={{ position: 'relative', height: 176 }}>
                      <CategoryDonut
                        data={ins.categoryTotals}
                        centerLabel="This month"
                        centerValue={formatCurrency(ins.spentMonth, symbol, {
                          compact: true,
                        })}
                      />
                    </div>
                    <CategoryLegend data={ins.categoryTotals} />
                  </div>
                ) : (
                  <EmptyState title="No spending this month" art="chart" />
                )}
              </PageSection>

              <PageSection title="Top categories" note="This month, highest first.">
                {ins.categoryTotals.length > 0 ? (
                  <div className="rank-list">
                    {ins.categoryTotals.slice(0, 6).map((c) => (
                      <div key={c.categoryId}>
                        <div className="rank__head">
                          <span className="rank__name">{c.name}</span>
                          <span className="rank__val">
                            {formatCurrency(c.total, symbol)}{' '}
                            <span>· {Math.round(c.share)}%</span>
                          </span>
                        </div>
                        <div className="rank__bar">
                          <div
                            className="rank__fill"
                            style={{
                              transform: `scaleX(${c.share / 100})`,
                              background: c.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState title="No categories to rank yet" art="chart" />
                )}
              </PageSection>

              <PageSection title="This week vs last week" note="By day.">
                <div className="chart-body">
                  <WeekdayComparisonChart data={weekday} />
                </div>
              </PageSection>
            </>
          }
        >
          <PageSection
            title="Monthly spending"
            note="Last 12 months."
          >
            <div className="chart-body">
              <SpendingTrendChart data={yearTrend} />
            </div>
          </PageSection>

          <PageSection
            title="Income vs expenses"
            note="Last 12 months."
          >
            <div className="chart-body">
              <IncomeExpenseChart data={yearTrend} />
            </div>
          </PageSection>

          <PageSection
            title="Net savings"
            note="Income minus expenses, by month."
          >
            <div className="chart-body">
              <YearlyNetChart data={yearTrend} />
            </div>
          </PageSection>

          <PageSection title="Daily spending" note="This month.">
            <div className="chart-body">
              <DailySpendingChart data={ins.dailyTotals} />
            </div>
          </PageSection>
        </PageWithAside>
      </PageStack>
    </PageLayout>
  );
}
