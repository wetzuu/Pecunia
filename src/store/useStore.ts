import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Budget,
  Category,
  Settings,
  Shortcut,
  Transaction,
} from '@/types';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PAYMENT_METHODS,
  DEFAULT_SETTINGS,
  DEFAULT_SHORTCUTS,
} from '@/data/defaults';
import { uid } from '@/lib/utils';

interface StoreState {
  transactions: Transaction[];
  categories: Category[];
  shortcuts: Shortcut[];
  budgets: Budget[];
  paymentMethods: string[];
  settings: Settings;
  seeded: boolean;

  // Transactions
  addTransaction: (t: Omit<Transaction, 'id' | 'createdAt'>) => Transaction;
  updateTransaction: (id: string, patch: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;

  // Shortcuts
  addShortcut: (s: Omit<Shortcut, 'id'>) => void;
  updateShortcut: (id: string, patch: Partial<Shortcut>) => void;
  deleteShortcut: (id: string) => void;
  reorderShortcuts: (from: number, to: number) => void;
  fireShortcut: (id: string) => Transaction | null;

  // Categories
  addCategory: (c: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, patch: Partial<Category>) => void;
  deleteCategory: (id: string, reassignTo: string) => void;

  // Budgets
  setBudget: (categoryId: string, limit: number) => void;
  removeBudget: (categoryId: string) => void;

  // Payment methods
  addPaymentMethod: (name: string) => void;
  deletePaymentMethod: (name: string) => void;

  // Settings
  updateSettings: (patch: Partial<Settings>) => void;

  // Data management
  resetAll: () => void;
  clearTransactions: () => void;
  importState: (data: Partial<StoreState>) => void;
}

function nowParts() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      transactions: [],
      categories: DEFAULT_CATEGORIES,
      shortcuts: DEFAULT_SHORTCUTS,
      budgets: [],
      paymentMethods: DEFAULT_PAYMENT_METHODS,
      settings: DEFAULT_SETTINGS,
      seeded: true,

      addTransaction: (t) => {
        const txn: Transaction = { ...t, id: uid('txn'), createdAt: Date.now() };
        set((s) => ({ transactions: [txn, ...s.transactions] }));
        return txn;
      },

      updateTransaction: (id, patch) =>
        set((s) => ({
          transactions: s.transactions.map((t) =>
            t.id === id ? { ...t, ...patch } : t,
          ),
        })),

      deleteTransaction: (id) =>
        set((s) => ({
          transactions: s.transactions.filter((t) => t.id !== id),
        })),

      addShortcut: (sc) =>
        set((s) => ({
          shortcuts: [...s.shortcuts, { ...sc, id: uid('sc') }],
        })),

      updateShortcut: (id, patch) =>
        set((s) => ({
          shortcuts: s.shortcuts.map((sc) =>
            sc.id === id ? { ...sc, ...patch } : sc,
          ),
        })),

      deleteShortcut: (id) =>
        set((s) => ({
          shortcuts: s.shortcuts.filter((sc) => sc.id !== id),
        })),

      reorderShortcuts: (from, to) =>
        set((s) => {
          const next = [...s.shortcuts];
          const [moved] = next.splice(from, 1);
          next.splice(to, 0, moved);
          return { shortcuts: next };
        }),

      fireShortcut: (id) => {
        const sc = get().shortcuts.find((x) => x.id === id);
        if (!sc) return null;
        const { date, time } = nowParts();
        return get().addTransaction({
          type: sc.type,
          title: sc.label,
          amount: sc.amount,
          categoryId: sc.categoryId,
          date,
          time,
          paymentMethod: sc.paymentMethod,
        });
      },

      addCategory: (c) =>
        set((s) => ({ categories: [...s.categories, { ...c, id: uid('cat') }] })),

      updateCategory: (id, patch) =>
        set((s) => ({
          categories: s.categories.map((c) =>
            c.id === id ? { ...c, ...patch } : c,
          ),
        })),

      deleteCategory: (id, reassignTo) =>
        set((s) => ({
          categories: s.categories.filter((c) => c.id !== id),
          transactions: s.transactions.map((t) =>
            t.categoryId === id ? { ...t, categoryId: reassignTo } : t,
          ),
          shortcuts: s.shortcuts.map((sc) =>
            sc.categoryId === id ? { ...sc, categoryId: reassignTo } : sc,
          ),
          budgets: s.budgets.filter((b) => b.categoryId !== id),
        })),

      setBudget: (categoryId, limit) =>
        set((s) => {
          const existing = s.budgets.find((b) => b.categoryId === categoryId);
          if (existing) {
            return {
              budgets: s.budgets.map((b) =>
                b.categoryId === categoryId ? { ...b, limit } : b,
              ),
            };
          }
          return {
            budgets: [...s.budgets, { id: uid('bg'), categoryId, limit }],
          };
        }),

      removeBudget: (categoryId) =>
        set((s) => ({
          budgets: s.budgets.filter((b) => b.categoryId !== categoryId),
        })),

      addPaymentMethod: (name) =>
        set((s) =>
          s.paymentMethods.includes(name)
            ? s
            : { paymentMethods: [...s.paymentMethods, name] },
        ),

      deletePaymentMethod: (name) =>
        set((s) => ({
          paymentMethods: s.paymentMethods.filter((m) => m !== name),
        })),

      updateSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),

      resetAll: () =>
        set({
          transactions: [],
          categories: DEFAULT_CATEGORIES,
          shortcuts: DEFAULT_SHORTCUTS,
          budgets: [],
          paymentMethods: DEFAULT_PAYMENT_METHODS,
          settings: DEFAULT_SETTINGS,
          seeded: true,
        }),

      clearTransactions: () => set({ transactions: [] }),

      importState: (data) => set((s) => ({ ...s, ...data })),
    }),
    {
      name: 'pecunia-store',
      version: 2,
      /**
       * v1 → v2: categories and shortcuts carried a `crest` naming a
       * heraldic glyph; they now carry an `icon` naming the thing the
       * category is about. The stored value is moved across as-is —
       * CategoryIcon still recognises every old name — so nobody's
       * categories lose their mark on the way.
       */
      migrate: (persisted, version) => {
        if (version >= 2) return persisted as StoreState;
        const s = persisted as Record<string, unknown>;
        const carry = <T extends Record<string, unknown>>(list: unknown) =>
          Array.isArray(list)
            ? list.map((item: T) =>
                'crest' in item && !('icon' in item)
                  ? { ...item, icon: item.crest }
                  : item,
              )
            : list;
        return {
          ...s,
          categories: carry(s.categories),
          shortcuts: carry(s.shortcuts),
        } as StoreState;
      },
    },
  ),
);
