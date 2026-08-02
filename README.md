# Pecunia

A personal financial journal, kept by hand.

Pecunia is an expense tracker that is not laid out like an app. There is no
sidebar, no top bar, no cards floating on a canvas — there is a leather-bound
ledger sitting on a desk, and everything the application does happens on its
leaves. You open the cover to begin. You move between sections by pulling one
of the six silk ribbons sewn into the head of the binding, and the page turns.

Everything is stored in your browser. There is no account, no server, and no
sample data: the book starts blank.

```bash
npm install
npm run dev        # http://localhost:5173
```

---

## The chapters

Six openings, each marked by its own ribbon and numbered as a real book is.

| Ribbon | Route | Folio | What is written there |
| --- | --- | --- | --- |
| Overview | `/` | 2 | Balance carried forward, spend today / this week / this month, income, net savings, quiet narrative observations, and one-tap standing entries |
| Ledger | `/ledger` | 14 | Every entry, ruled across both leaves as a cash-book is. Search, filter by category, method, type, month and amount range, and sort |
| Budgets | `/allocation` | 46 | A monthly allotment per category, with how much of it is spent |
| Reports | `/reports` | 58 | Spending trend, income against expenses, yearly net, category breakdown, and daily and weekday comparisons |
| Categories | `/accounts` | 72 | The index of categories, each with a struck crest and a tint used sparingly in the charts |
| Archives | `/archives` | 96 | Steward's name, currency, payment methods, and export / import / clear |

**A note on names.** The routes and the page files are older than the labels and
do not match them. `TreasuryHall.tsx` is Overview, `Allocation.tsx` is Budgets,
`Accounts.tsx` is Categories, and `Archives.tsx` is what another application
would call Settings. [`src/data/nav.ts`](src/data/nav.ts) is the one place that
ties label, route, ribbon colour and folio together; start there.

---

## How the book works

This is the part of the codebase that will not be obvious from reading it
top-down, so it is worth setting out.

### Opening

`useBook` holds three phases — `closed`, `opening`, `open` — and stores the
open state in `sessionStorage`, so the volume opens once per session rather
than every time you touch a link.

The board is not eased with a single curve. A board of that size has weight, so
[`Cover.tsx`](src/components/book/Cover.tsx) keyframes it: it resists for a
moment, gathers speed as it passes the upright, is held back by its own mass
coming down, and settles the last couple of degrees instead of stopping dead.
While it travels, the leaves beneath it are present as **bare paper** — the ink
of the first page is held back until the volume has finished settling, so
nothing is ever seen arriving on a page that is still moving.

Shut, the volume is only its right half; everything left of the spine is desk
until the board has been carried over it.

### Turning a leaf

A page in a real book does not swing like a rigid door. You lift it at the
fore-edge and it **folds**: a crease travels inward toward the spine, and the
part beyond it lies mirrored back over the part before it.

That has one very useful consequence. What faces you on the folded part is the
leaf's *underside* — bare paper, never print. So the outgoing page needs no
duplicate render at all; it simply sits underneath and is covered, from the
fore-edge in. In percentages of the block's width:

```
p  eased progress                0 → 1
F  the crease                 100% → 50%     (travels to the spine)
Q  the folded fore-edge       100% → 0%

[0,  Q]   the outgoing spread, still showing
[Q,  F]   the folded leaf, underside up
[F, 100]  the leaf beneath — the page being turned to
```

Both `Q` and `F` are linear in `p`, so one shared easing keeps the three bands
locked together however the curve is tuned. Jumping several chapters at once
drags an extra sheet or two along, each slightly ahead of the last.

### Why nothing is ever seen loading

[`App.tsx`](src/App.tsx) keeps **two leaf layers** and ping-pongs between them.
The destination chapter mounts into the hidden layer the moment you navigate
and is given the whole turn to render itself — charts, tables, the lot — while
the leaf coming over hides it. Only when the leaf has landed does that layer
become the visible one. Because the two layers keep their identity across
turns, neither is ever torn down mid-animation.

The turn runs through four states:

