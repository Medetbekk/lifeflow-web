// Figma screen W08 Marathon: your active marathon + all marathons you can join.
import { useState } from 'react';
import type { Marathon, MarathonProgress } from '../types';
import { Topbar } from '../components/layout/Topbar';
import { Button } from '../components/ui/Button';
import { Checkbox } from '../components/ui/Fields';
import { ProgressBar } from '../components/ui/Bits';
import { ConfirmDialog } from '../components/ui/Modal';
import { Icon } from '../components/ui/Icon';
import { useAppStore, useData } from '../store/useAppStore';
import { completedDays, isFinished, marathonDay, marathonPercent, marathonWeekIndex, streak, tasksForDay } from '../lib/marathon';
import { todayISO } from '../lib/date';
import { useToast } from '../components/ui/Toast';

function ActiveMarathon({ m, p }: { m: Marathon; p: MarathonProgress }) {
  const { toggleMarathonTask, leaveMarathon } = useAppStore();
  const toast = useToast();
  const [leaving, setLeaving] = useState(false);
  const today = todayISO();
  const day = marathonDay(p);
  const week = marathonWeekIndex(m, p);
  const tasks = tasksForDay(m, p, today);
  const done = p.completed[today] ?? [];
  const percent = marathonPercent(m, p);

  const toggle = (i: number) => {
    toggleMarathonTask(m.id, today, i);
    if (!done.includes(i) && done.length + 1 === tasks.length) toast(`Day ${day} is done! Keep going`);
  };

  return (
    <section className="stack" aria-label={m.title}>
      <div className="grid g-side">
        <div className="card primary">
          <div className="row between"><span className="label-s">YOUR PROGRESS · DAY {Math.min(day, m.durationDays)} OF {m.durationDays}</span>
            <span className="row" style={{ gap: 4 }}><Icon name="fire" size={16} /><span className="label">{streak(m, p)}-day streak</span></span></div>
          <h2 className="h2">{m.title}</h2>
          <span className="percent">{percent}%</span>
          <ProgressBar value={percent} label="Marathon progress" />
          <span className="body-s">Week {week + 1} of {m.weeks.length} · {m.weeks[week]?.title}</span>
        </div>
        <div className="grid g-2">
          <div className="card"><span className="stat-value brand">{completedDays(m, p)}</span><span className="body-s muted">Days completed</span></div>
          <div className="card"><span className="stat-value brand">{done.length} / {tasks.length}</span><span className="body-s muted">Today's challenges</span></div>
        </div>
      </div>

      <div className="grid g-2">
        <section className="card">
          <h2 className="h3">Today's challenges</h2>
          {isFinished(m, p) ? <p className="body-m success strong">You finished this marathon. Amazing!</p>
            : tasks.map((t, i) => <Checkbox key={i} checked={done.includes(i)} onChange={() => toggle(i)}>{t}</Checkbox>)}
          <div className="challenge"><span className="body-s brand">Tip: small changes make habits easy. Do the first task right after breakfast.</span></div>
          <Button variant="ghost" size="sm" onClick={() => setLeaving(true)} style={{ alignSelf: 'flex-start', color: 'var(--color-status-error)' }}>Leave marathon</Button>
        </section>
        <section className="card">
          <h2 className="h3">Your plan</h2>
          <div className="col" style={{ maxHeight: 420, overflowY: 'auto', paddingRight: 4 }}>
            {m.weeks.map((w, i) => {
              const status = i < week ? 'done' : i === week ? 'now' : 'next';
              return (
                <div key={i} className={`week-row ${status === 'now' ? 'now' : ''}`}>
                  <span className={`circle ${status === 'done' ? 'ok' : status === 'now' ? 'now' : ''}`}><Icon name={status === 'done' ? 'check' : 'flag'} size={16} /></span>
                  <div className="col grow" style={{ gap: 0 }}><span className="caption muted">Week {i + 1}</span><span className={`body-m strong ${status === 'next' ? 'muted' : ''}`}>{w.title}</span></div>
                  {status === 'now' && <span className="label brand">Now</span>}
                </div>
              );
            })}
          </div>
        </section>
      </div>
      {leaving && <ConfirmDialog title="Leave this marathon?" text="Your progress in this marathon will be deleted." confirmLabel="Leave" onConfirm={() => { leaveMarathon(m.id); toast('You left the marathon'); }} onClose={() => setLeaving(false)} />}
    </section>
  );
}

export default function Marathons() {
  const data = useData();
  const { marathons, joinMarathon } = useAppStore();
  const toast = useToast();
  const joined = data.marathons.map(p => ({ p, m: marathons.find(m => m.id === p.marathonId) })).filter((x): x is { p: MarathonProgress; m: Marathon } => !!x.m);
  const available = marathons.filter(m => m.status === 'Live' && !data.marathons.some(p => p.marathonId === m.id));

  return (
    <>
      <Topbar title="Marathons" subtitle="Change your life step by step" />
      {joined.map(({ m, p }) => <ActiveMarathon key={m.id} m={m} p={p} />)}
      <h2 className="h3">{joined.length ? 'More marathons' : 'Choose your first marathon'}</h2>
      <div className="grid g-3">
        {available.map(m => (
          <section key={m.id} className="card">
            <div className="feature-icon" style={{ color: 'var(--color-accent-coral)' }}><Icon name="flag" /></div>
            <h3 className="h3">{m.title}</h3>
            <p className="body-s muted">{m.description}</p>
            <p className="caption muted">{m.durationDays} days · {m.weeks.length} weeks · 3 small tasks a day</p>
            <Button onClick={() => { joinMarathon(m.id); toast(`You joined "${m.title}"`); }}>Join marathon</Button>
          </section>
        ))}
        {!available.length && <p className="body-m muted">You joined all marathons. New ones come soon.</p>}
      </div>
    </>
  );
}
