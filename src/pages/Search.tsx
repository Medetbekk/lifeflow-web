// Search results across tasks, events, notes and goals.
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Topbar } from '../components/layout/Topbar';
import { TaskItem } from '../components/features/TaskItem';
import { EmptyState } from '../components/ui/Bits';
import { useData } from '../store/useAppStore';
import { fmtShort } from '../lib/date';

export default function SearchPage() {
  const [params] = useSearchParams();
  const q = (params.get('q') ?? '').trim().toLowerCase();
  const data = useData();
  const navigate = useNavigate();
  const has = (s: string) => s.toLowerCase().includes(q);
  const tasks = data.tasks.filter(t => has(t.title));
  const events = data.events.filter(e => has(e.title) || has(e.place));
  const notes = data.notes.filter(n => has(n.text));
  const goals = data.goals.filter(g => has(g.title) || g.steps.some(s => has(s.title)));
  const total = tasks.length + events.length + notes.length + goals.length;

  return (
    <>
      <Topbar title={`Search: “${params.get('q') ?? ''}”`} subtitle={`${total} results`} />
      {!total && <EmptyState icon="search" text="Nothing found. Try another word." />}
      {!!tasks.length && <section className="card"><h2 className="h3">Tasks</h2><div className="list">{tasks.map(t => <TaskItem key={t.id} task={t} />)}</div></section>}
      {!!events.length && <section className="card"><h2 className="h3">Events</h2>{events.map(e => <button key={e.id} className="row" onClick={() => navigate('/calendar')}><span className="label">{e.title}</span><span className="caption muted">{fmtShort(e.date)} · {e.start}</span></button>)}</section>}
      {!!notes.length && <section className="card"><h2 className="h3">Notes</h2>{notes.map(n => <button key={n.id} className="body-m" style={{ textAlign: 'left' }} onClick={() => navigate('/mind')}>{n.type}: {n.text}</button>)}</section>}
      {!!goals.length && <section className="card"><h2 className="h3">Goals</h2>{goals.map(g => <button key={g.id} className="body-m" style={{ textAlign: 'left' }} onClick={() => navigate('/goals')}>{g.title}</button>)}</section>}
    </>
  );
}
