# Semita

Semita is a private, browser-based personal finance tracker. Record income and expenses, manage categories and payment methods, set monthly budgets, review reports, and export your data when needed.

All data is stored locally in the browser. Semita does not require an account or server.

## Features

- Track income, expenses, notes, dates, payment methods, and recurring transactions.
- Manage categories, quick-add shortcuts, and monthly budgets.
- Review balances, spending breakdowns, trends, and recent activity.
- Search and filter transactions.
- Export, import, clear, or reset locally stored data.

## Getting started

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:5173` by default.

## Scripts

```bash
npm run dev      # Start the development server
npm run build    # Type-check and create a production build
npm run preview  # Preview the production build
npm run lint     # Run TypeScript checks
```

## Tech stack

- React and TypeScript
- Vite
- Zustand
- React Router
- Recharts
- Framer Motion
- date-fns

## Data storage

Semita stores data in browser local storage under `semita-store`. Exports are saved as JSON files and can be imported through Settings.
