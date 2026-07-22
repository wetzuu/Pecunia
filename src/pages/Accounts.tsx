import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { CrestIcon, ALL_CRESTS } from '@/components/ui/CrestIcon';
import { Modal } from '@/components/ui/Modal';
import { TextInput, Select } from '@/components/ui/Field';
import { useStore } from '@/store/useStore';
import { useToast } from '@/store/useToast';
import { formatCurrency } from '@/lib/format';
import type { Category, CrestId } from '@/types';
import { cx } from '@/lib/utils';

const PALETTE = [
  '#a6674a', '#9a5b46', '#6f7a5a', '#5f7080', '#b8925a',
  '#7a6270', '#b0765a', '#97824d', '#5f8079', '#79855f', '#8a7b60',
];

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
  const [crest, setCrest] = useState<CrestId>('coins');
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
    setCrest('coins');
    setColor(PALETTE[Math.floor(Math.random() * PALETTE.length)]);
    setEditorOpen(true);
  }
  function openEdit(c: Category) {
    setEditing(c);
    setName(c.name);
    setCrest(c.crest);
    setColor(c.color);
    setEditorOpen(true);
  }
  function save() {
    if (!name.trim()) return;
    if (editing) {
      updateCategory(editing.id, { name: name.trim(), crest, color });
      notify('Category updated.', 'gold');
    } else {
      addCategory({ name: name.trim(), crest, color });
      notify('Category added.', 'gold');
    }
    setEditorOpen(false);
  }
  function confirmDelete() {
    if (!deleteTarget || !reassignTo) return;
    deleteCategory(deleteTarget.id, reassignTo);
    notify(`“${deleteTarget.name}” removed; entries moved.`, 'danger');
    setDeleteTarget(null);
  }

  return (
    <div className="page">
      <Card>
        <div className="card__header">
          <div>
            <h2 className="card__title">Categories</h2>
            <p className="section-head__sub">
              How your entries are sorted. Each carries its own simple mark.
            </p>
          </div>
          <Button variant="primary" onClick={openNew}>
            <Icon name="plus" size={16} /> New category
          </Button>
        </div>

        <div className="account-grid">
          {categories.map((c) => {
            const s = stats.get(c.id) ?? { total: 0, count: 0 };
            return (
              <div className="account card--stone" key={c.id}>
                <span className="account__crest" style={{ color: c.color }}>
                  <CrestIcon crest={c.crest} size={26} />
                </span>
                <div className="account__body">
                  <div className="account__name">{c.name}</div>
                  <div className="account__meta">
                    {c.system ? 'Default' : 'Custom'}
                  </div>
                  <div className="account__spend">
                    {formatCurrency(s.total, symbol)} · {s.count} entries
                  </div>
                </div>
                <div className="account__actions">
                  <button
                    className="btn btn--ghost btn--icon btn--sm"
                    onClick={() => openEdit(c)}
                    aria-label={`Edit ${c.name}`}
                  >
                    <Icon name="edit" size={15} />
                  </button>
                  <button
                    className="btn btn--ghost btn--icon btn--sm"
                    onClick={() => {
                      setDeleteTarget(c);
                      setReassignTo(categories.find((x) => x.id !== c.id)?.id ?? '');
                    }}
                    disabled={categories.length <= 1}
                    aria-label={`Delete ${c.name}`}
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Editor */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? 'Edit category' : 'New category'}
        subtitle="Give it a name and a simple mark."
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditorOpen(false)}>Discard</Button>
            <Button variant="primary" onClick={save} disabled={!name.trim()}>
              <Icon name="check" size={16} /> {editing ? 'Save category' : 'Add category'}
            </Button>
          </>
        }
      >
        <div style={{ display: 'grid', gap: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span
              className="account__crest"
              style={{ color, width: 60, height: 60, flexShrink: 0 }}
            >
              <CrestIcon crest={crest} size={30} />
            </span>
            <div style={{ flex: 1 }}>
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
            <span className="field__label">Mark</span>
            <div className="crest-picker">
              {ALL_CRESTS.map((cr) => (
                <button
                  key={cr}
                  type="button"
                  className="crest-picker__opt"
                  data-active={crest === cr}
                  onClick={() => setCrest(cr)}
                  aria-label={cr}
                >
                  <CrestIcon crest={cr} size={20} />
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span className="field__label">Accent</span>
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
        title="Remove this category?"
        subtitle="Its entries will be moved to another category first."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Keep it</Button>
            <Button variant="danger" onClick={confirmDelete} disabled={!reassignTo}>
              <Icon name="trash" size={16} /> Remove category
            </Button>
          </>
        }
      >
        <div style={{ display: 'grid', gap: 14 }}>
          <p style={{ color: 'var(--ink-soft)', fontSize: 14.5, lineHeight: 1.6 }}>
            All entries under{' '}
            <strong className={cx('serif')} style={{ color: 'var(--ink)' }}>
              {deleteTarget?.name}
            </strong>{' '}
            will be moved to the category you choose below.
          </p>
          <Select
            label="Move entries to"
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
    </div>
  );
}