| | |
| --- | --- |
| `arm` | Two frames, flat and still. The cost of mounting the destination is paid here, while nothing on screen is moving. |
| `turn` | The leaf comes over. The outgoing page lets its ink go first, so the fold sweeps across a page that has already gone quiet. |
| `reveal` | The whole opening is bare paper by now, and the destination is rendered and waiting underneath. The paper dissolves and its ink is simply there. |
| — | The chapter left behind is torn down a beat later, so unmounting never lands inside an animation. |

Everything that moves does so on transform and opacity alone; no page content
is repainted while a leaf is turning. Both layers are given their own
compositing layer up front so the swap at the landing is a change the
compositor can make on its own.

### The fold

The gutter has exactly one owner. Neither leaf shades its own inner edge —
that was being drawn twice, once by each leaf and once by the fold, which is
why the two halves never quite agreed and why anything laid over them fell
outside the shading entirely.

`--fold-clear` (in [`theme.css`](src/styles/theme.css)) is the single figure for
how far anything written must keep clear of the fold. It drives the leaves'
inner padding, the width of the gutter, and the column gap of everything that
spans the opening — so all three agree by construction rather than by three
separate guesses. On the Ledger, where one ruling really does cross both
leaves, the two sheets' inner edges are laid back over the middle afterwards,
so no rule is ever printed over the stitching.

### When the book is put away

- **`prefers-reduced-motion`** — no turn, no swing. The book is simply open.
- **≤ 860px** — the volume lies flat as a single leaf, the verso tucks behind
  the recto, and the ribbons run along the foot within reach of a thumb.

---

## Tech

| | |
| --- | --- |
| **React 18** + **TypeScript** (strict) | `@` is aliased to `src/` |
| **Vite 6** | dev server, build, manual chunks for react / charts / motion |
| **Zustand 5** | `useStore` (data, persisted), `useBook` (the volume), `useEditor` (the entry modal), `useToast` |
| **React Router 6** | routing only — the `location` prop on `Routes` is what lets a layer render a chapter other than the current one |
| **Recharts 2** | six charts, restyled as printed report inks |
| **Framer Motion 11** | the board's swing. The leaf turn is CSS |
| **date-fns 4** | the date arithmetic behind the insights engine |

```bash
npm run dev        # dev server
npm run build      # type-check, then production build
npm run preview    # serve the production build
npm run lint       # tsc --noEmit
```

---

## Structure

```
src/
  components/
    book/         Cover, PageTurn, Ribbons, Spread — the volume itself
    charts/       the six report charts and their tooltip/legend
    dashboard/    stat cards, narrative observations
    shortcuts/    standing entries and their manager
    transactions/ the entry editor, list and row
    ui/           Button, Card, Field, Modal, Icon, CrestIcon, InkStamp, …
  data/           default categories, payment methods, settings; nav.ts
  hooks/          useInsights
  lib/            insights engine, currency/date formatting, small utils
  pages/          the six chapters
  store/          Zustand stores
  styles/         theme (tokens) · global · book · ui · pages
  types/          the domain model
```

`Spread` is the contract every page renders into: a `left` and a `right` leaf,
or a single `wide` block for the one case (the Ledger) where a real accounting
book rules across the fold.

### The stylesheets

| | |
| --- | --- |
| `theme.css` | tokens only — paper stocks, ink pressures, leather, book geometry |
| `global.css` | the desk, base type, scrollbars, shared marks |
| `book.css` | the volume: boards, leaves, fold, turning leaf, cover, ribbons |
| `ui.css` | the primitives |
| `pages.css` | everything written on the leaves |

---

## Your data

Everything lives in `localStorage` under `pecunia-store`. Nothing leaves the
browser.

**Archives → Export** sets the whole volume down as a JSON file
(`pecunia-ledger-YYYY-MM-DD.json`); **Import** reads one back in, replacing what
is written now. **Clear entries** empties the ledger but keeps your categories,
budgets and settings.

Clearing site data for this origin erases the book. Take a copy first.

---

## Design

Every surface is a paper stock; every mark is ink at some pressure. Colour is
reserved for meaning alone — forest green for money received, burgundy for
money spent, antique amber for caution. Figures are set in a monospace with
tabular numerals so columns align as they would in a ruled cash-book. Nothing
glows, floats, or saturates.

The intent, throughout, is that transitions are invisible because they feel
natural: one continuous physical object rather than a web application changing
routes.
