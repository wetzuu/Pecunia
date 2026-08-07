import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isWithinInterval,
  parseISO,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subMonths,
} from 'date-fns';
import type { Category, Transaction } from '@/types';
import { sumBy } from './utils';

export interface CategoryTotal {
  categoryId: string;
  name: string;
  color: string;
  total: number;
  count: number;
  share: number; // 0-100
}

export interface DayTotal {
  date: string; // yyyy-MM-dd
  label: string;
  total: number;
}

export interface MonthTotal {
  key: string; // yyyy-MM
  label: string;
  expense: number;
  income: number;
  net: number;
}

export interface Narrative {
  id: string;
  tone: 'gold' | 'emerald' | 'crimson' | 'neutral';
  text: string;
}

const isExpense = (t: Transaction) => t.type === 'expense';
const isIncome = (t: Transaction) => t.type === 'income';

function within(t: Transaction, start: Date, end: Date) {
  return isWithinInterval(parseISO(t.date), { start, end });
}

/** The full computed report for a set of transactions, relative to `now`. */
export function buildInsights(
  transactions: Transaction[],
  categories: Category[],
  now = new Date(),
) {
  const catMap = new Map(categories.map((c) => [c.id, c]));
  const expenses = transactions.filter(isExpense);
  const incomes = transactions.filter(isIncome);

  const todayKey = format(now, 'yyyy-MM-dd');
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const yearStart = startOfYear(now);

  const spentToday = sumBy(
    expenses.filter((t) => t.date === todayKey),
    (t) => t.amount,
  );
  const spentWeek = sumBy(
    expenses.filter((t) => within(t, weekStart, weekEnd)),
    (t) => t.amount,
  );
  const monthExpenses = expenses.filter((t) => within(t, monthStart, monthEnd));
  const spentMonth = sumBy(monthExpenses, (t) => t.amount);
  const spentYear = sumBy(
    expenses.filter((t) => within(t, yearStart, now)),
    (t) => t.amount,
  );

  const monthIncome = sumBy(
    incomes.filter((t) => within(t, monthStart, monthEnd)),
    (t) => t.amount,
  );

  // Lifetime balance (all income - all expense)
  const totalIncome = sumBy(incomes, (t) => t.amount);
  const totalExpense = sumBy(expenses, (t) => t.amount);
  const balance = totalIncome - totalExpense;

  const netMonth = monthIncome - spentMonth;
  const savingsRate = monthIncome > 0 ? (netMonth / monthIncome) * 100 : 0;

  // Previous month for comparisons
  const prevMonthStart = startOfMonth(subMonths(now, 1));
  const prevMonthEnd = endOfMonth(subMonths(now, 1));
  const prevMonthExpenses = expenses.filter((t) =>
    within(t, prevMonthStart, prevMonthEnd),
  );
  const spentPrevMonth = sumBy(prevMonthExpenses, (t) => t.amount);
  const monthChangePct =
    spentPrevMonth > 0
      ? ((spentMonth - spentPrevMonth) / spentPrevMonth) * 100
      : 0;

  // Category breakdown (current month)
  const categoryTotals = buildCategoryTotals(monthExpenses, catMap);

  // Largest / smallest single expense (current month)
  const sortedByAmount = [...monthExpenses].sort((a, b) => b.amount - a.amount);
  const largestExpense = sortedByAmount[0] ?? null;
  const smallestExpense = sortedByAmount[sortedByAmount.length - 1] ?? null;

  // Daily totals across current month
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const dailyTotals: DayTotal[] = monthDays.map((d) => {
    const key = format(d, 'yyyy-MM-dd');
    const total = sumBy(
      monthExpenses.filter((t) => t.date === key),
      (t) => t.amount,
    );
    return { date: key, label: format(d, 'd'), total };
  });

  const daysElapsed = Math.max(
    1,
    Math.min(now.getDate(), monthDays.length),
  );
  const avgDaily = spentMonth / daysElapsed;

  // Most expensive day this month
  const activeDailies = dailyTotals.filter((d) => d.total > 0);
  const mostExpensiveDay =
    activeDailies.length > 0
      ? activeDailies.reduce((a, b) => (b.total > a.total ? b : a))
      : null;

  const avgTransaction =
    monthExpenses.length > 0 ? spentMonth / monthExpenses.length : 0;

  // 12-month trend (income vs expense)
  const monthlyTrend = buildMonthlyTrend(transactions, now, 12);

  const highestSpendingMonth =
    monthlyTrend.length > 0
      ? monthlyTrend.reduce((a, b) => (b.expense > a.expense ? b : a))
      : null;

  // Most purchased category (by count, current month)
  const mostPurchased =
    categoryTotals.length > 0
      ? [...categoryTotals].sort((a, b) => b.count - a.count)[0]
      : null;
  const topCategory = categoryTotals[0] ?? null;

  const narratives = buildNarratives({
    topCategory,
    monthChangePct,
    categoryTotals,
    prevMonthExpenses,
    monthExpenses,
    savingsRate,
    catMap,
    spentMonth,
  });

  return {
    balance,
    spentToday,
    spentWeek,
    spentMonth,
    spentYear,
    monthIncome,
    netMonth,
    savingsRate,
    totalIncome,
    totalExpense,
    monthChangePct,
    spentPrevMonth,
    categoryTotals,
    largestExpense,
    smallestExpense,
    dailyTotals,
    avgDaily,
    avgTransaction,
    mostExpensiveDay,
    highestSpendingMonth,
    monthlyTrend,
    mostPurchased,
    topCategory,
    narratives,
    monthTxnCount: monthExpenses.length,
  };
}

export type Insights = ReturnType<typeof buildInsights>;

