// Figma screen W09 Money: monthly budget, expenses and income, spending by category.
import { useState, type FormEvent } from 'react';
import type { Transaction } from '../types';
import { Topbar } from '../components/layout/Topbar';
import { useQuickAdd } from '../components/layout/QuickAdd';
import { Button, IconButton } from '../components/ui/Button';
import { EmptyState, ProgressBar } from '../components/ui/Bits';
import { Modal, ConfirmDialog } from '../components/ui/Modal';
import { TextField } from '../components/ui/Fields';
import { Icon } from '../components/ui/Icon';
import { useAppStore, useData } from '../store/useAppStore';
import { EXPENSE_CATEGORIES, expenseColors, money, pct } from '../lib/utils';
import { fmtMonth, fmtShort, parseISO, toISO, todayISO } from '../lib/date';
import { useToast } from '../components/ui/Toast';

export default function Money() {
  const data = useData();
  const { deleteTransaction, setBudget } = useAppStore();
  const quickAdd = useQuickAdd();
  const toast = useToast();
  const [month, setMonth] = useState(todayISO().slice(0, 7));
  const [editBudget, setEditBudget] = useState(false);
  const [toDelete, setToDelete] = useState<Transaction | null>(null);

  const list = data.transactions.filter(t => t.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date));
  const spent = list.filter(t => t.kind === 'expense').reduce((s, t) => s + t.amount, 0);
  const income = list.filter(t => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  const left = data.monthlyBudget - spent;
  const usedPct = pct(spent, data.monthlyBudget);
  const byCat = EXPENSE_CATEGORIES.map((c, i) => ({ c, color: expenseColors[i], sum: list.filter(t => t.kind === 'expense' && t.category === c).reduce((s, t) => s + t.amount, 0) }))
    .filter(x => x.sum > 0).sort((a, b) => b.sum - a.sum);
  const max = byCat[0]?.sum ?? 1;
  const shift = (n: number) => { const d = parseISO(`${month}-01`); d.setMonth(d.getMonth() + n); setMonth(toISO(d).slice(0, 7)); };

  return (
    <>
      <Topbar title="Money" subtitle={fmtMonth(`${month}-01`)} action={<Button icon="plus" onClick={() => quickAdd({ kind: 'expense' })}>Add expense</Button>} />
      <div className="row">
        <IconButton icon="chevronLeft" label="Previous month" onClick={() => shift(-1)} />
        <IconButton icon="chevronRight" label="Next month" onClick={() => shift(1)} />
        <span className="label">{fmtMonth(`${month}-01`)}</span>
        <span className="grow" />
        <Button variant="secondary" size="sm" icon="plus" onClick={() => quickAdd({ kind: 'income' })}>Add income</Button>
      </div>

      {usedPct >= 90 && (
        <div className="card compact" role="alert" style={{ background: usedPct >= 100 ? 'var(--color-status-error-soft)' : 'var(--color-status-warning-soft)', boxShadow: 'none', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <span className={usedPct >= 100 ? 'error-text' : ''} style={{ color: usedPct >= 100 ? undefined : 'var(--color-status-warning)' }}><Icon name="wallet" /></span>
          <span className="body-m strong">{usedPct >= 100 ? `You are over budget by ${money(-left)}.` : `You used ${usedPct}% of your budget. Be careful with spending.`}</span>
        </div>
      )}

      <div className="grid g-3">
        <section className="card">
          <div className="card-head"><span className="body-s muted">Left this month</span><button className="link" onClick={() => setEditBudget(true)}>Edit budget</button></div>
          <span className={`stat-value ${left < 0 ? 'error-text' : ''}`}>{money(left)}</span>
          <ProgressBar value={100 - usedPct} color={left < 0 ? 'var(--color-status-error)' : undefined} label="Budget left" />
          <span className="caption muted">of {money(data.monthlyBudget)} budget</span>
        </section>
        <section className="card"><span className="body-s muted">Spent</span><span className="stat-value">{money(spent)}</span><span className="caption muted">{usedPct}% of budget</span></section>
        <section className="card"><span className="body-s muted">Income</span><span className="stat-value success">{money(income)}</span><span className="caption muted">{list.filter(t => t.kind === 'income').length} payments</span></section>
      </div>

      <div className="grid g-2">
        <section className="card">
          <h2 className="h3">Spending by category</h2>
          {byCat.map(x => (
            <div key={x.c} className="col">
              <div className="row between"><span className="body-m">{x.c}</span><span className="body-s muted">{money(x.sum)} · {pct(x.sum, spent)}%</span></div>
              <ProgressBar value={(x.sum / max) * 100} color={x.color} label={x.c} />
            </div>
          ))}
          {!byCat.length && <p className="body-s muted">No expenses this month.</p>}
        </section>
        <section className="card">
          <h2 className="h3">Transactions</h2>
          {list.map(t => (
            <div key={t.id} className="row">
              <span className="circle" style={{ background: t.kind === 'income' ? 'var(--color-status-success-soft)' : 'var(--color-bg-subtle)', color: t.kind === 'income' ? 'var(--color-status-success)' : 'var(--color-icon-default)' }}>
                <Icon name={t.kind === 'income' ? 'arrowDown' : 'arrowUp'} size={16} />
              </span>
              <div className="col grow" style={{ gap: 0 }}><span className="body-m strong">{t.note || t.category}</span><span className="caption muted">{t.category} · {fmtShort(t.date)}</span></div>
              <span className={`body-m strong ${t.kind === 'income' ? 'success' : ''}`}>{t.kind === 'income' ? '+' : '−'}{money(t.amount)}</span>
              <IconButton icon="trash" label="Delete transaction" plain className="danger-hover" onClick={() => setToDelete(t)} />
            </div>
          ))}
          {!list.length && <EmptyState icon="wallet" text="No transactions in this month." />}
        </section>
      </div>

      {editBudget && <BudgetForm value={data.monthlyBudget} onSave={v => { setBudget(v); toast('Budget saved'); }} onClose={() => setEditBudget(false)} />}
      {toDelete && <ConfirmDialog title="Delete this transaction?" text={`${toDelete.note || toDelete.category} · ${money(toDelete.amount)}`} onConfirm={() => { deleteTransaction(toDelete.id); toast('Transaction deleted'); }} onClose={() => setToDelete(null)} />}
    </>
  );
}

function BudgetForm({ value, onSave, onClose }: { value: number; onSave: (v: number) => void; onClose: () => void }) {
  const [v, setV] = useState(String(value));
  const [error, setError] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = Number(v.replace(/[\s,]/g, ''));
    if (!n || n <= 0) return setError('Enter an amount bigger than 0');
    onSave(n); onClose();
  };
  return (
    <Modal title="Monthly budget" onClose={onClose} size="sm">
      <form className="col" style={{ gap: 16 }} onSubmit={submit} noValidate>
        <TextField label="Budget, KZT" inputMode="numeric" value={v} autoFocus error={error} onChange={e => { setV(e.target.value); setError(''); }} />
        <div className="modal-actions"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit">Save</Button></div>
      </form>
    </Modal>
  );
}
