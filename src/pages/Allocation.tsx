import { useMemo, useState } from 'react';
import { Spread } from '@/components/book/Spread';
import { endOfMonth, isWithinInterval, parseISO, startOfMonth } from 'date-fns';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { CrestIcon } from '@/components/ui/CrestIcon';
import { Modal } from '@/components/ui/Modal';
import { Select, TextInput } from '@/components/ui/Field';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatCard } from '@/components/dashboard/StatCard';
import { useStore } from '@/store/useStore';
import { formatCurrency } from '@/lib/format';
import { clamp, sumBy } from '@/lib/utils';

export function Allocation() {
  const budgets = useStore((s) => s.budgets);
  const categories = useStore((s) => s.categories);
  const transactions = useStore((s) => s.transactions);
  const symbol = useStore((s) => s.settings.currencySymbol);
  const setBudget = useStore((s) => s.setBudget);
  const removeBudget = useStore((s) => s.removeBudget);

  const [editorOpen, setEditorOpen] = useState(false);
  const [draftCat, setDraftCat] = useState('');
  const [draftLimit, setDraftLimit] = useState('');

  const spentByCat = useMemo(() => {
    const now = new Date();
    const start = startOfMonth(now);
    const end = endOfMonth(now);
    const map = new Map<string, number>();
    for (const t of transactions) {
      if (t.type !== 'expense') continue;
      if (!isWithinInterval(parseISO(t.date), { start, end })) continue;
      map.set(t.categoryId, (map.get(t.categoryId) ?? 0) + t.amount);
    }
    return map;
  }, [transactions]);

  const rows = budgets
    .map((b) => {
      const cat = categories.find((c) => c.id === b.categoryId);
      const spent = spentByCat.get(b.categoryId) ?? 0;
      const pct = b.limit > 0 ? (spent / b.limit) * 100 : 0;
      return { ...b, cat, spent, pct };
    })
    .filter((r) => r.cat)
    .sort((a, b) => b.pct - a.pct);

  const totalLimit = sumBy(budgets, (b) => b.limit);
  const totalSpent = sumBy(rows, (r) => r.spent);
  const overCount = rows.filter((r) => r.pct > 100).length;

  const unbudgeted = categories.filter((c) => !budgets.some((b) => b.categoryId === c.id));

  function openNew() {
    setDraftCat(unbudgeted[0]?.id ?? categories[0]?.id ?? '');
    setDraftLimit('');
    setEditorOpen(true);
  }
  function openEdit(categoryId: string, limit: number) {
    setDraftCat(categoryId);
    setDraftLimit(String(limit));
    setEditorOpen(true);
  }
  function save() {
    const limit = parseFloat(draftLimit);
    if (!draftCat || !Number.isFinite(limit) || limit <= 0) return;
    setBudget(draftCat, Math.round(limit * 100) / 100);
    setEditorOpen(false);
  }

  const editingExisting = budgets.some((b) => b.categoryId === draftCat);

  /* ---------------- verso: what has been set aside ---------------- */
  const left = (
    <div className="page">
      <Card pad={false}>
        <div className="opening opening--compact">
          <div>
            <span className="opening__label">Allotted this month</span>
            <span className="opening__figure opening__figure--sm">
              {formatCurrency(totalLimit, symbol)}
            </span>
            <p className="opening__note">
              A page set aside for each section of the book.
            </p>
          </div>
        </div>
        <div className="notes-row">
          <StatCard
            label="Drawn down"
            value={formatCurrency(totalSpent, symbol)}
            footNote={`${Math.round(
              totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0,
            )}% of allotment`}
          />
          <StatCard
            label="Remaining"
            value={formatCurrency(Math.max(0, totalLimit - totalSpent), symbol)}
            tone={totalSpent > totalLimit ? 'crimson' : 'emerald'}
          />
          <StatCard
            label="Over limit"
            value={String(overCount)}
            tone={overCount > 0 ? 'crimson' : 'default'}
            footNote={overCount === 1 ? 'section' : 'sections'}
          />
        </div>
      </Card>

      <Button variant="primary" block onClick={openNew}>
        <Icon name="plus" size={15} /> Allot a sum
      </Button>
    </div>
  );

  /* ---------------- recto: the allotments themselves ---------------- */
  const right = (
    <div className="page">
      <Card>
        <div className="card__header">
          <h2 className="card__title">Allotments</h2>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            title="No sums have been allotted."
            text="Set aside a monthly figure for a section, and its page will keep count for you."
            art="chest"
            action={
              <Button variant="primary" onClick={openNew}>
                <Icon name="plus" size={15} /> Allot the first sum
              </Button>
            }
          />
        ) : (
          <div className="budget-list">
            {rows.map((r) => {
              const state = r.pct > 100 ? 'over' : r.pct > 80 ? 'warn' : 'ok';
              return (
                <div className="budget" key={r.id}>
                  <div className="budget__head">
                    <div className="budget__ident">
                      <span className="budget__crest">
                        <CrestIcon crest={r.cat!.crest} size={19} />
                      </span>
                      <div>
                        <div className="budget__name">{r.cat!.name}</div>
                        <div className="budget__sub">
                          {r.pct > 100
                            ? `Over by ${formatCurrency(r.spent - r.limit, symbol)}`
                            : `${formatCurrency(r.limit - r.spent, symbol)} still to draw`}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div className="budget__figures">
                        <div className="budget__spent">
                          {formatCurrency(r.spent, symbol)}
                        </div>
                        <div className="budget__limit">
                          of {formatCurrency(r.limit, symbol)}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 1 }}>
                        <button
                          className="btn btn--ghost btn--icon btn--sm"
                          onClick={() => openEdit(r.categoryId, r.limit)}
                          aria-label={`Edit ${r.cat!.name} allotment`}
                        >
                          <Icon name="edit" size={14} />
                        </button>
                        <button
                          className="btn btn--ghost btn--icon btn--sm"
                          onClick={() => removeBudget(r.categoryId)}
                          aria-label={`Remove ${r.cat!.name} allotment`}
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* an inked ruler, ticked in tenths */}
                  <div
                    className="ruler"
                    role="progressbar"
                    aria-valuenow={Math.round(r.pct)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${r.cat!.name} allotment drawn down`}
                  >
                    <div
                      className="ruler__fill"
                      data-state={state}
                      /* scaled rather than widened: see .ruler__fill */
                      style={{
                        transform: `scaleX(${clamp(r.pct, 0, 100) / 100})`,
                      }}
                    />
                  </div>

                  <div className="budget__foot">
                    <span className="budget__pct">
                      {Math.round(r.pct)}% drawn
                    </span>
                    <span className="budget__state" data-state={state}>
                      {state === 'over'
                        ? 'Over allotment'
                        : state === 'warn'
                          ? 'Nearing limit'
                          : 'Within means'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );

  return (
    <>
      <Spread note="the allotments" left={left} right={right} />

      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingExisting ? 'Revise the allotment' : 'Allot a sum'}
        subtitle="A monthly figure set aside for this section."
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditorOpen(false)}>
              Discard
            </Button>
            <Button variant="primary" onClick={save} disabled={!draftLimit}>
              <Icon name="check" size={15} /> Enter it
            </Button>
          </>
        }
      >
        <div style={{ display: 'grid', gap: 20 }}>
          <Select label="Section" value={draftCat} onChange={(e) => setDraftCat(e.target.value)}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
          <TextInput
            label="Monthly limit"
            prefix={symbol}
            inputMode="decimal"
            placeholder="0"
            value={draftLimit}
            onChange={(e) => setDraftLimit(e.target.value.replace(/[^0-9.]/g, ''))}
            autoFocus
          />
        </div>
      </Modal>
    </>
  );
}
