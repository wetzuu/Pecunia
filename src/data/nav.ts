import type { IconName } from '@/components/ui/Icon';

export interface NavRoute {
  path: string;
  label: string; // themed name
  plain: string; // familiar meaning
  icon: IconName;
}

export const NAV_ROUTES: NavRoute[] = [
  { path: '/', label: 'Overview', plain: 'Today’s page', icon: 'hall' },
  { path: '/ledger', label: 'Ledger', plain: 'Every entry', icon: 'ledger' },
  { path: '/allocation', label: 'Budgets', plain: 'Sums set aside', icon: 'allocation' },
  { path: '/reports', label: 'Insights', plain: 'The year in figures', icon: 'reports' },
  { path: '/accounts', label: 'Categories', plain: 'Sections of the book', icon: 'accounts' },
  { path: '/archives', label: 'Settings', plain: 'The archive drawer', icon: 'archives' },
];
