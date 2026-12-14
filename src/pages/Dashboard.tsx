// Figma screen W03 Dashboard.
import { useNavigate } from 'react-router-dom';
import { Topbar } from '../components/layout/Topbar';
import { useQuickAdd } from '../components/layout/QuickAdd';
import { TaskItem } from '../components/features/TaskItem';
import { Icon } from '../components/ui/Icon';
import { ProgressBar, CategoryChip, EmptyState } from '../components/ui/Bits';
import { Button } from '../components/ui/Button';
import { useAppStore, useCurrentUser, useData } from '../store/useAppStore';
import { fmtDuration, fmtLong, greeting, sleepMinutes, todayISO, addDays } from '../lib/date';
import { MOODS, catColor, moodColor, money, pct } from '../lib/utils';
import { marathonDay, streak, tasksForDay } from '../lib/marathon';

export default function Dashboard() {
  const navigate = useNavigate();
  const quickAdd = useQuickAdd();
  const user = useCurrentUser();
  const data = useData();
  const { marathons, saveDayLog, toggleMarathonTask } = useAppStore();
  const today = todayISO();

  const todayTasks = data.tasks.filter(t => t.dueDate === today).sort((a, b) => Number(a.done) - Number(b.done) || (a.dueTime ?? '').localeCompare(b.dueTime ?? ''));
  const done = todayTasks.filter(t => t.done).length;
  const percent = pct(done, todayTasks.length);
  const events = data.events.filter(e => e.date === today).sort((a, b) => a.start.localeCompare(b.start));
  const mood = data.dayLogs[today]?.mood;

  const prog = data.marathons[0];
  const m = prog && marathons.find(x => x.id === prog.marathonId);
  const mTasks = m && prog ? tasksForDay(m, prog, today) : [];
  const mDone = prog?.completed[today] ?? [];

  const month = today.slice(0, 7);
  const spent = data.transactions.filter(t => t.kind === 'expense' && t.date.startsWith(month)).reduce((s, t) => s + t.amount, 0);
  const left = data.monthlyBudget - spent;
  const lastSleep = data.dayLogs[today]?.bedtime ? data.dayLogs[today] : data.dayLogs[addDays(today, -1)];
  const sleepMin = sleepMinutes(lastSleep?.bedtime, lastSleep?.wakeTime);
  const goal = data.goals[0];
  const goalPct = goal ? pct(goal.steps.filter(s => s.done).length, goal.steps.length) : 0;

  return (
    <>
      <Topbar title={`${greeting()}, ${user?.name.split(' ')[0] ?? ''}`} subtitle={fmtLong(today)} />

      <div className="grid g-3">
        <section className="card primary" aria-label="Today's progress">
          <div className="row between">
            <div><p className="label">Today's progress</p><p className="body-s">{done} of {todayTasks.length} tasks done</p></div>
            <span className="percent">{percent}%</span>
          </div>
          <ProgressBar value={percent} label="Today's progress" />
          <p className="caption">{percent === 100 && todayTasks.length ? 'All done for today. Great job!' : 'Tick off a task to grow your progress.'}</p>
        </section>

        <section className="card">
          {m && prog ? <>
            <div className="card-head">
              <button className="row" style={{ gap: 8 }} onClick={() => navigate('/marathons')}><span className="brand"><Icon name="flag" /></span><span className="body-m strong">{m.title}</span></button>
              <span className="row" style={{ gap: 4 }} title="Days in a row"><span style={{ color: 'var(--color-accent-coral)' }}><Icon name="fire" size={16} /></span><span className="label">{streak(m, prog)}</span></span>
            </div>
            <p className="caption brand">Today's challenge · Day {marathonDay(prog)} · {mDone.length}/{mTasks.length} done</p>
            {mTasks.map((t, i) => (
              <div key={i} className="challenge" style={{ padding: '8px 12px' }}>
                <span className={`body-s strong ${mDone.includes(i) ? 'muted' : ''}`} style={{ textDecoration: mDone.includes(i) ? 'line-through' : undefined }}>{t}</span>
                <button className={`round-btn ${mDone.includes(i) ? 'done' : ''}`} style={{ width: 32, height: 32 }} onClick={() => toggleMarathonTask(m.id, today, i)} aria-label={`Mark "${t}" as ${mDone.includes(i) ? 'not done' : 'done'}`} aria-pressed={mDone.includes(i)}>
                  <Icon name="check" size={16} />
                </button>
              </div>
            ))}
          </> : <EmptyState icon="flag" text="Join a marathon to change your life step by step." action={<Button size="sm" onClick={() => navigate('/marathons')}>See marathons</Button>} />}
        </section>

        <section className="card">
          <div><p className="body-m strong">How are you today?</p><p className="caption muted">Today you feel: <span className="label brand">{mood ?? 'not chosen yet'}</span></p></div>
          <div className="moods">
            {MOODS.map(md => (
              <button key={md} className={`mood ${mood === md ? 'selected' : ''}`} onClick={() => saveDayLog(today, { mood: md })} aria-pressed={mood === md}>
                <span className="face" style={{ color: moodColor[md] }}><Icon name="smile" size={24} /></span>{md}
              </button>
            ))}
          </div>
          <button className="link" style={{ alignSelf: 'flex-start' }} onClick={() => navigate('/mood')}>Write in your diary</button>
        </section>
      </div>

      <div className="grid g-dash">
        <section className="card">
          <div className="card-head"><h2 className="h3">Today's tasks</h2><button className="link" onClick={() => navigate('/tasks')}>See all</button></div>
          <div className="list">
            {todayTasks.map(t => <TaskItem key={t.id} task={t} />)}
            {!todayTasks.length && <EmptyState icon="list" text="No tasks for today." action={<Button size="sm" icon="plus" onClick={() => quickAdd({ kind: 'task' })}>Add a task</Button>} />}
          </div>
        </section>

        <section className="card">
          <div className="card-head"><h2 className="h3">Today's schedule</h2><button className="link" onClick={() => navigate('/calendar')}>Open calendar</button></div>
          {events.map(e => (
            <div key={e.id} className="event">
              <time className="caption muted">{e.start}</time>
              <button className="event-block" style={{ ['--dot' as string]: catColor[e.category] }} onClick={() => navigate('/calendar')}>
                <span className="col grow" style={{ gap: 0 }}><span className="body-m strong">{e.title}</span><span className="caption muted">{e.start}–{e.end}{e.place ? ` · ${e.place}` : ''}</span></span>
                <CategoryChip category={e.category} />
              </button>
            </div>
          ))}
          {!events.length && <EmptyState icon="calendar" text="Your day is free." action={<Button size="sm" icon="plus" onClick={() => quickAdd({ kind: 'event' })}>Add an event</Button>} />}
        </section>

        <div className="stack dash-side">
          <button className="card compact" style={{ textAlign: 'left' }} onClick={() => navigate('/money')}>
            <span className="row" style={{ gap: 8 }}><span className="success"><Icon name="wallet" /></span><span className="label muted">Money</span></span>
            <span className={`h3 ${left < 0 ? 'error-text' : ''}`}>{money(left)}</span>
            <span className="caption muted">{left < 0 ? 'over budget this month' : 'left this month'}</span>
            <ProgressBar value={pct(Math.max(left, 0), data.monthlyBudget)} color="var(--color-status-success)" label="Budget left" />
          </button>
          <button className="card compact" style={{ textAlign: 'left' }} onClick={() => navigate('/mood')}>
            <span className="row" style={{ gap: 8 }}><span style={{ color: 'var(--color-status-info)' }}><Icon name="moon" /></span><span className="label muted">Sleep</span></span>
            <span className="h3">{sleepMin ? fmtDuration(sleepMin) : 'No data'}</span>
            <span className="caption muted">last night</span>
          </button>
          <button className="card compact" style={{ textAlign: 'left' }} onClick={() => navigate('/goals')}>
            <span className="row" style={{ gap: 8 }}><span className="brand"><Icon name="target" /></span><span className="label muted">Goals</span></span>
            <span className="h3">{goal ? goal.title : 'No goals yet'}</span>
            {goal && <><span className="caption muted">{goal.steps.filter(s => s.done).length} of {goal.steps.length} steps</span><ProgressBar value={goalPct} label="Goal progress" /></>}
          </button>
        </div>
      </div>
    </>
  );
}
