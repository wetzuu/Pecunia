import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { TextInput, TextArea, Select, Field } from '@/components/ui/Field';
import { InkStamp } from '@/components/ui/InkStamp';
import { Icon, ICON } from '@/components/ui/Icon';
import { useFinanceStore } from '@/store/useFinanceStore';
import { useTransactionEditor } from '@/store/useTransactionEditor';
import { useToastStore } from '@/store/useToastStore';
import type { RecurringInterval, TransactionType } from '@/types';
import { cx } from '@/lib/utils';

function todayParts() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

interface FormState {
  type: TransactionType;
  title: string;
  amount: string;
  categoryId: string;
  date: string;
  time: string;
  notes: string;
  paymentMethod: string;
  recurring: '' | RecurringInterval;
}

export function TransactionEditor() {
  const { open, editing, defaultType, close } = useTransactionEditor();
  const categories = useFinanceStore((s) => s.categories);
  const paymentMethods = useFinanceStore((s) => s.paymentMethods);
  const symbol = useFinanceStore((s) => s.settings.currencySymbol);
  const addTransaction = useFinanceStore((s) => s.addTransaction);
  const updateTransaction = useFinanceStore((s) => s.updateTransaction);
  const notify = useToastStore((s) => s.notify);

  const [form, setForm] = useState<FormState>(() => blank(defaultType, categories[0]?.id, paymentMethods[0]));
  const [sealing, setSealing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function blank(type: TransactionType, catId?: string, method?: string): FormState {
    const t = todayParts();
    return {
      type,
      title: '',
      amount: '',
      categoryId: catId ?? '',
      date: t.date,
      time: t.time,
      notes: '',
      paymentMethod: method ?? 'Cash',
      recurring: '',
    };
  }

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        type: editing.type,
        title: editing.title,
        amount: String(editing.amount),
        categoryId: editing.categoryId,
        date: editing.date,
        time: editing.time,
        notes: editing.notes ?? '',
        paymentMethod: editing.paymentMethod,
        recurring: editing.recurring ?? '',
      });
    } else {
      setForm(blank(defaultType, categories[0]?.id, paymentMethods[0]));
    }
    setError(null);
    setSealing(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing, defaultType]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amount = parseFloat(form.amount);
    if (!form.title.trim()) return setError('An entry needs a name.');
    if (!Number.isFinite(amount) || amount <= 0)
      return setError('Write a sum greater than nothing.');
    if (!form.categoryId) return setError('File it under a section.');

    const payload = {
      type: form.type,
      title: form.title.trim(),
      amount: Math.round(amount * 100) / 100,
      categoryId: form.categoryId,
      date: form.date,
      time: form.time,
      notes: form.notes.trim() || undefined,
      paymentMethod: form.paymentMethod,
      recurring: form.recurring || undefined,
    };

    if (editing) {
      updateTransaction(editing.id, payload);
      notify('Transaction updated.', 'gold');
      close();
    } else {
      setSealing(true);
      addTransaction(payload);
      window.setTimeout(() => {
        notify(
          form.type === 'income' ? 'Income added.' : 'Expense added.',
          form.type === 'income' ? 'income' : 'gold',
        );
        close();
      }, 780);
    }
  }

  const footer = (
    <>
      <Button variant="ghost" onClick={close} type="button">
        Cancel
      </Button>
      <Button variant="primary" type="submit" form="txn-form" disabled={sealing}>
        <Icon name="check" size={ICON.md} />
        {editing ? 'Save changes' : 'Add transaction'}
      </Button>
    </>
  );

  return (
    <Modal
      open={open}
      onClose={close}
      title={editing ? 'Edit transaction' : 'Add transaction'}
      subtitle={
        editing
          ? 'Change the details of this transaction.'
          : 'Record income or an expense.'
      }
      footer={footer}
    >
      <AnimatePresence>
        {sealing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 5,
              display: 'grid',
              placeItems: 'center',
              background: 'rgba(250, 246, 237, 0.86)',
              backdropFilter: 'blur(2px)',
            }}
          >
            <InkStamp tone={form.type === 'income' ? 'moss' : 'clay'} />
          </motion.div>
        )}
      </AnimatePresence>

      <form id="txn-form" onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
        {}
        <div className="type-toggle" role="group" aria-label="Transaction type">
          {(['expense', 'income'] as TransactionType[]).map((t) => (
            <button
              key={t}
              type="button"
              className={cx('type-toggle__opt', form.type === t && 'is-active')}
              data-kind={t}
              onClick={() => set('type', t)}
              aria-pressed={form.type === t}
            >
              <Icon name={t === 'income' ? 'arrowUp' : 'arrowDown'} size={16} />
              {t === 'income' ? 'Income' : 'Expense'}
            </button>
          ))}
        </div>

        <div className="form-grid">
          <TextInput
            label="Description"
            placeholder="e.g. Lunch"
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            autoFocus
          />
          <TextInput
            label="Amount"
            prefix={symbol}
            inputMode="decimal"
            placeholder="0"
            value={form.amount}
            onChange={(e) => set('amount', e.target.value.replace(/[^0-9.]/g, ''))}
          />
        </div>

        <div className="form-grid">
          <Select
            label="Category"
            value={form.categoryId}
            onChange={(e) => set('categoryId', e.target.value)}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select
            label="Payment method"
            value={form.paymentMethod}
            onChange={(e) => set('paymentMethod', e.target.value)}
          >
            {paymentMethods.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
        </div>

        <div className="form-grid">
          <Field label="Date">
            <input
              className="input"
              type="date"
              value={form.date}
              onChange={(e) => set('date', e.target.value)}
            />
          </Field>
          <Field label="Time">
            <input
              className="input"
              type="time"
              value={form.time}
              onChange={(e) => set('time', e.target.value)}
            />
          </Field>
        </div>

        <Select
          label="Repeat"
          hint="For the sums that come round again — rent, dues, subscriptions."
          value={form.recurring}
          onChange={(e) => set('recurring', e.target.value as FormState['recurring'])}
        >
          <option value="">Does not repeat</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </Select>

        <TextArea
          label="Notes"
          placeholder="Optional details"
          value={form.notes}
          onChange={(e) => set('notes', e.target.value)}
        />

        {error && (
          <div className="form-error" role="alert">
            <Icon name="close" size={ICON.md} />
            {error}
          </div>
        )}
      </form>
    </Modal>
  );
}
