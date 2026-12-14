// Lets any page open the "New task / event / expense / note" modals.
import { createContext, useContext, useState, type ReactNode } from 'react';
import type { CalendarEvent, Task } from '../../types';
import { EventForm, NoteForm, TaskForm, TransactionForm } from '../features/Forms';

type Open =
  | { kind: 'task'; initial?: Partial<Task> }
  | { kind: 'event'; initial?: Partial<CalendarEvent> }
  | { kind: 'expense' } | { kind: 'income' } | { kind: 'note' };

const QuickAddContext = createContext<(o: Open) => void>(() => {});
export const useQuickAdd = () => useContext(QuickAddContext);

export function QuickAddProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<Open | null>(null);
  const close = () => setOpen(null);
  return (
    <QuickAddContext.Provider value={setOpen}>
      {children}
      {open?.kind === 'task' && <TaskForm initial={open.initial} onClose={close} />}
      {open?.kind === 'event' && <EventForm initial={open.initial} onClose={close} />}
      {open?.kind === 'expense' && <TransactionForm kind="expense" onClose={close} />}
      {open?.kind === 'income' && <TransactionForm kind="income" onClose={close} />}
      {open?.kind === 'note' && <NoteForm onClose={close} />}
    </QuickAddContext.Provider>
  );
}
