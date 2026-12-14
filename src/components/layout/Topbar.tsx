// Top bar of every app page: title, search, notifications, theme switch, "+ New" menu.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../ui/Icon';
import { IconButton, Button } from '../ui/Button';
import { useAppStore, useCurrentUser, useData } from '../../store/useAppStore';
import { useQuickAdd } from './QuickAdd';
import { todayISO } from '../../lib/date';

function useClickOutside(onOutside: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onOutside(); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [onOutside]);
  return ref;
}

export function Topbar({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useAppStore();
  const data = useData();
  const isAdmin = useCurrentUser()?.role === 'admin';
  const quickAdd = useQuickAdd();
  const [menu, setMenu] = useState<'new' | 'bell' | null>(null);
  const [q, setQ] = useState('');
  const ref = useClickOutside(() => setMenu(null));

  const today = todayISO();
  const overdue = data.tasks.filter(t => !t.done && t.dueDate && t.dueDate < today);
  const todayEvents = data.events.filter(e => e.date === today).sort((a, b) => a.start.localeCompare(b.start));
  const hasAlerts = overdue.length + todayEvents.length > 0;

  const pick = (fn: () => void) => { setMenu(null); fn(); };

  return (
    <header className="topbar">
      <div>
        {subtitle && <p className="caption muted">{subtitle}</p>}
        <h1 className="h1">{title}</h1>
      </div>
      <div className="topbar-actions" ref={ref}>
        {!isAdmin && <form className="search" role="search" onSubmit={e => { e.preventDefault(); if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`); }}>
          <Icon name="search" size={18} />
          <input placeholder="Search tasks, notes, events" aria-label="Search" value={q} onChange={e => setQ(e.target.value)} />
        </form>}
        {!isAdmin && <div style={{ position: 'relative' }}>
          <IconButton icon="bell" label="Notifications" onClick={() => setMenu(menu === 'bell' ? null : 'bell')} aria-expanded={menu === 'bell'} />
          {hasAlerts && <span className="badge-dot" />}
          {menu === 'bell' && (
            <div className="menu" style={{ width: 300 }}>
              <p className="label-s muted" style={{ padding: '6px 12px' }}>NOTIFICATIONS</p>
              {!hasAlerts && <p className="body-s muted" style={{ padding: '6px 12px 10px' }}>All good — nothing to remind you about.</p>}
              {overdue.map(t => <button key={t.id} onClick={() => pick(() => navigate('/tasks?tab=overdue'))}><span className="error-text"><Icon name="list" size={18} /></span>Overdue: {t.title}</button>)}
              {todayEvents.map(e => <button key={e.id} onClick={() => pick(() => navigate('/calendar'))}><span className="brand"><Icon name="calendar" size={18} /></span>{e.start} {e.title}</button>)}
            </div>
          )}
        </div>}
        <IconButton icon={theme === 'dark' ? 'sun' : 'moon'} label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleTheme} />
        {action ?? (
          <div style={{ position: 'relative' }}>
            <Button icon="plus" onClick={() => setMenu(menu === 'new' ? null : 'new')} aria-expanded={menu === 'new'} aria-haspopup="menu">New</Button>
            {menu === 'new' && (
              <div className="menu" role="menu">
                <button role="menuitem" onClick={() => pick(() => quickAdd({ kind: 'task' }))}><Icon name="list" size={18} />New task</button>
                <button role="menuitem" onClick={() => pick(() => quickAdd({ kind: 'event' }))}><Icon name="calendar" size={18} />New event</button>
                <button role="menuitem" onClick={() => pick(() => quickAdd({ kind: 'note' }))}><Icon name="idea" size={18} />New note</button>
                <button role="menuitem" onClick={() => pick(() => quickAdd({ kind: 'expense' }))}><Icon name="wallet" size={18} />New expense</button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
