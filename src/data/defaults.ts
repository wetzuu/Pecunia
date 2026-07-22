import type { Category, PaymentMethod, Settings, Shortcut } from '@/types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food', crest: 'goblet', color: '#a6674a', system: true },
  { id: 'transport', name: 'Transportation', crest: 'wheel', color: '#5f7080', system: true },
  { id: 'shopping', name: 'Shopping', crest: 'satchel', color: '#b8925a', system: true },
  { id: 'bills', name: 'Bills', crest: 'scroll', color: '#9a5b46', system: true },
  { id: 'subs', name: 'Subscriptions', crest: 'hourglass', color: '#7a6270', system: true },
  { id: 'entertainment', name: 'Entertainment', crest: 'lute', color: '#b0765a', system: true },
  { id: 'health', name: 'Health', crest: 'mortar', color: '#6f7a5a', system: true },
  { id: 'education', name: 'Education', crest: 'quill', color: '#97824d', system: true },
  { id: 'travel', name: 'Travel', crest: 'ship', color: '#5f8079', system: true },
  { id: 'savings', name: 'Savings', crest: 'chest', color: '#79855f', system: true },
  { id: 'others', name: 'Others', crest: 'shield', color: '#8a7b60', system: true },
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
