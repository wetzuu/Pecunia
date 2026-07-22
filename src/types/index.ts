/* ============================================================
   Domain model for Pecunia
   ============================================================ */

export type TransactionType = 'expense' | 'income';

export type RecurringInterval = 'weekly' | 'monthly' | 'yearly';

/** A medieval crest identifier; maps to an SVG in CrestIcon. */
export type CrestId =
  | 'goblet'
  | 'wheel'
  | 'satchel'
  | 'scroll'
  | 'hourglass'
  | 'lute'
  | 'mortar'
  | 'quill'
  | 'ship'
  | 'chest'
  | 'coins'
  | 'shield'
  | 'crown'
  | 'anvil'
  | 'candle';

export interface Category {
  id: string;
  name: string;
  crest: CrestId;
  /** Hex color used sparingly for chart tinting / accents. */
  color: string;
  /** Built-in defaults cannot be fully removed, only edited. */
  system?: boolean;
}

export type PaymentMethod = string;

export interface Transaction {
  id: string;
  type: TransactionType;
  title: string;
  amount: number; // always positive; `type` carries the sign
  categoryId: string;
  /** ISO date (yyyy-MM-dd). */
  date: string;
  /** 24h time (HH:mm). */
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
  crest: CrestId;
  type: TransactionType;
}

export interface Budget {
  id: string;
  categoryId: string;
  /** Monthly allocation cap. */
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
