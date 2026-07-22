import { useMemo } from 'react';
import { useStore } from '@/store/useStore';
import { buildInsights } from '@/lib/insights';
import type { Category } from '@/types';

export function useInsights() {
  const transactions = useStore((s) => s.transactions);
  const categories = useStore((s) => s.categories);
  return useMemo(
    () => buildInsights(transactions, categories),
    [transactions, categories],
  );
}

export function useCategoryMap(): Map<string, Category> {
  const categories = useStore((s) => s.categories);
  return useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
}
