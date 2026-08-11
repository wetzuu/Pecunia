import { create } from 'zustand';
import type { Transaction } from '@/types';

interface EditorState {
  open: boolean;

  editing: Transaction | null;

  defaultType: 'expense' | 'income';
  openNew: (type?: 'expense' | 'income') => void;
  openEdit: (t: Transaction) => void;
  close: () => void;
}

export const useEditor = create<EditorState>((set) => ({
  open: false,
  editing: null,
  defaultType: 'expense',
  openNew: (type = 'expense') =>
    set({ open: true, editing: null, defaultType: type }),
  openEdit: (t) => set({ open: true, editing: t }),
  close: () => set({ open: false, editing: null }),
}));
