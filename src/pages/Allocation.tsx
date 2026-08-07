import { useMemo, useState } from 'react';
import { endOfMonth, isWithinInterval, parseISO, startOfMonth } from 'date-fns';
import { Sheet, Section, Stack } from '@/components/desk/Sheet';
import { Button } from '@/components/ui/Button';
import { Icon, ICON } from '@/components/ui/Icon';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { Modal } from '@/components/ui/Modal';
import { Select, TextInput } from '@/components/ui/Field';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatCard } from '@/components/dashboard/StatCard';
import { useStore } from '@/store/useStore';
import { formatCurrency } from '@/lib/format';
import { clamp, sumBy } from '@/lib/utils';

/**
 * Monthly spending limits by category, each with a meter showing how
 * much of the limit has been used. The page reports against a plan;
 * it does not congratulate anybody for keeping to one.
 */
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
    <>
      <Sheet
        note="Monthly spending limits by category."
        actions={
          <Button variant="primary" onClick={openNew}>
            <Icon name="plus" size={ICON.sm} /> Add budget
          </Button>
        }
      >
        <Stack>
          <div className="headline">
            <div>
              <span className="headline__label">Total budgeted</span>
              <span className="headline__figure headline__figure--sm">
                {formatCurrency(totalLimit, symbol)}
              </span>
              <p className="headline__note">
                A monthly limit for each category you choose.
              </p>
            </div>
            <div className="headline__pair">
              <div className="headline__item">
                <span className="label">Spent</span>
                <span className="headline__value">
                  {formatCurrency(totalSpent, symbol)}
                </span>
                <span className="headline__sub">
                  {Math.round(totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0)}%
                  of budget
                </span>
              </div>
              <div className="headline__item">
                <span className="label">Remaining</span>
                <span
                  className={
                    totalSpent > totalLimit
                      ? 'headline__value headline__value--burgundy'
                      : 'headline__value headline__value--forest'
                  }
                >
                  {formatCurrency(Math.max(0, totalLimit - totalSpent), symbol)}
                </span>
                <span className="headline__sub">left to spend</span>
              </div>
            </div>
          </div>

          <div className="figures">
            <StatCard
              label="Budgets set"
              value={String(budgets.length)}
              footNote={budgets.length === 1 ? 'category' : 'categories'}
            />
            <StatCard
              label="Over budget"
              value={String(overCount)}
              tone={overCount > 0 ? 'crimson' : 'default'}
              footNote={overCount === 1 ? 'category' : 'categories'}
            />
            <StatCard
              label="Without a budget"
              value={String(unbudgeted.length)}
              footNote={unbudgeted.length === 1 ? 'category' : 'categories'}
            />
          </div>

          <Section
            title="Budgets"
            note={rows.length > 0 ? 'Sorted by percentage used.' : undefined}
          >
            {rows.length === 0 ? (
              <EmptyState
                title="No budgets set"
                text="Set a monthly limit for a category and your spending will be tracked against it."
                art="budget"
                action={
                  <Button variant="primary" onClick={openNew}>
                    <Icon name="plus" size={ICON.sm} /> Add your first budget
                  </Button>
                }
              />
            ) : (
              <div className="plan-list">
                {rows.map((r) => {
                  const state = r.pct > 100 ? 'over' : r.pct > 80 ? 'warn' : 'ok';
                  return (
                    <div className="plan" key={r.id}>
                      <div className="plan__head">
                        <div className="plan__ident">
                          <span className="plan__mark">
                            <CategoryIcon icon={r.cat!.icon} size={18} />
                          </span>
                          <div>
                            <div className="plan__name">{r.cat!.name}</div>
                            <div className="plan__sub">
                              {r.pct > 100
                                ? `Over by ${formatCurrency(r.spent - r.limit, symbol)}`
                                : `${formatCurrency(r.limit - r.spent, symbol)} remaining`}
                            </div>
                          </div>
                        </div>
                        <div className="plan__right">
                          <div className="plan__figures">
                            <div className="plan__spent">
                              {formatCurrency(r.spent, symbol)}
                            </div>
                            <div className="plan__limit">
                              of {formatCurrency(r.limit, symbol)}
                            </div>
                          </div>
                          <div className="plan__actions">
                            <button
                              className="btn btn--icon btn--sm"
                              onClick={() => openEdit(r.categoryId, r.limit)}
                              aria-label={`Edit ${r.cat!.name} budget`}
                            >
                              <Icon name="edit" size={ICON.sm} />
                            </button>
                            <button
                              className="btn btn--icon btn--sm"
                              onClick={() => removeBudget(r.categoryId)}
                              aria-label={`Remove ${r.cat!.name} budget`}
                            >
                              <Icon name="trash" size={ICON.sm} />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div
                        className="meter"
                        role="progressbar"
                        aria-valuenow={Math.round(r.pct)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${r.cat!.name} budget used`}
                      >
                        <div
                          className="meter__fill"
                          data-state={state}
                          style={{
                            transform: `scaleX(${clamp(r.pct, 0, 100) / 100})`,
                          }}
                        />
                        <div className="meter__ticks" aria-hidden="true" />
                      </div>

                      <div className="plan__foot">
                        <span className="plan__pct">{Math.round(r.pct)}% used</span>
                        <span className="plan__state" data-state={state}>
                          {state === 'over'
                            ? 'Over budget'
                            : state === 'warn'
                              ? 'Nearing limit'
                              : 'On track'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Section>
        </Stack>
      </Sheet>

      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingExisting ? 'Edit budget' : 'Add budget'}
        subtitle="Set a monthly spending limit for a category."
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditorOpen(false)}>
              Discard
            </Button>
            <Button variant="primary" onClick={save} disabled={!draftLimit}>
              <Icon name="check" size={ICON.sm} /> Save
            </Button>
          </>
        }
      >
        <div style={{ display: 'grid', gap: 20 }}>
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
    </>
  );
}
