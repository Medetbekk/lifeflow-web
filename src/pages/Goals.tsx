// Figma screen W12 Goals: goals with steps and a progress bar.
import { useState, type FormEvent } from 'react';
import type { Goal } from '../types';
import { Topbar } from '../components/layout/Topbar';
import { Modal, ConfirmDialog } from '../components/ui/Modal';
import { Button, IconButton } from '../components/ui/Button';
import { Checkbox, SelectField, TextField } from '../components/ui/Fields';
import { EmptyState, ProgressBar } from '../components/ui/Bits';
import { Icon } from '../components/ui/Icon';
import { useAppStore, useData } from '../store/useAppStore';
import { pct, uid } from '../lib/utils';
import { fmtShort, todayISO } from '../lib/date';
import { useToast } from '../components/ui/Toast';

const AREAS = ['Self-development', 'Study', 'Health', 'Money', 'Work', 'Family', 'Hobby'];

function GoalForm({ goal, onClose }: { goal?: Goal; onClose: () => void }) {
  const { addGoal, updateGoal } = useAppStore();
  const toast = useToast();
  const [title, setTitle] = useState(goal?.title ?? '');
  const [area, setArea] = useState(goal?.area ?? 'Self-development');
  const [deadline, setDeadline] = useState(goal?.deadline ?? '');
  const [steps, setSteps] = useState(goal?.steps ?? [{ id: uid(), title: '', done: false }]);
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setError('Please enter your goal');
    const clean = steps.filter(s => s.title.trim()).map(s => ({ ...s, title: s.title.trim() }));
    const values = { title: title.trim(), area, deadline: deadline || null, steps: clean };
    if (goal) updateGoal(goal.id, values); else addGoal({ ...values, createdAt: todayISO() });
    toast(goal ? 'Goal saved' : 'Goal added'); onClose();
  };

  return (
    <Modal title={goal ? 'Edit goal' : 'New goal'} onClose={onClose}>
      <form className="col" style={{ gap: 16 }} onSubmit={submit} noValidate>
        <TextField label="Goal" placeholder="For example: Pass IELTS with 7.0" value={title} autoFocus error={error} onChange={e => { setTitle(e.target.value); setError(''); }} />
        <div className="form-row">
          <SelectField label="Area of life" value={area} onChange={e => setArea(e.target.value)} options={AREAS} />
          <TextField label="Deadline" type="date" value={deadline} onChange={e => setDeadline(e.target.value)} />
        </div>
        <div className="field">
          <span className="label">Steps</span>
          {steps.map((s, i) => (
            <div key={s.id} className="row">
              <input className="input" placeholder={`Step ${i + 1}`} value={s.title} aria-label={`Step ${i + 1}`} onChange={e => setSteps(steps.map(x => (x.id === s.id ? { ...x, title: e.target.value } : x)))} />
              <IconButton icon="trash" label="Remove step" plain className="danger-hover" onClick={() => setSteps(steps.filter(x => x.id !== s.id))} />
            </div>
          ))}
          <Button variant="ghost" size="sm" icon="plus" onClick={() => setSteps([...steps, { id: uid(), title: '', done: false }])} style={{ alignSelf: 'flex-start' }}>Add step</Button>
        </div>
        <div className="modal-actions">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">{goal ? 'Save changes' : 'Add goal'}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function Goals() {
  const data = useData();
  const { toggleStep, deleteGoal } = useAppStore();
  const toast = useToast();
  const [form, setForm] = useState<{ goal?: Goal } | null>(null);
  const [toDelete, setToDelete] = useState<Goal | null>(null);
  const active = data.goals.filter(g => g.steps.length === 0 || g.steps.some(s => !s.done)).length;

  return (
    <>
      <Topbar title="Goals" subtitle={`${active} active · ${data.goals.length - active} reached`} action={<Button icon="plus" onClick={() => setForm({})}>New goal</Button>} />
      {!data.goals.length && <EmptyState icon="target" text="Set your first goal and split it into small steps." action={<Button icon="plus" onClick={() => setForm({})}>New goal</Button>} />}
      <div className="grid g-3">
        {data.goals.map(g => {
          const done = g.steps.filter(s => s.done).length; const p = pct(done, g.steps.length);
          return (
            <section key={g.id} className="card">
              <div className="card-head">
                <div className="feature-icon brand" style={{ background: 'var(--color-bg-primary-soft)' }}><Icon name="target" /></div>
                <div className="row" style={{ gap: 0 }}>
                  <IconButton icon="edit" label={`Edit ${g.title}`} plain onClick={() => setForm({ goal: g })} />
                  <IconButton icon="trash" label={`Delete ${g.title}`} plain className="danger-hover" onClick={() => setToDelete(g)} />
                </div>
              </div>
              <div className="col" style={{ gap: 2 }}>
                <h2 className="h3">{g.title}</h2>
                <p className="caption muted">{g.area}{g.deadline ? ` · by ${fmtShort(g.deadline)}` : ''}</p>
              </div>
              <ProgressBar value={p} label={`${g.title} progress`} color={p === 100 ? 'var(--color-status-success)' : undefined} />
              <p className={`label ${p === 100 ? 'success' : 'brand'}`}>{p === 100 ? 'Goal reached!' : `${p}% · ${done} of ${g.steps.length} steps`}</p>
              <div className="col">{g.steps.map(s => <Checkbox key={s.id} checked={s.done} onChange={() => toggleStep(g.id, s.id)}>{s.title}</Checkbox>)}</div>
            </section>
          );
        })}
      </div>
      {form && <GoalForm goal={form.goal} onClose={() => setForm(null)} />}
      {toDelete && <ConfirmDialog title="Delete this goal?" text={`"${toDelete.title}" and its steps will be deleted.`} onConfirm={() => { deleteGoal(toDelete.id); toast('Goal deleted'); }} onClose={() => setToDelete(null)} />}
    </>
  );
}
