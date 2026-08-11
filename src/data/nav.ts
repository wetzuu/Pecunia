
export interface NavRoute {
  path: string;
  label: string;

  plain: string;

  index: string;
}

export const NAV_ROUTES: NavRoute[] = [
  { path: '/', label: 'Overview', plain: 'Summary', index: '01' },
  { path: '/ledger', label: 'Transactions', plain: 'All activity', index: '02' },
  { path: '/allocation', label: 'Budgets', plain: 'Monthly limits', index: '03' },
  { path: '/reports', label: 'Reports', plain: 'Charts and trends', index: '04' },
  { path: '/accounts', label: 'Categories', plain: 'Spending groups', index: '05' },
  { path: '/archives', label: 'Settings', plain: 'Preferences and data', index: '06' },
];
