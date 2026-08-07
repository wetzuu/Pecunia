/**
 * The sections of the application.
 *
 * `label` is the single name for a section — used on the tab, as the
 * page title, and anywhere the section is referred to. Nothing calls
 * a section by any other name.
 */
export interface NavRoute {
  path: string;
  label: string;
  /** A short description of the section, set beneath its tab. */
  plain: string;
  /** Printed on the tab and at the head of the page. */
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
