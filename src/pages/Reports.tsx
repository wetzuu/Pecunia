import { useMemo } from 'react';
import { Spread } from '@/components/book/Spread';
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
      <Spread
        note="figures for the year"
        left={
          <div className="page">
            <p className="opening__note">
              Once a few entries are noted, the year will begin to take
              shape on these pages.
            </p>
          </div>
        }
        right={
          <div className="page">
            <Card>
              <EmptyState
                title="The report has no figures yet."
                text="Record a few entries and the charts will follow."
                art="chart"
              />
            </Card>
          </div>
        }
      />
    );
  }

  /* ---------------- verso: the year, in trend ---------------- */
  const left = (
    <div className="page">
      <div className="report-strip">
        <div className="report-strip__cell">
          <div className="report-strip__label">Paid out, month</div>
          <div className="report-strip__value">{formatCurrency(ins.spentMonth, symbol)}</div>
        </div>
        <div className="report-strip__cell">
          <div className="report-strip__label">Paid out, year</div>
          <div className="report-strip__value">{formatCurrency(ins.spentYear, symbol)}</div>
        </div>
      </div>
      <div className="report-strip" style={{ borderTop: 'none' }}>
        <div className="report-strip__cell">
          <div className="report-strip__label">Daily average</div>
          <div className="report-strip__value">{formatCurrency(ins.avgDaily, symbol)}</div>
        </div>
        <div className="report-strip__cell">
          <div className="report-strip__label">Kept back</div>
          <div className="report-strip__value" style={{ color: 'var(--emerald)' }}>
            {Math.round(ins.savingsRate)}%
          </div>
        </div>
      </div>

      <Card>
        <div className="card__header">
          <div>
            <h2 className="card__title">Twelve months of outgoings</h2>
            <p className="section-head__sub">What has left the account, month by month.</p>
          </div>
        </div>
        <div className="chart-card__body">
          <SpendingTrendChart data={yearTrend} />
        </div>
      </Card>

      <Card>
        <div className="card__header">
          <h2 className="card__title">Received against paid out</h2>
        </div>
        <div className="chart-card__body">
          <IncomeExpenseChart data={yearTrend} />
        </div>
      </Card>

      <Card>
        <div className="card__header">
          <div>
            <h2 className="card__title">What was kept</h2>
            <p className="section-head__sub">Received less paid out, month by month.</p>
          </div>
        </div>
        <div className="chart-card__body">
          <YearlyNetChart data={yearTrend} />
        </div>
      </Card>
    </div>
  );

  /* ---------------- recto: this month, in detail ---------------- */
  const right = (
    <div className="page">
      <Card>
        <div className="card__header">
          <h2 className="card__title">Proportions of the month</h2>
        </div>
        {ins.categoryTotals.length > 0 ? (
          <div className="donut-wrap donut-wrap--narrow">
            <div style={{ position: 'relative', height: 190 }}>
              <CategoryDonut
                data={ins.categoryTotals}
                centerLabel="This month"
                centerValue={formatCurrency(ins.spentMonth, symbol, { compact: true })}
              />
            </div>
            <CategoryLegend data={ins.categoryTotals} />
          </div>
        ) : (
          <EmptyState title="Nothing paid out this month." art="chart" />
        )}
      </Card>

      <Card>
        <div className="card__header">
          <h2 className="card__title">Day by day</h2>
          <span className="section-head__sub">This month</span>
        </div>
        <div className="chart-card__body">
          <DailySpendingChart data={ins.dailyTotals} />
        </div>
      </Card>

      <Card>
        <div className="card__header">
          <h2 className="card__title">This week, and the week before</h2>
          <span className="section-head__sub">Compared</span>
        </div>
        <div className="chart-card__body">
          <WeekdayComparisonChart data={weekday} />
        </div>
      </Card>

      <Card>
        <div className="card__header">
          <h2 className="card__title">Heaviest sections</h2>
          <span className="section-head__sub">This month</span>
        </div>
        {ins.categoryTotals.length > 0 ? (
          <div className="rank-list">
            {ins.categoryTotals.slice(0, 6).map((c) => (
              <div className="rank" key={c.categoryId}>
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
                    /* scaled rather than widened: see .rank__fill */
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
          <EmptyState title="No sections to rank yet." art="chart" />
        )}
      </Card>
    </div>
  );

  return <Spread note="figures for the year" left={left} right={right} />;
}
