import type { IconName } from '@/components/ui/Icon';

export interface NavRoute {
  path: string;
  label: string; // themed name
  plain: string; // familiar meaning
  icon: IconName;
}

export const NAV_ROUTES: NavRoute[] = [
  { path: '/', label: 'Overview', plain: 'At a glance', icon: 'hall' },
  { path: '/ledger', label: 'Ledger', plain: 'All entries', icon: 'ledger' },
  { path: '/allocation', label: 'Budgets', plain: 'Monthly limits', icon: 'allocation' },
  { path: '/reports', label: 'Insights', plain: 'Trends & charts', icon: 'reports' },
  { path: '/accounts', label: 'Categories', plain: 'Organise', icon: 'accounts' },
  { path: '/archives', label: 'Settings', plain: 'Preferences', icon: 'archives' },
];
