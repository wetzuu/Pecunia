import { useMemo } from 'react';
import { useFinanceStore } from '@/store/useFinanceStore';
import { buildInsights } from '@/lib/insights';
import type { Category } from '@/types';

export function useInsights() {
  const transactions = useFinanceStore((s) => s.transactions);
  const categories = useFinanceStore((s) => s.categories);
  return useMemo(
    () => buildInsights(transactions, categories),
    [transactions, categories],
  );
}

export function useCategoryMap(): Map<string, Category> {
  const categories = useFinanceStore((s) => s.categories);
  return useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
}
