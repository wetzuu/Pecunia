import type { Category, PaymentMethod, Settings, Shortcut } from '@/types';

/* The categories a new ledger starts with, each with the icon for the
   thing it covers and one printed ink for charts. */
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food', icon: 'food', color: '#6b4f3a', system: true },
  { id: 'transport', name: 'Transport', icon: 'transport', color: '#33465b', system: true },
  { id: 'shopping', name: 'Shopping', icon: 'shopping', color: '#96682c', system: true },
  { id: 'bills', name: 'Bills', icon: 'bills', color: '#7d3b3b', system: true },
  { id: 'subs', name: 'Subscriptions', icon: 'subscriptions', color: '#7a6a86', system: true },
  { id: 'entertainment', name: 'Entertainment', icon: 'entertainment', color: '#8a5a3c', system: true },
  { id: 'health', name: 'Health', icon: 'health', color: '#2f5241', system: true },
  { id: 'education', name: 'Education', icon: 'education', color: '#5c5548', system: true },
  { id: 'travel', name: 'Travel', icon: 'travel', color: '#46685f', system: true },
  { id: 'savings', name: 'Savings', icon: 'savings', color: '#4a6b4a', system: true },
  { id: 'others', name: 'Other', icon: 'other', color: '#7d7566', system: true },
];

export const DEFAULT_PAYMENT_METHODS: PaymentMethod[] = [
  'Cash',
  'Debit Card',
  'Credit Card',
  'GCash',
  'Bank Transfer',
];

export const DEFAULT_SHORTCUTS: Shortcut[] = [];

export const DEFAULT_SETTINGS: Settings = {
  currencySymbol: '₱',
  currencyCode: 'PHP',
  tagName: 'My ledger',
  stewardName: 'You',
  monthlyIncomeTarget: 45000,
  savingsRateTarget: 20,
};
