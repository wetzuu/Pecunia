import { addDays, format, startOfMonth, subMonths } from 'date-fns';
import type { Transaction, TransactionType } from '@/types';

/** Deterministic-ish pseudo random so the seed feels curated, not chaotic. */
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Merchant {
  title: string;
  categoryId: string;
  min: number;
  max: number;
  method: string;
  weight: number;
}

const MERCHANTS: Merchant[] = [
  { title: 'Groceries', categoryId: 'food', min: 400, max: 2200, method: 'Debit Card', weight: 5 },
  { title: 'Lunch', categoryId: 'food', min: 120, max: 380, method: 'Cash', weight: 7 },
  { title: 'Coffee', categoryId: 'food', min: 90, max: 220, method: 'GCash', weight: 6 },
  { title: 'Jeepney fare', categoryId: 'transport', min: 13, max: 26, method: 'Cash', weight: 8 },
  { title: 'Ride', categoryId: 'transport', min: 120, max: 420, method: 'GCash', weight: 4 },
  { title: 'Fuel', categoryId: 'transport', min: 800, max: 2000, method: 'Credit Card', weight: 2 },
  { title: 'Pharmacy', categoryId: 'health', min: 150, max: 900, method: 'Cash', weight: 2 },
  { title: 'Membership', categoryId: 'subs', min: 149, max: 549, method: 'Credit Card', weight: 2 },
  { title: 'Streaming', categoryId: 'subs', min: 149, max: 399, method: 'Credit Card', weight: 1 },
  { title: 'Electric bill', categoryId: 'bills', min: 1800, max: 3600, method: 'Bank Transfer', weight: 1 },
  { title: 'Water bill', categoryId: 'bills', min: 300, max: 700, method: 'Bank Transfer', weight: 1 },
  { title: 'Shopping', categoryId: 'shopping', min: 500, max: 3800, method: 'Credit Card', weight: 3 },
  { title: 'Cinema', categoryId: 'entertainment', min: 300, max: 1200, method: 'GCash', weight: 2 },
  { title: 'Live music', categoryId: 'entertainment', min: 200, max: 900, method: 'Cash', weight: 2 },
  { title: 'Books', categoryId: 'education', min: 300, max: 1500, method: 'Debit Card', weight: 1 },
  { title: 'Trip fare', categoryId: 'travel', min: 1500, max: 6000, method: 'Credit Card', weight: 1 },
];

function weightedPick(rand: () => number): Merchant {
  const total = MERCHANTS.reduce((s, m) => s + m.weight, 0);
  let r = rand() * total;
  for (const m of MERCHANTS) {
    r -= m.weight;
    if (r <= 0) return m;
  }
  return MERCHANTS[0];
}

/** Generate ~4 months of curated sample data ending today. */
export function generateSeedTransactions(): Transaction[] {
  const rand = mulberry32(20250714);
  const txns: Transaction[] = [];
  const today = new Date();
  const start = startOfMonth(subMonths(today, 3));
  const totalDays = Math.round((today.getTime() - start.getTime()) / 86_400_000);

  let counter = 0;

  // Monthly income — the guild's stipend, first of each month
  for (let m = 3; m >= 0; m--) {
    const monthDate = startOfMonth(subMonths(today, m));
    if (monthDate > today) continue;
    txns.push({
      id: `seed-income-${m}`,
      type: 'income',
      title: 'Salary',
      amount: 45000 + Math.round((rand() - 0.5) * 4000),
      categoryId: 'savings',
      date: format(monthDate, 'yyyy-MM-dd'),
      time: '09:00',
      notes: 'Monthly salary.',
      paymentMethod: 'Bank Transfer',
      recurring: 'monthly',
      createdAt: monthDate.getTime(),
    });
  }

  for (let d = 0; d <= totalDays; d++) {
    const day = addDays(start, d);
    if (day > today) break;
    // 0–4 expenses per day
    const count = Math.floor(rand() * rand() * 5);
    for (let i = 0; i < count; i++) {
      const m = weightedPick(rand);
      const amount = Math.round(m.min + rand() * (m.max - m.min));
      const hour = 7 + Math.floor(rand() * 15);
      const minute = Math.floor(rand() * 60);
      txns.push({
        id: `seed-${counter++}`,
        type: 'expense' as TransactionType,
        title: m.title,
        amount,
        categoryId: m.categoryId,
        date: format(day, 'yyyy-MM-dd'),
        time: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
        paymentMethod: m.method,
        createdAt: day.getTime() + i * 1000,
      });
    }
  }

  return txns.sort((a, b) => b.createdAt - a.createdAt);
}
