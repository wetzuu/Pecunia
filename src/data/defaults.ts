import type { Category, PaymentMethod, Settings, Shortcut } from '@/types';

/* Printed inks — the pigments a report would actually be run in. */
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food', crest: 'goblet', color: '#6b4f3a', system: true },
  { id: 'transport', name: 'Transportation', crest: 'wheel', color: '#33465b', system: true },
  { id: 'shopping', name: 'Shopping', crest: 'satchel', color: '#96682c', system: true },
  { id: 'bills', name: 'Bills', crest: 'scroll', color: '#7d3b3b', system: true },
  { id: 'subs', name: 'Subscriptions', crest: 'hourglass', color: '#7a6a86', system: true },
  { id: 'entertainment', name: 'Entertainment', crest: 'lute', color: '#8a5a3c', system: true },
  { id: 'health', name: 'Health', crest: 'mortar', color: '#2f5241', system: true },
  { id: 'education', name: 'Education', crest: 'quill', color: '#5c5548', system: true },
  { id: 'travel', name: 'Travel', crest: 'ship', color: '#46685f', system: true },
  { id: 'savings', name: 'Savings', crest: 'chest', color: '#4a6b4a', system: true },
  { id: 'others', name: 'Others', crest: 'shield', color: '#7d7566', system: true },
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
  tagName: 'yum yum',
  stewardName: 'You',
  monthlyIncomeTarget: 45000,
  savingsRateTarget: 20,
};
