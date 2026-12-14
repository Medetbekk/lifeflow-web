// Figma screen W11 Mind: write down everything on your mind, turn notes into tasks or goals.
import { useState, type FormEvent } from 'react';
import type { Note, NoteType } from '../types';
import { Topbar } from '../components/layout/Topbar';
import { useQuickAdd } from '../components/layout/QuickAdd';
import { Button, IconButton } from '../components/ui/Button';
import { EmptyState } from '../components/ui/Bits';
import { ConfirmDialog } from '../components/ui/Modal';
import { useAppStore, useData } from '../store/useAppStore';
import { NOTE_TYPES, noteStyle, uid } from '../lib/utils';
import { relativeDay, todayISO, toISO } from '../lib/date';
import { useToast } from '../components/ui/Toast';

export default function Mind() {
  const data = useData();
  const { addNote, deleteNote, addGoal } = useAppStore();
  const quickAdd = useQuickAdd();
  const toast = useToast();
  const [text, setText] = useState('');
  const [type, setType] = useState<NoteType>('Idea');
  const [filter, setFilter] = useState<NoteType | 'All'>('All');
  const [toDelete, setToDelete] = useState<Note | null>(null);

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addNote({ type, text: text.trim(), createdAt: new Date().toISOString() });
    setText(''); toast('Note saved');
  };
  const notes = data.notes.filter(n => filter === 'All' || n.type === filter);
  const count = (t: NoteType) => data.notes.filter(n => n.type === t).length;

  return (
    <>
      <Topbar title="Mind" subtitle="Write down everything on your mind" />
      <form className="card" onSubmit={save} style={{ gap: 12 }}>
        <div className="row wrap" style={{ gap: 8 }}>
          {NOTE_TYPES.map(t => (
            <button type="button" key={t} className="tag" aria-pressed={type === t} onClick={() => setType(t)}
              style={{ ['--tag-bg' as string]: noteStyle[t].bg, outline: type === t ? '2px solid var(--color-border-focus)' : 'none', cursor: 'pointer' }}>{t}</button>
          ))}
        </div>
        <div className="row">
          <input className="input" placeholder="What's on your mind? Write an idea, a wish, a plan or a worry…" value={text} onChange={e => setText(e.target.value)} aria-label="New note" />
          <Button type="submit" disabled={!text.trim()}>Save</Button>
        </div>
      </form>

      <div className="row wrap" style={{ gap: 8 }}>
        <button className={`chip ${filter === 'All' ? 'solid' : ''}`} onClick={() => setFilter('All')}>All · {data.notes.length}</button>
        {NOTE_TYPES.map(t => <button key={t} className={`chip ${filter === t ? 'selected' : ''}`} style={{ background: noteStyle[t].bg }} onClick={() => setFilter(filter === t ? 'All' : t)}>{t}s · {count(t)}</button>)}
      </div>

      {!notes.length && <EmptyState icon="idea" text="No notes here yet. Write the first one above." />}
      <div className="notes">
        {notes.map(n => (
          <article key={n.id} className="card">
            <div className="card-head">
              <span className="tag" style={{ ['--tag-bg' as string]: noteStyle[n.type].bg }}>{n.type}</span>
              <div className="row" style={{ gap: 4 }}>
                <span className="caption muted">{relativeDay(toISO(new Date(n.createdAt)))}</span>
                <IconButton icon="trash" label="Delete note" plain className="danger-hover" onClick={() => setToDelete(n)} />
              </div>
            </div>
            <p className="body-m">{n.text}</p>
            <div className="row" style={{ gap: 16 }}>
              <button className="link" onClick={() => quickAdd({ kind: 'task', initial: { title: n.text.slice(0, 80) } })}>Make a task</button>
              <button className="link" onClick={() => { addGoal({ title: n.text.slice(0, 80), area: 'Self-development', deadline: null, steps: [{ id: uid(), title: 'First step', done: false }], createdAt: todayISO() }); toast('Goal created — see Goals'); }}>Make a goal</button>
            </div>
          </article>
        ))}
      </div>
      {toDelete && <ConfirmDialog title="Delete this note?" text="This note will be deleted." onConfirm={() => { deleteNote(toDelete.id); toast('Note deleted'); }} onClose={() => setToDelete(null)} />}
    </>
  );
}
