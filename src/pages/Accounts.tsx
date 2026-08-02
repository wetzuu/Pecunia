import { useMemo, useState } from 'react';
import { Spread } from '@/components/book/Spread';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { CrestIcon, ALL_CRESTS } from '@/components/ui/CrestIcon';
import { Modal } from '@/components/ui/Modal';
import { TextInput, Select } from '@/components/ui/Field';
import { StatCard } from '@/components/dashboard/StatCard';
import { useStore } from '@/store/useStore';
import { useToast } from '@/store/useToast';
import { formatCurrency } from '@/lib/format';
import type { Category, CrestId } from '@/types';
import { cx } from '@/lib/utils';

/* The inks available at the desk. */
const PALETTE = [
  '#6b4f3a', '#7d3b3b', '#2f5241', '#33465b', '#96682c',
  '#7a6a86', '#8a5a3c', '#5c5548', '#46685f', '#4a6b4a', '#7d7566',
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
      notify('Section relabelled.', 'gold');
    } else {
      addCategory({ name: name.trim(), crest, color });
      notify('Section added to the index.', 'gold');
    }
    setEditorOpen(false);
  }
  function confirmDelete() {
    if (!deleteTarget || !reassignTo) return;
    deleteCategory(deleteTarget.id, reassignTo);
    notify(`“${deleteTarget.name}” struck from the index; entries refiled.`, 'danger');
    setDeleteTarget(null);
  }

  const totalSpent = [...stats.values()].reduce((sum, s) => sum + s.total, 0);
  const customCount = categories.filter((c) => !c.system).length;

  /* ---------------- verso: the preface ---------------- */
  const left = (
    <div className="page">
      <Card pad={false}>
        <div className="opening opening--compact">
          <div>
            <span className="opening__label">The index</span>
            <span className="opening__figure opening__figure--sm">
              {categories.length}
            </span>
            <p className="opening__note">
              The sections of the book, each with its own tab and mark.
            </p>
          </div>
        </div>
        <div className="notes-row">
          <StatCard label="Standing" value={String(categories.length - customCount)} />
          <StatCard label="Added by hand" value={String(customCount)} />
          <StatCard
            label="Filed this month"
            value={formatCurrency(totalSpent, symbol)}
          />
        </div>
      </Card>

      <Button variant="primary" block onClick={openNew}>
        <Icon name="plus" size={15} /> New section
      </Button>
    </div>
  );

  /* ---------------- recto: the sections themselves ---------------- */
  const right = (
    <div className="page">
      <Card>
        <div className="card__header">
          <h2 className="card__title">Sections</h2>
        </div>

        <div className="account-grid">
          {categories.map((c) => {
            const s = stats.get(c.id) ?? { total: 0, count: 0 };
            return (
              <div
                className="account"
                key={c.id}
                style={{ ['--tab-color' as string]: c.color }}
              >
                <span className="account__crest" style={{ color: c.color }}>
                  <CrestIcon crest={c.crest} size={22} />
                </span>
                <div className="account__body">
                  <div className="account__name">{c.name}</div>
                  <div className="account__meta">
                    {c.system ? 'Standing' : 'Added'}
                  </div>
                  <div className="account__spend">
                    {formatCurrency(s.total, symbol)} · {s.count}{' '}
                    {s.count === 1 ? 'entry' : 'entries'}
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
    </div>
  );

  return (
    <>
      <Spread note="the index" left={left} right={right} />

      {/* Editor */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? 'Relabel this section' : 'A new section'}
        subtitle="Name it, and choose the mark it will carry."
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditorOpen(false)}>Discard</Button>
            <Button variant="primary" onClick={save} disabled={!name.trim()}>
              <Icon name="check" size={16} /> {editing ? 'Save the label' : 'Add to the index'}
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
                placeholder="e.g. Provisions"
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
        title="Strike this section from the index?"
        subtitle="Its entries must be refiled under another section first."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Keep it</Button>
            <Button variant="danger" onClick={confirmDelete} disabled={!reassignTo}>
              <Icon name="trash" size={16} /> Strike it out
            </Button>
          </>
        }
      >
        <div style={{ display: 'grid', gap: 14 }}>
          <p style={{ color: 'var(--ink-soft)', fontSize: 14.5, lineHeight: 1.6 }}>
            Every entry filed under{' '}
            <strong className={cx('serif')} style={{ color: 'var(--ink)' }}>
              {deleteTarget?.name}
            </strong>{' '}
            will be refiled under the section you choose below.
          </p>
          <Select
            label="Refile entries under"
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
