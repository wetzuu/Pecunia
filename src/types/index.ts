

export type TransactionType = 'expense' | 'income';

export type RecurringInterval = 'weekly' | 'monthly' | 'yearly';

export type CategoryIconId =
  | 'food'
  | 'transport'
  | 'shopping'
  | 'bills'
  | 'home'
  | 'health'
  | 'entertainment'
  | 'subscriptions'
  | 'education'
  | 'travel'
  | 'work'
  | 'savings'
  | 'gift'
  | 'pet'
  | 'other';

export interface Category {
  id: string;
  name: string;
  icon: CategoryIconId;

  color: string;

  system?: boolean;
}

export type PaymentMethod = string;

export interface Transaction {
  id: string;
  type: TransactionType;
  title: string;
  amount: number; // always positive; `type` carries the sign
  categoryId: string;

  date: string;

  time: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  recurring?: RecurringInterval;
  createdAt: number;
}

export interface Shortcut {
  id: string;
  label: string;
  amount: number;
  categoryId: string;
  paymentMethod: PaymentMethod;
  icon: CategoryIconId;
  type: TransactionType;
}

export interface Budget {
  id: string;
  categoryId: string;

  limit: number;
}

export interface Settings {
  currencySymbol: string;
  currencyCode: string;
  tagName: string;
  stewardName: string;
  monthlyIncomeTarget: number;
  savingsRateTarget: number; // percent 0-100
}

export interface ServaState {
  transactions: Transaction[];
  categories: Category[];
  shortcuts: Shortcut[];
  budgets: Budget[];
  paymentMethods: string[];
  settings: Settings;
}
