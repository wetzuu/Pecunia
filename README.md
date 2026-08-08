# Pecunia

An expense tracker built as **an accountant's desk**.

Not a banking app, not a dashboard, not an admin panel. The reference is a
desk that somebody keeps well: warm paper stocks, one good pen, printed
labels, ruled worksheets, index cards in a drawer, and a great deal of air
around everything. You sit down in the morning and the day's work is already
laid out.

Everything is stored in your browser. There is no account, no server, and no
sample data.

```bash
npm install
npm run dev        # http://localhost:5173
```

---

## The sections

The index runs down the left as a set of divider tabs, numbered the way the
dividers in a real folder are. The open section is drawn slightly out of the
stack and marked in pen.

| No. | Section | Route | What is on it |
| --- | --- | --- | --- |
| 01 | Overview | `/` | Current balance, net savings, recent transactions, budget progress, insights, and what is due |
| 02 | Transactions | `/ledger` | Every transaction, ruled into columns, with search, filters and running totals |
| 03 | Budgets | `/allocation` | A monthly limit per category, each with a meter showing how much is used |
| 04 | Reports | `/reports` | Monthly trends, this month in detail, spending by category and top categories |
| 05 | Categories | `/accounts` | One card per category, with its icon and colour |
| 06 | Settings | `/archives` | Profile, currency, payment methods, and export / import / reset |

**A note on names.** The routes and page files predate the labels and do not
match them: `TreasuryHall.tsx` is Overview, `Allocation.tsx` is Budgets,
`Accounts.tsx` is Categories, and `Archives.tsx` is what another application
would call Settings. [`src/data/nav.ts`](src/data/nav.ts) is the one place
that ties label, route and number together.

---

## The design

### What it borrows, and what it refuses

The feeling comes from MUJI, Midori, Hobonichi, Apple Wallet, and printed
accounting worksheets — but the objects are never imitated. There is no
leather, no wood, no torn edges, no drop shadows pretending to be depth. A
surface is a paper stock; a mark is ink at some pressure. The only textures
in the whole application are a single fibre grain at 2% opacity and one
rubber date stamp set a degree off square.

### Colour is information

Backgrounds are warm white, paper, cream and soft stone. Text is charcoal,
ink and muted brown. Then four accents, and each one means something:

| | |
| --- | --- |
| **Forest** | money received |
| **Burgundy** | money spent, and destructive actions |
| **Amber** | nearing a limit |
| **Navy** | the pen — the live edge of a focused field, the mark on the open tab |

Nothing is coloured to be attractive. If a colour appears, it is carrying a
fact.

### Typography carries the hierarchy

An editorial serif (Spectral) for titles, a quiet sans (Inter) for the
interface, and a monospace (IBM Plex Mono) for every figure. Amounts are
tabular and right-aligned so decimal points line up exactly down a page —
verified: all 72 rows of a seeded table share **one** right edge.

Hierarchy comes from weight, measure and air, not from size or brightness.
The balance is the largest thing on the Overview; everything else is
deliberately quieter than it.

### One name per thing

A concept is called the same thing everywhere it appears — in the tab, the
page title, the column heading, the button, the toast and the dialog. The
core noun is **transaction** (never entry, record or item); the group it
belongs to is a **category** (never section); the monthly limit is a
**budget** (never allotment). Dismissing any dialog is **Cancel**;
destructive confirmations name the act (*Delete*, *Clear transactions*,
*Reset everything*) rather than saying *Yes*.

### Icons

Two sets, one weight. [`Icon`](src/components/ui/Icon.tsx) is the interface
set — thirteen glyphs, no more; [`CategoryIcon`](src/components/ui/CategoryIcon.tsx)
is one drawing per kind of spending.

Both derive `stroke-width` from the size they are rendered at, so every icon
in the application draws at exactly **1.4 CSS pixels** whatever its size — a
fixed stroke on a 24-unit grid gets optically thinner as the icon shrinks,
which is what makes a mixed row look mismatched. Sizes come from a four-step
scale (`ICON.xs/sm/md/lg`); nothing is set at an arbitrary number.

---

## Architecture

### The shell

```
Desk  ─┬─ Rail      the index: divider tabs, and the blotter card at its foot
       └─ Surface   the desk itself, scrolls
            └─ Sheet   the document currently laid on it
```

[`Sheet`](src/components/desk/Sheet.tsx) is the contract every page renders
into. It prints the heading block — section number, title, note, date stamp,
and the actions the sheet offers — so no page draws its own title, and every
page's margins, measure and rhythm come from one place. It exports three
arrangements alongside it:

- `Stack` — sections down a sheet, evenly spaced
- `WithAside` — the document, and the notes laid beside it
- `Section` — a titled block, headed like a printed form

### Layouts ask the sheet, not the window

The document's measure is what content has to fit into, and the window says
nothing useful about it once the index has taken its column. `.sheet__body`
is a **container query container**, so the arrangements that need to collapse
— the aside, the worksheet's columns, the donut and its key — ask the
document how wide it actually is. There are no viewport breakpoints inside
the pages; the only ones left are for the desk itself.

The transaction table sheds columns in order of how little they carry:
payment method first, then time and category, leaving description and amount.

### Motion

Restrained and physical. A new document settles into place (10px and a fade,
300ms); rows and meters ease rather than snap; hovers lift by a pixel. There
is deliberately **no exit animation** on navigation — `AnimatePresence`
`mode="wait"` holds the incoming sheet back until the outgoing one has
finished leaving, which empties the desk for the length of two animations and
stops altogether wherever frames are throttled.

---

## Tech

| | |
| --- | --- |
| **React 18** + **TypeScript** (strict) | `@` is aliased to `src/` |
| **Vite 6** | dev server, build, manual chunks for react / charts / motion |
| **Zustand 5** | `useStore` (data, persisted), `useEditor`, `useToast` |
| **React Router 6** | routing |
| **Recharts 2** | six charts, drawn as printed report figures |
| **Framer Motion 11** | the sheet settling, modals, press feedback |
| **date-fns 4** | the arithmetic behind the insights engine |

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
    desk/         Rail, Sheet — the workspace shell
    charts/       the six report charts, their tooltip and key
    dashboard/    the ruled figure band, and the insights note
    shortcuts/    quick-add shortcuts and their manager
    transactions/ the transaction editor, the table, one row
    ui/           Button, Card, Field, Modal, Icon, CategoryIcon, …
  data/           default categories, payment methods, settings; nav.ts
  hooks/          useInsights
  lib/            insights engine, currency/date formatting, utils
  pages/          the six sheets
  store/          Zustand stores
  styles/         theme (tokens) · global · desk · ui · pages
  types/          the domain model
```

| Stylesheet | |
| --- | --- |
| `theme.css` | tokens only — stocks, ink pressures, spacing, motion |
| `global.css` | the desk surface, base type, scrollbars, shared marks |
| `desk.css` | the shell: rail, tabs, surface, sheet, arrangements |
| `ui.css` | the stationery: buttons, cards, fields, modals, labels |
| `pages.css` | what is written on the sheets |

---

## Your data

Everything lives in `localStorage` under `pecunia-store`. Nothing leaves the
browser.

**Settings → Export data** writes everything to a JSON file
(`pecunia-ledger-YYYY-MM-DD.json`); **Import data** reads one back, replacing
what is there. **Clear transactions** empties the ledger but keeps your
categories, budgets and settings.

Clearing site data for this origin erases everything. Take a copy first.
