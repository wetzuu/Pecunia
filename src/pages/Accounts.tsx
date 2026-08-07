import { useMemo, useState } from 'react';
import { Sheet, Section, Stack } from '@/components/desk/Sheet';
import { Button } from '@/components/ui/Button';
import { Icon, ICON } from '@/components/ui/Icon';
import { CategoryIcon, CATEGORY_ICONS } from '@/components/ui/CategoryIcon';
import { Modal } from '@/components/ui/Modal';
import { TextInput, Select } from '@/components/ui/Field';
import { StatCard } from '@/components/dashboard/StatCard';
import { useStore } from '@/store/useStore';
import { useToast } from '@/store/useToast';
import { formatCurrency } from '@/lib/format';
import type { Category, CategoryIconId } from '@/types';

/* The colours a category tab can be marked with. */
const PALETTE = [
  '#6b4f3a', '#7d3b3b', '#2f5241', '#33465b', '#96682c',
  '#7a6a86', '#8a5a3c', '#5c5548', '#46685f', '#4a6b4a', '#7d7566',
];

/**
 * The category list: one card per category, each with its colour
 * tab, its icon, and what has been recorded against it.
 */
export function Accounts() {
  const categories = useStore((s) => s.categories);
  const transactions = useStore((s) => s.transactions);
  const symbol = useStore((s) => s.settings.currencySymbol);
  const addCategory = useStore((s) => s.addCategory);
  const updateCategory = useStore((s) => s.updateCategory);
  const deleteCategory = useStore((s) => s.deleteCategory);
  const notify = useToast((s) => s.notify);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<CategoryIconId>('other');
  const [color, setColor] = useState(PALETTE[0]);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [reassignTo, setReassignTo] = useState('');

  const stats = useMemo(() => {
    const map = new Map<string, { total: number; count: number }>();
    for (const t of transactions) {
      if (t.type !== 'expense') continue;
      const e = map.get(t.categoryId) ?? { total: 0, count: 0 };
      e.total += t.amount;
      e.count += 1;
      map.set(t.categoryId, e);
    }
    return map;
  }, [transactions]);

  function openNew() {
    setEditing(null);
    setName('');
    setIcon('other');
    setColor(PALETTE[Math.floor(Math.random() * PALETTE.length)]);
    setEditorOpen(true);
  }
  function openEdit(c: Category) {
    setEditing(c);
    setName(c.name);
    setIcon(c.icon);
    setColor(c.color);
    setEditorOpen(true);
  }
  function save() {
    if (!name.trim()) return;
    if (editing) {
      updateCategory(editing.id, { name: name.trim(), icon, color });
      notify('Category updated.', 'gold');
    } else {
      addCategory({ name: name.trim(), icon, color });
      notify('Category added.', 'gold');
    }
    setEditorOpen(false);
  }
  function confirmDelete() {
    if (!deleteTarget || !reassignTo) return;
    deleteCategory(deleteTarget.id, reassignTo);
    notify(`“${deleteTarget.name}” deleted. Its transactions were moved.`, 'danger');
    setDeleteTarget(null);
  }

  const totalSpent = [...stats.values()].reduce((sum, s) => sum + s.total, 0);
  const customCount = categories.filter((c) => !c.system).length;

  return (
    <>
      <Sheet
        note="Groups used to organise transactions."
        actions={
          <Button variant="primary" onClick={openNew}>
            <Icon name="plus" size={ICON.sm} /> Add category
          </Button>
        }
      >
        <Stack>
          <div className="figures">
            <StatCard label="Categories" value={String(categories.length)} />
            <StatCard label="Default" value={String(categories.length - customCount)} />
            <StatCard label="Custom" value={String(customCount)} />
            <StatCard
              label="Total spent"
              value={formatCurrency(totalSpent, symbol)}
              footNote="all time"
            />
          </div>

          <Section title="All categories" note="Default categories first.">
            <div className="card-drawer">
              {categories.map((c) => {
                const s = stats.get(c.id) ?? { total: 0, count: 0 };
                return (
                  <div
                    className="index-card"
                    key={c.id}
                    style={{ ['--tab-color' as string]: c.color }}
                  >
                    <span className="index-card__mark" style={{ color: c.color }}>
                      <CategoryIcon icon={c.icon} size={20} />
                    </span>
                    <div className="index-card__body">
                      <div className="index-card__name">{c.name}</div>
                      <div className="index-card__meta">
                        {c.system ? 'Default' : 'Custom'}
                      </div>
                      <div className="index-card__spend">
                        {formatCurrency(s.total, symbol)} · {s.count}{' '}
                        {s.count === 1 ? 'transaction' : 'transactions'}
                      </div>
                    </div>
                    <div className="index-card__actions">
                      <button
                        className="btn btn--icon btn--sm"
                        onClick={() => openEdit(c)}
                        aria-label={`Edit ${c.name}`}
                      >
                        <Icon name="edit" size={ICON.sm} />
                      </button>
                      <button
                        className="btn btn--icon btn--sm"
                        onClick={() => {
                          setDeleteTarget(c);
                          setReassignTo(categories.find((x) => x.id !== c.id)?.id ?? '');
                        }}
                        disabled={categories.length <= 1}
                        aria-label={`Delete ${c.name}`}
                      >
                        <Icon name="trash" size={ICON.sm} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>
        </Stack>
      </Sheet>

      {/* Editor */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? 'Edit category' : 'Add category'}
        subtitle="Name it, then choose an icon and a colour."
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditorOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={save} disabled={!name.trim()}>
              <Icon name="check" size={ICON.sm} />{' '}
              {editing ? 'Save changes' : 'Add category'}
            </Button>
          </>
        }
      >
        <div style={{ display: 'grid', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span
              className="index-card__mark"
              style={{ color, width: 54, height: 54, flexShrink: 0 }}
            >
              <CategoryIcon icon={icon} size={28} />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <TextInput
                label="Name"
                placeholder="e.g. Groceries"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </div>
          </div>

          <div className="field">
            <span className="field__label">Icon</span>
            <div className="icon-picker">
              {CATEGORY_ICONS.map((id) => (
                <button
                  key={id}
                  type="button"
                  className="icon-picker__opt"
                  data-active={icon === id}
                  onClick={() => setIcon(id)}
                  aria-label={id}
                >
                  <CategoryIcon icon={id} size={20} />
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span className="field__label">Colour</span>
            <div className="color-picker">
              {PALETTE.map((p) => (
                <button
                  key={p}
                  type="button"
                  className="color-dot"
                  data-active={color === p}
                  style={{ background: p }}
                  onClick={() => setColor(p)}
                  aria-label={`Colour ${p}`}
                />
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* Delete + reassign */}
      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Delete this category?"
        subtitle="Its transactions must be moved to another category first."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={confirmDelete} disabled={!reassignTo}>
              <Icon name="trash" size={ICON.sm} /> Delete category
            </Button>
          </>
        }
      >
        <div style={{ display: 'grid', gap: 16 }}>
          <p style={{ color: 'var(--ink-soft)', fontSize: 14, lineHeight: 1.65 }}>
            Every transaction in{' '}
            <strong style={{ color: 'var(--ink)', fontWeight: 600 }}>
              {deleteTarget?.name}
            </strong>{' '}
            will be moved to the category you choose below.
          </p>
          <Select
            label="Move transactions to"
            value={reassignTo}
            onChange={(e) => setReassignTo(e.target.value)}
          >
            {categories
              .filter((c) => c.id !== deleteTarget?.id)
              .map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
          </Select>
        </div>
      </Modal>
    </>
  );
}
