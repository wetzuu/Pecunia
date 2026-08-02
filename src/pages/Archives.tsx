import { useRef, useState } from 'react';
import { Spread } from '@/components/book/Spread';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { TextInput } from '@/components/ui/Field';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useStore } from '@/store/useStore';
import { useToast } from '@/store/useToast';

const CURRENCIES = [
  { symbol: '₱', code: 'PHP' },
  { symbol: '$', code: 'USD' },
  { symbol: '€', code: 'EUR' },
  { symbol: '£', code: 'GBP' },
  { symbol: '¥', code: 'JPY' },
  { symbol: '₹', code: 'INR' },
];

export function Archives() {
  const settings = useStore((s) => s.settings);
  const methods = useStore((s) => s.paymentMethods);
  const updateSettings = useStore((s) => s.updateSettings);
  const addPaymentMethod = useStore((s) => s.addPaymentMethod);
  const deletePaymentMethod = useStore((s) => s.deletePaymentMethod);
  const clearTransactions = useStore((s) => s.clearTransactions);
  const resetAll = useStore((s) => s.resetAll);
  const importState = useStore((s) => s.importState);
  const notify = useToast((s) => s.notify);

  const [newMethod, setNewMethod] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function exportData() {
    const state = useStore.getState();
    const payload = {
      transactions: state.transactions,
      categories: state.categories,
      shortcuts: state.shortcuts,
      budgets: state.budgets,
      paymentMethods: state.paymentMethods,
      settings: state.settings,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pecunia-ledger-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('A copy has been set down.', 'gold');
  }

  function locateExport() {
    notify('Check your browser’s Downloads folder — pages can’t open it directly.', 'gold');
  }

  function importData(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        importState({
          transactions: data.transactions ?? [],
          categories: data.categories ?? undefined,
          shortcuts: data.shortcuts ?? undefined,
          budgets: data.budgets ?? undefined,
          paymentMethods: data.paymentMethods ?? undefined,
          settings: data.settings ?? undefined,
        });
        notify('The copy has been read back in.', 'gold');
      } catch {
        notify('That file could not be read.', 'danger');
      }
    };
    reader.readAsText(file);
  }

  /* ---------------- verso: the keeper's own details ---------------- */
  const left = (
    <div className="page">
      <Card>
        <div className="card__header">
          <h2 className="card__title">The keeper</h2>
        </div>
        <div style={{ display: 'grid', gap: 14 }}>
          <TextInput
            label="Kept by"
            value={settings.stewardName}
            onChange={(e) => updateSettings({ stewardName: e.target.value })}
          />
          <TextInput
            label="This volume"
            value={settings.tagName}
            onChange={(e) => updateSettings({ tagName: e.target.value })}
          />
        </div>
      </Card>

      <Card>
        <div className="card__header">
          <h2 className="card__title">Coin</h2>
        </div>
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="field">
            <span className="field__label">Coin</span>
            <div className="method-list">
              {CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  className="tag-chip"
                  data-active={settings.currencyCode === c.code}
                  onClick={() =>
                    updateSettings({ currencySymbol: c.symbol, currencyCode: c.code })
                  }
                >
                  <span style={{ fontSize: 15 }}>{c.symbol}</span> {c.code}
                </button>
              ))}
            </div>
          </div>
          <div className="form-grid">
            <TextInput
              label="Expected each month"
              prefix={settings.currencySymbol}
              inputMode="decimal"
              value={String(settings.monthlyIncomeTarget)}
              onChange={(e) =>
                updateSettings({
                  monthlyIncomeTarget: parseFloat(e.target.value.replace(/[^0-9.]/g, '')) || 0,
                })
              }
            />
            <TextInput
              label="Intended to keep"
              prefix="%"
              inputMode="decimal"
              value={String(settings.savingsRateTarget)}
              onChange={(e) =>
                updateSettings({
                  savingsRateTarget: parseFloat(e.target.value.replace(/[^0-9.]/g, '')) || 0,
                })
              }
            />
          </div>
        </div>
      </Card>
    </div>
  );

  /* ---------------- recto: the back of the book ---------------- */
  const right = (
    <div className="page">
      {/* Payment methods */}
      <Card>
        <div className="card__header">
          <div>
            <h2 className="card__title">Means of payment</h2>
            <p className="section-head__sub">The purses and cards these entries are drawn from.</p>
          </div>
        </div>
        <div className="method-list" style={{ marginBottom: 16 }}>
          {methods.map((m) => (
            <span className="method-chip" key={m}>
              {m}
              <button
                onClick={() => deletePaymentMethod(m)}
                aria-label={`Remove ${m}`}
                disabled={methods.length <= 1}
              >
                <Icon name="close" size={13} />
              </button>
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, maxWidth: 420 }}>
          <input
            className="input"
            placeholder="Add another…"
            value={newMethod}
            onChange={(e) => setNewMethod(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newMethod.trim()) {
                addPaymentMethod(newMethod.trim());
                setNewMethod('');
              }
            }}
          />
          <Button
            variant="primary"
            onClick={() => {
              if (newMethod.trim()) {
                addPaymentMethod(newMethod.trim());
                setNewMethod('');
              }
            }}
            disabled={!newMethod.trim()}
          >
            <Icon name="plus" size={16} /> Add
          </Button>
        </div>
      </Card>

      {/* Data management */}
      <Card className="danger-zone">
        <div className="card__header">
          <div>
            <h2 className="card__title">The drawer</h2>
            <p className="section-head__sub">Copies kept, copies restored, and the book emptied.</p>
          </div>
        </div>

        <div className="danger-row">
          <div className="danger-row__text">
            <h4>Take a copy</h4>
            <p>Set the whole volume down as a file, to keep or to restore later.</p>
          </div>
          <Button onClick={exportData}>
            <Icon name="download" size={16} /> Export
          </Button>
        </div>

        <div className="danger-row">
          <div className="danger-row__text">
            <h4>Locate</h4>
            <p>Browsers keep exports in your Downloads folder.</p>
          </div>
          <Button onClick={locateExport}>
            <Icon name="search" size={16} /> Locate
          </Button>
        </div>

        <div className="danger-row">
          <div className="danger-row__text">
            <h4>Restore a copy</h4>
            <p>Read a saved file back in. It replaces what is written here now.</p>
          </div>
          <Button onClick={() => fileRef.current?.click()}>
            <Icon name="upload" size={16} /> Import
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importData(f);
              e.target.value = '';
            }}
          />
        </div>

        <div className="danger-row">
          <div className="danger-row__text">
            <h4>Empty the pages</h4>
            <p>Strike out every entry, leaving the index, standing entries, and preferences intact.</p>
          </div>
          <Button variant="danger" onClick={() => setConfirmClear(true)}>
            <Icon name="trash" size={16} /> Clear entries
          </Button>
        </div>

        <div className="danger-row">
          <div className="danger-row__text">
            <h4>Begin a new volume</h4>
            <p>Set every page and preference back to how the book began.</p>
          </div>
          <Button variant="danger" onClick={() => setConfirmReset(true)}>
            <Icon name="repeat" size={16} /> Reset all
          </Button>
        </div>
      </Card>

      <p className="colophon">
        — kept privately in this browser, and nowhere else —
      </p>

      <ConfirmDialog
        open={confirmClear}
        title="Empty every page?"
        message="Every entry will be struck out. The index, standing entries, and preferences remain. This cannot be undone."
        confirmLabel="Empty it"
        cancelLabel="Keep them"
        danger
        onConfirm={() => {
          clearTransactions();
          notify('Every page emptied.', 'danger');
        }}
        onClose={() => setConfirmClear(false)}
      />
      <ConfirmDialog
        open={confirmReset}
        title="Begin a new volume?"
        message="Every entry and allotment will be cleared, and the index, standing entries, and preferences will return to how they began. This cannot be undone."
        confirmLabel="Begin anew"
        cancelLabel="Cancel"
        danger
        onConfirm={() => {
          resetAll();
          notify('A new volume has been opened.', 'gold');
        }}
        onClose={() => setConfirmReset(false)}
      />
    </div>
  );

  return <Spread note="the back of the book" left={left} right={right} />;
}
