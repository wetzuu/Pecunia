
export interface NavRoute {
  path: string;
  label: string;

  description: string;

  order: string;
}

export const NAV_ROUTES: NavRoute[] = [
  { path: '/', label: 'Overview', description: 'Summary', order: '01' },
  { path: '/transactions', label: 'Transactions', description: 'All activity', order: '02' },
  { path: '/budgets', label: 'Budgets', description: 'Monthly limits', order: '03' },
  { path: '/reports', label: 'Reports', description: 'Charts and trends', order: '04' },
  { path: '/categories', label: 'Categories', description: 'Spending groups', order: '05' },
  { path: '/settings', label: 'Settings', description: 'Preferences and data', order: '06' },
];
