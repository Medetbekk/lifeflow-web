// Figma screen W04 Calendar: Day / Week / Month views, add, edit and delete events.
import { useEffect, useState, type MouseEvent } from 'react';
import type { CalendarEvent, Category } from '../types';
import { Topbar } from '../components/layout/Topbar';
import { EventForm } from '../components/features/Forms';
import { ConfirmDialog } from '../components/ui/Modal';
import { CategoryChip, Tabs } from '../components/ui/Bits';
import { Button, IconButton } from '../components/ui/Button';
import { useAppStore, useData } from '../store/useAppStore';
import { CATEGORIES, catColor, catSoft } from '../lib/utils';
import { addDays, dayName, fmt, fmtMonth, parseISO, sameMonth, startOfWeek, timeToMinutes, toISO, todayISO, weekDays } from '../lib/date';
import { useToast } from '../components/ui/Toast';

type View = 'day' | 'week' | 'month';
const FIRST_HOUR = 7, LAST_HOUR = 23, HH = 48; // hour height in px

function useNowMinutes() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(t); }, []);
  return now.getHours() * 60 + now.getMinutes();
}

export default function CalendarPage() {
  const data = useData();
  const deleteEvent = useAppStore(s => s.deleteEvent);
  const toast = useToast();
  const [view, setView] = useState<View>('week');
  const [anchor, setAnchor] = useState(todayISO());
  const [filter, setFilter] = useState<Category | null>(null);
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const [creating, setCreating] = useState<Partial<CalendarEvent> | null>(null);
  const [toDelete, setToDelete] = useState<CalendarEvent | null>(null);
  const nowMin = useNowMinutes();
  const today = todayISO();

  const events = data.events.filter(e => !filter || e.category === filter);
  const onDay = (d: string) => events.filter(e => e.date === d).sort((a, b) => a.start.localeCompare(b.start));

  const step = (dir: number) => {
    if (view === 'day') setAnchor(addDays(anchor, dir));
    else if (view === 'week') setAnchor(addDays(anchor, dir * 7));
    else { const d = parseISO(anchor); d.setMonth(d.getMonth() + dir, 1); setAnchor(toISO(d)); }
  };

  const days = view === 'day' ? [anchor] : weekDays(anchor);
  const title = view === 'month' ? fmtMonth(anchor)
    : view === 'day' ? fmt(anchor, { weekday: 'long', day: 'numeric', month: 'long' })
    : `${fmt(days[0], { day: 'numeric', month: 'short' })} – ${fmt(days[6], { day: 'numeric', month: 'short', year: 'numeric' })}`;

  const newAt = (date: string, e: MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const y = e.clientY - e.currentTarget.getBoundingClientRect().top;
    const hour = Math.min(LAST_HOUR - 1, FIRST_HOUR + Math.floor(y / HH));
    const hh = String(hour).padStart(2, '0'), he = String(hour + 1).padStart(2, '0');
    setCreating({ date, start: `${hh}:00`, end: `${he}:00` });
  };

  // month grid: 6 weeks from the Monday before the 1st
  const first = `${anchor.slice(0, 7)}-01`;
  const monthCells = Array.from({ length: 42 }, (_, i) => addDays(startOfWeek(first), i));

  return (
    <>
      <Topbar title={fmtMonth(anchor)} subtitle="Study, work and life in one calendar"
        action={<Button icon="plus" onClick={() => setCreating({ date: view === 'month' ? today : anchor })}>New event</Button>} />

      <div className="cal-toolbar">
        <div className="row">
          <Tabs<View> value={view} onChange={setView} tabs={[{ id: 'day', label: 'Day' }, { id: 'week', label: 'Week' }, { id: 'month', label: 'Month' }]} />
          <IconButton icon="chevronLeft" label="Previous" onClick={() => step(-1)} />
          <IconButton icon="chevronRight" label="Next" onClick={() => step(1)} />
          <Button variant="secondary" size="sm" onClick={() => setAnchor(today)}>Today</Button>
          <span className="label">{title}</span>
        </div>
        <div className="row wrap" style={{ gap: 8 }} aria-label="Filter by category">
          {CATEGORIES.map(c => <CategoryChip key={c} category={c} selected={filter === c} onClick={() => setFilter(filter === c ? null : c)} />)}
        </div>
      </div>

      {view !== 'month' ? (
        <div className={`week ${view === 'day' ? 'day-view' : ''}`} style={{ ['--hh' as string]: `${HH}px` }}>
          <div />
          {days.map(d => (
            <button key={d} className={`week-head ${d === today ? 'today' : ''}`} onClick={() => { setAnchor(d); setView('day'); }} aria-label={`Open ${d}`}>
              <span className="caption muted">{dayName(d)}</span><span className="num">{parseISO(d).getDate()}</span>
            </button>
          ))}
          <div className="hours">
            {Array.from({ length: LAST_HOUR - FIRST_HOUR }, (_, i) => <div key={i} className="hour-label">{String(FIRST_HOUR + i).padStart(2, '0')}:00</div>)}
          </div>
          {days.map(d => (
            <div key={d} className="day-col" style={{ height: (LAST_HOUR - FIRST_HOUR) * HH }} onClick={e => newAt(d, e)} title="Click to add an event">
              {onDay(d).map(ev => {
                const top = (timeToMinutes(ev.start) - FIRST_HOUR * 60) / 60 * HH;
                const h = Math.max(22, (timeToMinutes(ev.end) - timeToMinutes(ev.start)) / 60 * HH - 3);
                return (
                  <button key={ev.id} className="cal-event" style={{ top: Math.max(0, top) + 1, height: h, ['--dot' as string]: catColor[ev.category], ['--soft' as string]: catSoft[ev.category] }}
                    onClick={() => setEditing(ev)} aria-label={`${ev.title}, ${ev.start} to ${ev.end}`}>
                    <span className="label" style={{ fontSize: 13, lineHeight: '16px' }}>{ev.title}</span>
                    {h > 34 && <span className="caption muted">{ev.start}–{ev.end}{ev.place ? ` · ${ev.place}` : ''}</span>}
                  </button>
                );
              })}
              {d === today && nowMin >= FIRST_HOUR * 60 && nowMin <= LAST_HOUR * 60 && <div className="now-line" style={{ top: (nowMin - FIRST_HOUR * 60) / 60 * HH }} />}
            </div>
          ))}
        </div>
      ) : (
        <div className="month">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <div key={d} className="dow caption muted">{d}</div>)}
          {monthCells.map(d => {
            const list = onDay(d);
            return (
              <button key={d} className={`month-cell ${sameMonth(d, anchor) ? '' : 'other'} ${d === today ? 'today' : ''}`} onClick={() => { setAnchor(d); setView('day'); }}>
                <span className="daynum">{parseISO(d).getDate()}</span>
                {list.slice(0, 3).map(e => <span key={e.id} className="mini-event" style={{ ['--dot' as string]: catColor[e.category], ['--soft' as string]: catSoft[e.category] }}>{e.start} {e.title}</span>)}
                {list.length > 3 && <span className="caption muted">+{list.length - 3} more</span>}
              </button>
            );
          })}
        </div>
      )}

      {creating && <EventForm initial={creating} onClose={() => setCreating(null)} />}
      {editing && <EventForm event={editing} onClose={() => setEditing(null)} onDelete={() => { setToDelete(editing); setEditing(null); }} />}
      {toDelete && <ConfirmDialog title="Delete this event?" text={`"${toDelete.title}" will be removed from your calendar.`}
        onConfirm={() => { deleteEvent(toDelete.id); toast('Event deleted'); }} onClose={() => setToDelete(null)} />}
    </>
  );
}
