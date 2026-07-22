# Pecunia · Clarity over clutter

A calm, **wabi-sabi** expense tracker. Pecunia keeps your money in a warm,
rice-paper interface: sumi-ink text, muted clay, moss and ochre, hairline
borders, generous empty space, and a self-drawing ensō as its signature mark,
while staying as fast and familiar as a modern finance app like Revolut or
Notion.

The aesthetic finds beauty in imperfection and understatement. The functionality
is a clean, modern expense tracker: full CRUD, budgets, analytics, quick
actions, and rich dashboard insights. It starts empty, with no sample data.

## Highlights

- **Overview** (Dashboard): balance, daily/weekly/monthly spend, income,
  net savings, an at-a-glance panel of computed figures, and quiet, AI-style
  narrative notes.
- **Ledger** (Transactions): full CRUD with search, filtering (category,
  method, type, month, amount range) and sorting.
- **Budgets**: per-category monthly limits with progress.
- **Insights** (Analytics): spending trend, category breakdown, income vs
  expenses, daily spend, weekly comparison and yearly overview charts.
- **Categories**: full CRUD with simple hand-drawn line marks.
- **Settings**: profile, currency, payment methods, plus export / import /
  reset.
- **Quick add**: reusable one-tap shortcuts (Jeepney Ride, Coffee, …) you
  can create, edit, reorder and delete.

## Tech

- **React 18 + TypeScript** (strict) with **Vite**
- **Zustand** (with `persist`): state lives in `localStorage`, no backend
- **React Router**: themed navigation
- **Recharts**: analytics, restyled to the wabi-sabi palette
- **Framer Motion**: a subtle self-drawing ensō and ink-fade transitions
- **date-fns**: date math for the insights engine

## Getting started

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # type-check + production build
npm run preview  # preview the production build
```

## Project structure

```
src/
  components/     # UI primitives, layout, charts, transactions, shortcuts
  data/           # default categories, shortcuts, seed generator, nav config
  hooks/          # useInsights, useCategoryMap
  lib/            # insights engine, formatting, utils
  pages/          # the six themed pages
  store/          # Zustand stores (data, editor modal, toasts)
  styles/         # design tokens + component/layout/page CSS
  types/          # domain model
```

All data is stored locally in the browser. Use **Settings → Export** to back it
up as a JSON file, and **Import** to restore it.
