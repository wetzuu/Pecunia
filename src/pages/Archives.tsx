import { useRef, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { TextInput } from '@/components/ui/Field';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useStore } from '@/store/useStore';
import { useToast } from '@/store/useToast';
import { isDesktopApp, locateFile, saveExportToDocuments } from '@/lib/desktopExport';

const LAST_EXPORT_PATH_KEY = 'pecunia-last-export-path';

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
  const [lastExportPath, setLastExportPath] = useState<string | null>(() =>
    localStorage.getItem(LAST_EXPORT_PATH_KEY)
  );
  const fileRef = useRef<HTMLInputElement>(null);

  async function exportData() {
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
    const contents = JSON.stringify(payload, null, 2);
    const filename = `serva-ledger-${new Date().toISOString().slice(0, 10)}.json`;

    if (isDesktopApp()) {
      try {
        const path = await saveExportToDocuments(filename, contents);
        setLastExportPath(path);
        localStorage.setItem(LAST_EXPORT_PATH_KEY, path);
        notify('Your data has been exported to Documents/Pecunia.', 'gold');
        return;
      } catch {
        notify('Could not save the export file.', 'danger');
        return;
      }
    }

    const blob = new Blob([contents], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    setLastExportPath(null);
    localStorage.removeItem(LAST_EXPORT_PATH_KEY);
    notify('Your data has been exported.', 'gold');
  }

  async function locateExport() {
    if (!isDesktopApp()) {
      notify('Check your browser’s Downloads folder — pages can’t open it directly.', 'gold');
      return;
    }
    if (!lastExportPath) {
      notify('Export your data first.', 'gold');
      return;
    }
    try {
      await locateFile(lastExportPath);
    } catch {
      notify('Could not locate the exported file.', 'danger');
    }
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
        notify('Your data has been restored.', 'gold');
      } catch {
        notify('That file could not be read.', 'danger');
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="page">
      <div className="settings-grid">
        {/* Profile */}
        <Card>
          <div className="card__header">
            <h2 className="card__title">Profile</h2>
          </div>
          <div style={{ display: 'grid', gap: 14 }}>
            <TextInput
              label="Your name"
              value={settings.stewardName}
              onChange={(e) => updateSettings({ stewardName: e.target.value })}
            />
            <TextInput
              label="Ledger name"
              value={settings.tagName}
              onChange={(e) => updateSettings({ tagName: e.target.value })}
            />
          </div>
        </Card>

        {/* Currency + targets */}
        <Card>
          <div className="card__header">
            <h2 className="card__title">Currency</h2>
          </div>
          <div style={{ display: 'grid', gap: 16 }}>
            <div className="field">
              <span className="field__label">Currency</span>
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
                label="Monthly Income Target"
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
                label="Savings Rate Target"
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

      {/* Payment methods */}
      <Card>
        <div className="card__header">
          <div>
            <h2 className="card__title">Payment methods</h2>
            <p className="section-head__sub">The ways you pay.</p>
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
            placeholder="Add a payment method…"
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
            <h2 className="card__title">Your data</h2>
            <p className="section-head__sub">Export, import, or clear everything.</p>
          </div>
        </div>

        <div className="danger-row">
          <div className="danger-row__text">
            <h4>Export your data</h4>
            <p>Download everything as a JSON file to keep or restore later.</p>
          </div>
          <Button onClick={exportData}>
            <Icon name="download" size={16} /> Export
          </Button>
        </div>

        <div className="danger-row">
          <div className="danger-row__text">
            <h4>Locate</h4>
            <p>
              {isDesktopApp()
                ? 'Open the folder where your last export was saved.'
                : 'Browsers keep exports in your Downloads folder.'}
            </p>
          </div>
          <Button onClick={locateExport} disabled={isDesktopApp() && !lastExportPath}>
            <Icon name="search" size={16} /> Locate
          </Button>
        </div>

        <div className="danger-row">
          <div className="danger-row__text">
            <h4>Import data</h4>
            <p>Load a previously exported file. This replaces your current data.</p>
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
            <h4>Clear all entries</h4>
            <p>Remove every transaction while keeping categories, shortcuts, and settings.</p>
          </div>
          <Button variant="danger" onClick={() => setConfirmClear(true)}>
            <Icon name="trash" size={16} /> Clear entries
          </Button>
        </div>

        <div className="danger-row">
          <div className="danger-row__text">
            <h4>Reset everything</h4>
            <p>Clear all entries and restore categories, shortcuts, and settings to their defaults.</p>
          </div>
          <Button variant="danger" onClick={() => setConfirmReset(true)}>
            <Icon name="repeat" size={16} /> Reset all
          </Button>
        </div>
      </Card>

      <p style={{ textAlign: 'center', color: 'var(--ink-ghost)', fontSize: 12.5 }}>
        Pecunia · Clarity over clutter. Your data stays privately in this browser.
      </p>

      <ConfirmDialog
        open={confirmClear}
        title="Clear all entries?"
        message="Every transaction will be removed. Your categories, shortcuts, and settings remain. This cannot be undone."
        confirmLabel="Clear all"
        cancelLabel="Keep them"
        danger
        onConfirm={() => {
          clearTransactions();
          notify('All entries cleared.', 'danger');
        }}
        onClose={() => setConfirmClear(false)}
      />
      <ConfirmDialog
        open={confirmReset}
        title="Reset everything?"
        message="Every entry and budget will be cleared, and categories, shortcuts, and settings will return to their defaults. This cannot be undone."
        confirmLabel="Reset everything"
        cancelLabel="Cancel"
        danger
        onConfirm={() => {
          resetAll();
          notify('Pecunia has been reset.', 'gold');
        }}
        onClose={() => setConfirmReset(false)}
      />
    </div>
  );
}
