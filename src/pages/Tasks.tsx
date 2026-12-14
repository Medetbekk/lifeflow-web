// Figma screen W05 Tasks (+ W06 add task modal, W07 delete modal).
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Category, Task } from '../types';
import { Topbar } from '../components/layout/Topbar';
import { TaskItem } from '../components/features/TaskItem';
import { TaskForm } from '../components/features/Forms';
import { ConfirmDialog } from '../components/ui/Modal';
import { CategoryChip, EmptyState, ProgressBar, Tabs } from '../components/ui/Bits';
import { Button } from '../components/ui/Button';
import { useAppStore, useData } from '../store/useAppStore';
import { CATEGORIES, catColor, pct } from '../lib/utils';
import { todayISO } from '../lib/date';
import { useToast } from '../components/ui/Toast';

type Tab = 'today' | 'upcoming' | 'overdue' | 'done' | 'all';

export default function Tasks() {
  const data = useData();
  const deleteTask = useAppStore(s => s.deleteTask);
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as Tab) || 'today';
  const [cat, setCat] = useState<Category | 'All'>('All');
  const [editing, setEditing] = useState<Task | null>(null);
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<Task | null>(null);
  const today = todayISO();

  const groups = useMemo(() => ({
    today: data.tasks.filter(t => t.dueDate === today),
    upcoming: data.tasks.filter(t => !t.done && (t.dueDate === null || t.dueDate > today)),
    overdue: data.tasks.filter(t => !t.done && t.dueDate !== null && t.dueDate < today),
    done: data.tasks.filter(t => t.done),
    all: data.tasks,
  }), [data.tasks, today]);

  const list = groups[tab]
    .filter(t => cat === 'All' || t.category === cat)
    .sort((a, b) => Number(a.done) - Number(b.done) || (a.dueDate ?? '9').localeCompare(b.dueDate ?? '9') || (a.dueTime ?? '').localeCompare(b.dueTime ?? ''));

  const todayDone = groups.today.filter(t => t.done).length;
  const todayPct = pct(todayDone, groups.today.length);

  return (
    <>
      <Topbar title="Tasks" subtitle={`${groups.today.length - todayDone} left for today · ${groups.upcoming.length} upcoming${groups.overdue.length ? ` · ${groups.overdue.length} overdue` : ''}`}
        action={<Button icon="plus" onClick={() => setCreating(true)}>New task</Button>} />
      <div className="grid g-side">
        <section className="card">
          <Tabs<Tab> value={tab} onChange={v => setParams({ tab: v })} tabs={[
            { id: 'today', label: `Today · ${groups.today.length}` },
            { id: 'upcoming', label: `Upcoming · ${groups.upcoming.length}` },
            { id: 'overdue', label: `Overdue · ${groups.overdue.length}` },
            { id: 'done', label: `Done · ${groups.done.length}` },
            { id: 'all', label: 'All' },
          ]} />
          <div className="row wrap" style={{ gap: 8 }} aria-label="Filter by category">
            <button className={`chip ${cat === 'All' ? 'solid' : ''}`} onClick={() => setCat('All')} aria-pressed={cat === 'All'}>All</button>
            {CATEGORIES.map(c => <CategoryChip key={c} category={c} selected={cat === c} onClick={() => setCat(cat === c ? 'All' : c)} />)}
          </div>
          <div className="list">
            {list.map(t => <TaskItem key={t.id} task={t} onEdit={setEditing} onDelete={setToDelete} />)}
            {!list.length && <EmptyState icon="list" text={tab === 'overdue' ? 'Nothing overdue. Nice!' : 'No tasks here yet.'} action={<Button size="sm" icon="plus" onClick={() => setCreating(true)}>New task</Button>} />}
          </div>
        </section>

        <div className="stack">
          <section className="card primary">
            <div className="row between"><div><p className="label">Today</p><p className="body-s">{todayDone} of {groups.today.length} tasks done</p></div><span className="percent">{todayPct}%</span></div>
            <ProgressBar value={todayPct} label="Today's progress" />
          </section>
          <section className="card">
            <h2 className="h3">All tasks by category</h2>
            {CATEGORIES.map(c => {
              const all = data.tasks.filter(t => t.category === c); const d = all.filter(t => t.done).length;
              return (
                <div key={c} className="col">
                  <div className="row between"><CategoryChip category={c} /><span className="caption muted">{d} / {all.length}</span></div>
                  <ProgressBar value={pct(d, all.length)} color={catColor[c]} label={`${c} progress`} />
                </div>
              );
            })}
          </section>
        </div>
      </div>

      {creating && <TaskForm onClose={() => setCreating(false)} />}
      {editing && <TaskForm task={editing} onClose={() => setEditing(null)} />}
      {toDelete && <ConfirmDialog title="Delete this task?" text={`"${toDelete.title}" will be deleted. This action cannot be undone.`}
        onConfirm={() => { deleteTask(toDelete.id); toast('Task deleted'); }} onClose={() => setToDelete(null)} />}
    </>
  );
}
