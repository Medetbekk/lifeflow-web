// Modal forms used from many pages: task, event, expense/income, note.
import { useState, type FormEvent } from 'react';
import type { CalendarEvent, Category, NoteType, Priority, Task, Transaction } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { CATEGORIES, EXPENSE_CATEGORIES, INCOME_CATEGORIES, NOTE_TYPES, PRIORITIES } from '../../lib/utils';
import { timeToMinutes, todayISO } from '../../lib/date';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { RadioGroup, SelectField, TextArea, TextField } from '../ui/Fields';
import { useToast } from '../ui/Toast';

const catOptions = CATEGORIES.map(c => ({ value: c, label: c === 'Self-dev' ? 'Self-development' : c }));

/* ---------------- Task ---------------- */
export function TaskForm({ task, initial, onClose }: { task?: Task; initial?: Partial<Task>; onClose: () => void }) {
  const { addTask, updateTask } = useAppStore();
  const toast = useToast();
  const start = { ...initial, ...task };
  const [title, setTitle] = useState(start.title ?? '');
  const [category, setCategory] = useState<Category>(start.category ?? 'Study');
  const [priority, setPriority] = useState<Priority>(start.priority ?? 'Medium');
  const [dueDate, setDueDate] = useState(start.dueDate ?? todayISO());
  const [dueTime, setDueTime] = useState(start.dueTime ?? '');
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setError('Please enter a title');
    const values = { title: title.trim(), category, priority, dueDate: dueDate || null, dueTime: dueTime || null };
    if (task) { updateTask(task.id, values); toast('Task saved'); }
    else { addTask({ ...values, done: false, createdAt: todayISO() }); toast('Task added'); }
    onClose();
  };

  return (
    <Modal title={task ? 'Edit task' : 'New task'} onClose={onClose}>
      <form className="col" style={{ gap: 16 }} onSubmit={submit} noValidate>
        <TextField label="Title" placeholder="Enter task title" value={title} autoFocus error={error}
          onChange={e => { setTitle(e.target.value); setError(''); }} />
        <div className="form-row">
          <SelectField label="Category" value={category} onChange={e => setCategory(e.target.value as Category)} options={catOptions} />
          <TextField label="Due date" type="date" value={dueDate ?? ''} onChange={e => setDueDate(e.target.value)} />
          <TextField label="Time" type="time" value={dueTime} onChange={e => setDueTime(e.target.value)} />
        </div>
        <RadioGroup label="Priority" name="priority" value={priority} options={PRIORITIES} onChange={setPriority} />
        <div className="modal-actions">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">{task ? 'Save changes' : 'Save task'}</Button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------- Event ---------------- */
export function EventForm({ event, initial, onClose, onDelete }: { event?: CalendarEvent; initial?: Partial<CalendarEvent>; onClose: () => void; onDelete?: () => void }) {
  const { addEvent, updateEvent } = useAppStore();
  const toast = useToast();
  const s = { ...initial, ...event };
  const [title, setTitle] = useState(s.title ?? '');
  const [date, setDate] = useState(s.date ?? todayISO());
  const [start, setStart] = useState(s.start ?? '09:00');
  const [end, setEnd] = useState(s.end ?? '10:00');
  const [category, setCategory] = useState<Category>(s.category ?? 'Study');
  const [place, setPlace] = useState(s.place ?? '');
  const [errors, setErrors] = useState<{ title?: string; time?: string }>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!title.trim()) errs.title = 'Please enter a title';
    if (timeToMinutes(end) <= timeToMinutes(start)) errs.time = 'End time must be after start time';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const values = { title: title.trim(), date, start, end, category, place: place.trim() };
    if (event) { updateEvent(event.id, values); toast('Event saved'); } else { addEvent(values); toast('Event added'); }
    onClose();
  };

  return (
    <Modal title={event ? 'Edit event' : 'New event'} onClose={onClose}>
      <form className="col" style={{ gap: 16 }} onSubmit={submit} noValidate>
        <TextField label="Title" placeholder="For example: Math lecture" value={title} autoFocus error={errors.title}
          onChange={e => { setTitle(e.target.value); setErrors({ ...errors, title: undefined }); }} />
        <div className="form-row">
          <TextField label="Date" type="date" value={date} onChange={e => setDate(e.target.value)} />
          <TextField label="Start" type="time" value={start} onChange={e => setStart(e.target.value)} error={errors.time} />
          <TextField label="End" type="time" value={end} onChange={e => setEnd(e.target.value)} />
        </div>
        <div className="form-row">
          <SelectField label="Category" value={category} onChange={e => setCategory(e.target.value as Category)} options={catOptions} />
          <TextField label="Place" placeholder="Room, office, online…" value={place} onChange={e => setPlace(e.target.value)} />
        </div>
        <div className="modal-actions">
          {onDelete && <Button variant="ghost" icon="trash" onClick={onDelete} style={{ marginRight: 'auto', color: 'var(--color-status-error)' }}>Delete</Button>}
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">{event ? 'Save changes' : 'Add event'}</Button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------- Expense / income ---------------- */
export function TransactionForm({ onClose, kind: initialKind = 'expense' }: { onClose: () => void; kind?: Transaction['kind'] }) {
  const addTransaction = useAppStore(s => s.addTransaction);
  const toast = useToast();
  const [kind, setKind] = useState<Transaction['kind']>(initialKind);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(initialKind === 'expense' ? 'Food' : 'Salary');
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = Number(amount.replace(/[\s,]/g, ''));
    if (!value || value <= 0) return setError('Enter an amount bigger than 0');
    addTransaction({ kind, amount: value, category, date, note: note.trim() });
    toast(kind === 'expense' ? 'Expense added' : 'Income added');
    onClose();
  };

  return (
    <Modal title={kind === 'expense' ? 'New expense' : 'New income'} onClose={onClose}>
      <form className="col" style={{ gap: 16 }} onSubmit={submit} noValidate>
        <RadioGroup label="Type" name="kind" value={kind === 'expense' ? 'Expense' : 'Income'} options={['Expense', 'Income']}
          onChange={v => { const k = v === 'Expense' ? 'expense' : 'income'; setKind(k); setCategory(k === 'expense' ? 'Food' : 'Salary'); }} />
        <div className="form-row">
          <TextField label="Amount, KZT" inputMode="numeric" placeholder="5000" value={amount} autoFocus error={error}
            onChange={e => { setAmount(e.target.value); setError(''); }} />
          <SelectField label="Category" value={category} onChange={e => setCategory(e.target.value)} options={kind === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES} />
        </div>
        <div className="form-row">
          <TextField label="Date" type="date" value={date} onChange={e => setDate(e.target.value)} />
          <TextField label="Note" placeholder="Optional" value={note} onChange={e => setNote(e.target.value)} />
        </div>
        <div className="modal-actions">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save</Button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------- Note ---------------- */
export function NoteForm({ onClose }: { onClose: () => void }) {
  const addNote = useAppStore(s => s.addNote);
  const toast = useToast();
  const [type, setType] = useState<NoteType>('Idea');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return setError('Write something first');
    addNote({ type, text: text.trim(), createdAt: new Date().toISOString() });
    toast('Note saved'); onClose();
  };
  return (
    <Modal title="New note" onClose={onClose}>
      <form className="col" style={{ gap: 16 }} onSubmit={submit} noValidate>
        <RadioGroup label="Type" name="ntype" value={type} options={NOTE_TYPES} onChange={setType} />
        <TextArea label="What's on your mind?" value={text} autoFocus error={error} onChange={e => { setText(e.target.value); setError(''); }} />
        <div className="modal-actions">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save note</Button>
        </div>
      </form>
    </Modal>
  );
}