export function buildCategoryTotals(
  expenses: Transaction[],
  catMap: Map<string, Category>,
): CategoryTotal[] {
  const totals = new Map<string, { total: number; count: number }>();
  for (const t of expenses) {
    const entry = totals.get(t.categoryId) ?? { total: 0, count: 0 };
    entry.total += t.amount;
    entry.count += 1;
    totals.set(t.categoryId, entry);
  }
  const grand = sumBy([...totals.values()], (v) => v.total) || 1;
  return [...totals.entries()]
    .map(([categoryId, v]) => {
      const cat = catMap.get(categoryId);
      return {
        categoryId,
        name: cat?.name ?? 'Unknown',
        color: cat?.color ?? '#8a6f45',
        total: v.total,
        count: v.count,
        share: (v.total / grand) * 100,
      };
    })
    .sort((a, b) => b.total - a.total);
}

export function buildMonthlyTrend(
  transactions: Transaction[],
  now: Date,
  months: number,
): MonthTotal[] {
  const result: MonthTotal[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = subMonths(now, i);
    const key = format(d, 'yyyy-MM');
    const inMonth = transactions.filter((t) =>
      isSameMonth(parseISO(t.date), d),
    );
    const expense = sumBy(
      inMonth.filter(isExpense),
      (t) => t.amount,
    );
    const income = sumBy(inMonth.filter(isIncome), (t) => t.amount);
    result.push({
      key,
      label: format(d, 'MMM'),
      expense,
      income,
      net: income - expense,
    });
  }
  return result;
}

/** Weekly comparison: spend per weekday for current vs previous week. */
export function buildWeekdayComparison(
  transactions: Transaction[],
  now: Date,
) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const thisWeekStart = startOfWeek(now, { weekStartsOn: 1 });
  const lastWeekStart = startOfWeek(subMonths(now, 0), { weekStartsOn: 1 });
  void lastWeekStart;
  const prevWeekStart = startOfWeek(
    new Date(thisWeekStart.getTime() - 7 * 86_400_000),
    { weekStartsOn: 1 },
  );

  const expenses = transactions.filter(isExpense);
  return days.map((label, idx) => {
    const thisDay = new Date(thisWeekStart.getTime() + idx * 86_400_000);
    const prevDay = new Date(prevWeekStart.getTime() + idx * 86_400_000);
    const thisKey = format(thisDay, 'yyyy-MM-dd');
    const prevKey = format(prevDay, 'yyyy-MM-dd');
    return {
      label,
      current: sumBy(
        expenses.filter((t) => t.date === thisKey),
        (t) => t.amount,
      ),
      previous: sumBy(
        expenses.filter((t) => t.date === prevKey),
        (t) => t.amount,
      ),
    };
  });
}

interface NarrativeInput {
  topCategory: CategoryTotal | null;
  monthChangePct: number;
  categoryTotals: CategoryTotal[];
  prevMonthExpenses: Transaction[];
  monthExpenses: Transaction[];
  savingsRate: number;
  catMap: Map<string, Category>;
  spentMonth: number;
}

function buildNarratives(input: NarrativeInput): Narrative[] {
  const out: Narrative[] = [];
  const {
    topCategory,
    monthChangePct,
    categoryTotals,
    prevMonthExpenses,
    savingsRate,
  } = input;

  if (topCategory) {
    out.push({
      id: 'top-cat',
      tone: 'gold',
      text: `${topCategory.name} is your largest category this month, at ${Math.round(
        topCategory.share,
      )}% of total spending.`,
    });
  }

  if (Math.abs(monthChangePct) >= 1 && input.spentMonth > 0) {
    const less = monthChangePct < 0;
    out.push({
      id: 'month-change',
      tone: less ? 'emerald' : 'crimson',
      text: `You have spent ${Math.abs(Math.round(monthChangePct))}% ${
        less ? 'less' : 'more'
      } than at the same point last month.`,
    });
  }

  // Category trend vs previous month
  if (prevMonthExpenses.length > 0 && categoryTotals.length > 0) {
    const prevByCat = new Map<string, number>();
    for (const t of prevMonthExpenses) {
      prevByCat.set(t.categoryId, (prevByCat.get(t.categoryId) ?? 0) + t.amount);
    }
    let biggestMover: { name: string; pct: number } | null = null;
    for (const ct of categoryTotals) {
      const prev = prevByCat.get(ct.categoryId) ?? 0;
      if (prev <= 0) continue;
      const pct = ((ct.total - prev) / prev) * 100;
      if (
        Math.abs(pct) >= 15 &&
        (!biggestMover || Math.abs(pct) > Math.abs(biggestMover.pct))
      ) {
        biggestMover = { name: ct.name, pct };
      }
    }
    if (biggestMover) {
      const up = biggestMover.pct > 0;
      out.push({
        id: 'cat-move',
        tone: up ? 'crimson' : 'emerald',
        text: `${biggestMover.name} spending is ${up ? 'up' : 'down'} ${Math.abs(
          Math.round(biggestMover.pct),
        )}% on last month.`,
      });
    }
  }

  if (savingsRate > 0) {
    out.push({
      id: 'savings',
      tone: savingsRate >= 20 ? 'emerald' : 'neutral',
      text:
        savingsRate >= 20
          ? `You have kept ${Math.round(
              savingsRate,
            )}% of your income this month, ahead of your target.`
          : `You have kept ${Math.round(
              savingsRate,
            )}% of your income this month.`,
    });
  }

  if (out.length === 0) {
    out.push({
      id: 'empty',
      tone: 'neutral',
      text: 'Not enough activity yet to draw any conclusions.',
    });
  }

  return out;
}
