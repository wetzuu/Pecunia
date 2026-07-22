import { useMemo, useState } from 'react';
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

  return (
    <div className="page">
      <div className="stat-grid">
        <StatCard
          label="Total Budgeted"
          value={formatCurrency(totalLimit, symbol)}
          crest="chest"
          tone="gold"
          footNote="Monthly limits"
        />
        <StatCard
          label="Spent This Month"
          value={formatCurrency(totalSpent, symbol)}
          crest="scroll"
          footNote={`${Math.round(totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0)}% of budget`}
        />
        <StatCard
          label="Remaining"
          value={formatCurrency(Math.max(0, totalLimit - totalSpent), symbol)}
          crest="coins"
          tone={totalSpent > totalLimit ? 'crimson' : 'emerald'}
        />
        <StatCard
          label="Over Budget"
          value={String(overCount)}
          crest="anvil"
          tone={overCount > 0 ? 'crimson' : 'default'}
        />
      </div>

      <Card>
        <div className="card__header">
          <div>
            <h2 className="card__title">Budgets</h2>
            <p className="section-head__sub">
              A gentle monthly limit for each category, nothing more.
            </p>
          </div>
          <Button variant="primary" onClick={openNew}>
            <Icon name="plus" size={16} /> Set a budget
          </Button>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            title="No budgets set."
            text="Set a monthly limit for a category to keep spending gently in view."
            art="chest"
            action={
              <Button variant="primary" onClick={openNew}>
                <Icon name="plus" size={16} /> Set your first budget
              </Button>
            }
          />
        ) : (
          <div className="budget-list">
            {rows.map((r) => {
              const state = r.pct > 100 ? 'over' : r.pct > 80 ? 'warn' : 'ok';
              return (
                <div className="budget card--stone" key={r.id}>
                  <div className="budget__head">
                    <div className="budget__ident">
                      <span className="budget__crest">
                        <CrestIcon crest={r.cat!.crest} size={20} />
                      </span>
                      <div>
                        <div className="budget__name">{r.cat!.name}</div>
                        <div className="budget__sub">
                          {r.pct > 100
                            ? `Over by ${formatCurrency(r.spent - r.limit, symbol)}`
                            : `${formatCurrency(r.limit - r.spent, symbol)} remaining`}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="budget__figures">
                        <div className="budget__spent">{formatCurrency(r.spent, symbol)}</div>
                        <div className="budget__limit">of {formatCurrency(r.limit, symbol)}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 2 }}>
                        <button
                          className="btn btn--ghost btn--icon btn--sm"
                          onClick={() => openEdit(r.categoryId, r.limit)}
                          aria-label={`Edit ${r.cat!.name} budget`}
                        >
                          <Icon name="edit" size={15} />
                        </button>
                        <button
                          className="btn btn--ghost btn--icon btn--sm"
                          onClick={() => removeBudget(r.categoryId)}
                          aria-label={`Remove ${r.cat!.name} budget`}
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="bar">
                    <div
                      className="bar__fill"
                      data-state={state}
                      style={{ width: `${clamp(r.pct, 0, 100)}%` }}
                    />
                  </div>
                  <div className="budget__foot">
                    <span>{Math.round(r.pct)}% spent</span>
                    <span>{state === 'over' ? 'Over budget' : state === 'warn' ? 'Nearing limit' : 'Comfortable'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingExisting ? 'Edit budget' : 'Set a budget'}
        subtitle="A gentle monthly limit for this category."
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditorOpen(false)}>Discard</Button>
            <Button variant="primary" onClick={save} disabled={!draftLimit}>
              <Icon name="check" size={16} /> Save budget
            </Button>
          </>
        }
      >
        <div style={{ display: 'grid', gap: 14 }}>
          <Select label="Category" value={draftCat} onChange={(e) => setDraftCat(e.target.value)}>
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
    </div>
  );
}
