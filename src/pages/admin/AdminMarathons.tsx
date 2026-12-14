// Figma screen W13 Admin — Marathons: create, edit, publish, hide and delete marathons.
import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Marathon } from '../../types';
import { Topbar } from '../../components/layout/Topbar';
import { Button, IconButton } from '../../components/ui/Button';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';
import { RadioGroup, TextArea, TextField } from '../../components/ui/Fields';
import { useAppStore } from '../../store/useAppStore';
import { useMarathonStats } from './stats';
import { uid } from '../../lib/utils';
import { todayISO } from '../../lib/date';
import { useToast } from '../../components/ui/Toast';

/** Weeks are edited as text: one line per week — "Week title: task 1; task 2; task 3". */
const weeksToText = (m?: Marathon) => (m?.weeks ?? []).map(w => `${w.title}: ${w.tasks.join('; ')}`).join('\n');
const textToWeeks = (t: string) => t.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
  const [title, rest = ''] = l.split(':');
  return { title: title.trim(), tasks: rest.split(';').map(x => x.trim()).filter(Boolean) };
});

function MarathonEditor({ marathon, onClose }: { marathon?: Marathon; onClose: () => void }) {
  const saveMarathon = useAppStore(s => s.saveMarathon);
  const toast = useToast();
  const [title, setTitle] = useState(marathon?.title ?? '');
  const [description, setDescription] = useState(marathon?.description ?? '');
  const [days, setDays] = useState(String(marathon?.durationDays ?? 30));
  const [weeks, setWeeks] = useState(weeksToText(marathon) || 'Start: Task one; Task two; Task three');
  const [status, setStatus] = useState<'Live' | 'Draft'>(marathon?.status ?? 'Draft');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const w = textToWeeks(weeks);
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = 'Please enter a title';
    if (!(Number(days) >= 7)) errs.days = 'At least 7 days';
    if (!w.length || w.some(x => !x.tasks.length)) errs.weeks = 'Every week needs a title and at least one task';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    saveMarathon({ id: marathon?.id ?? uid(), createdAt: marathon?.createdAt ?? todayISO(), title: title.trim(), description: description.trim(), durationDays: Number(days), weeks: w, status });
    toast(status === 'Live' ? 'Marathon is live' : 'Saved as draft'); onClose();
  };

  return (
    <Modal title={marathon ? 'Edit marathon' : 'Create marathon'} onClose={onClose}>
      <form className="col" style={{ gap: 16 }} onSubmit={submit} noValidate>
        <TextField label="Title" value={title} autoFocus error={errors.title} onChange={e => setTitle(e.target.value)} />
        <TextArea label="Description" value={description} rows={2} onChange={e => setDescription(e.target.value)} />
        <div className="form-row">
          <TextField label="Duration, days" inputMode="numeric" value={days} error={errors.days} onChange={e => setDays(e.target.value)} />
          <RadioGroup label="Status" name="status" value={status} options={['Draft', 'Live']} onChange={setStatus} />
        </div>
        <TextArea label="Weeks and daily tasks" rows={7} value={weeks} error={errors.weeks} helper="One line per week: Week title: task 1; task 2; task 3" onChange={e => setWeeks(e.target.value)} />
        <div className="modal-actions">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">{status === 'Live' ? 'Publish' : 'Save draft'}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminMarathons() {
  const stats = useMarathonStats();
  const { saveMarathon, deleteMarathon } = useAppStore();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [editing, setEditing] = useState<Marathon | null>(null);
  const [toDelete, setToDelete] = useState<Marathon | null>(null);
  const creating = params.get('new') === '1';

  return (
    <>
      <Topbar title="Marathons" subtitle="Admin panel" action={<Button icon="plus" onClick={() => setParams({ new: '1' })}>Create marathon</Button>} />
      <section className="card">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Name</th><th>Length</th><th>Weeks</th><th>Users</th><th>Finished</th><th>Status</th><th /></tr></thead>
            <tbody>
              {stats.map(({ m, joined, finished }) => (
                <tr key={m.id}>
                  <td><span className="body-m strong">{m.title}</span><br /><span className="caption muted">{m.description.slice(0, 60)}{m.description.length > 60 ? '…' : ''}</span></td>
                  <td className="muted">{m.durationDays} days</td>
                  <td className="muted">{m.weeks.length}</td>
                  <td className="muted">{joined}</td>
                  <td className="muted">{finished}</td>
                  <td>
                    <button className="tag" title="Click to change status" onClick={() => { saveMarathon({ ...m, status: m.status === 'Live' ? 'Draft' : 'Live' }); toast(m.status === 'Live' ? 'Hidden from users' : 'Published'); }}
                      style={{ cursor: 'pointer', ['--tag-bg' as string]: m.status === 'Live' ? 'var(--color-status-success-soft)' : 'var(--color-bg-subtle)', ['--tag-fg' as string]: m.status === 'Live' ? 'var(--color-status-success)' : 'var(--color-text-secondary)' }}>{m.status}</button>
                  </td>
                  <td><div className="row" style={{ gap: 0, justifyContent: 'flex-end' }}>
                    <IconButton icon="edit" label={`Edit ${m.title}`} plain onClick={() => setEditing(m)} />
                    <IconButton icon="trash" label={`Delete ${m.title}`} plain className="danger-hover" onClick={() => setToDelete(m)} />
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {creating && <MarathonEditor onClose={() => setParams({})} />}
      {editing && <MarathonEditor marathon={editing} onClose={() => setEditing(null)} />}
      {toDelete && <ConfirmDialog title="Delete this marathon?" text={`"${toDelete.title}" will be deleted for all users.`} onConfirm={() => { deleteMarathon(toDelete.id); toast('Marathon deleted'); }} onClose={() => setToDelete(null)} />}
    </>
  );
}
