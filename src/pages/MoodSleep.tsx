// Figma screen W10 Mood & Sleep: daily check-in, diary, weekly charts.
import { useEffect, useState } from 'react';
import { Topbar } from '../components/layout/Topbar';
import { Button } from '../components/ui/Button';
import { TextArea, TextField } from '../components/ui/Fields';
import { Icon } from '../components/ui/Icon';
import { useAppStore, useData } from '../store/useAppStore';
import { MOODS, moodColor } from '../lib/utils';
import { addDays, dayName, fmtDuration, fmtLong, sleepMinutes, todayISO } from '../lib/date';
import { useToast } from '../components/ui/Toast';
import type { Mood } from '../types';

export default function MoodSleep() {
  const data = useData();
  const saveDayLog = useAppStore(s => s.saveDayLog);
  const toast = useToast();
  const [date, setDate] = useState(todayISO());
  const log = data.dayLogs[date];
  const [mood, setMood] = useState<Mood | undefined>(log?.mood);
  const [bedtime, setBedtime] = useState(log?.bedtime ?? '');
  const [wake, setWake] = useState(log?.wakeTime ?? '');
  const [diary, setDiary] = useState(log?.diary ?? '');

  useEffect(() => { // load the selected day into the form
    const l = data.dayLogs[date];
    setMood(l?.mood); setBedtime(l?.bedtime ?? ''); setWake(l?.wakeTime ?? ''); setDiary(l?.diary ?? '');
  }, [date]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = () => { saveDayLog(date, { mood, bedtime: bedtime || undefined, wakeTime: wake || undefined, diary: diary.trim() || undefined }); toast('Saved'); };

  const week = Array.from({ length: 7 }, (_, i) => addDays(todayISO(), i - 6));
  const sleeps = week.map(d => sleepMinutes(data.dayLogs[d]?.bedtime, data.dayLogs[d]?.wakeTime));
  const known = sleeps.filter((x): x is number => x !== null);
  const avg = known.length ? Math.round(known.reduce((a, b) => a + b, 0) / known.length) : null;
  const moodCount = MOODS.map(m => ({ m, n: week.filter(d => data.dayLogs[d]?.mood === m).length }));
  const topMood = [...moodCount].sort((a, b) => b.n - a.n)[0];
  const diaries = Object.values(data.dayLogs).filter(l => l.diary).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const lowDays = week.slice(-3).filter(d => ['Bad', 'Low'].includes(data.dayLogs[d]?.mood ?? '')).length;

  return (
    <>
      <Topbar title="Mood & Sleep" subtitle="How do you feel and sleep?" />
      {lowDays >= 2 && (
        <div className="card compact" style={{ background: 'var(--color-status-info-soft)', boxShadow: 'none' }}>
          <p className="body-m strong">Your mood was low for a few days.</p>
          <p className="body-s muted">Try to rest, sleep more and talk to someone you trust. LifeFlow is not a doctor — if you feel very bad, please contact a specialist.</p>
        </div>
      )}
      <div className="grid g-side">
        <section className="card">
          <div className="card-head">
            <h2 className="h3">{date === todayISO() ? 'Today' : fmtLong(date)}</h2>
            <input type="date" className="input" style={{ width: 170, minHeight: 40 }} value={date} max={todayISO()} onChange={e => e.target.value && setDate(e.target.value)} aria-label="Choose day" />
          </div>
          <span className="label">Mood</span>
          <div className="moods" style={{ justifyContent: 'flex-start', gap: 20 }}>
            {MOODS.map(m => (
              <button key={m} className={`mood ${mood === m ? 'selected' : ''}`} onClick={() => setMood(m)} aria-pressed={mood === m}>
                <span className="face" style={{ color: moodColor[m] }}><Icon name="smile" size={24} /></span>{m}
              </button>
            ))}
          </div>
          <div className="form-row">
            <TextField label="Bedtime" type="time" value={bedtime} onChange={e => setBedtime(e.target.value)} />
            <TextField label="Wake up" type="time" value={wake} onChange={e => setWake(e.target.value)}
              helper={sleepMinutes(bedtime, wake) ? `You slept ${fmtDuration(sleepMinutes(bedtime, wake)!)}` : undefined} />
          </div>
          <TextArea label="What's on your mind?" placeholder="Write about your day…" value={diary} onChange={e => setDiary(e.target.value)} />
          <Button onClick={save} style={{ alignSelf: 'flex-start' }}>Save</Button>
        </section>

        <section className="card">
          <div className="card-head"><h2 className="h3">Mood this week</h2>{topMood?.n ? <span className="label" style={{ color: moodColor[topMood.m] }}>Mostly {topMood.m.toLowerCase()}</span> : null}</div>
          {week.map(d => {
            const m = data.dayLogs[d]?.mood;
            return (
              <div key={d} className="row">
                <span className="caption muted" style={{ width: 36 }}>{dayName(d)}</span>
                <span className="circle" style={{ color: m ? moodColor[m] : 'var(--color-text-disabled)' }}><Icon name="smile" size={18} /></span>
                <span className={`body-m ${m ? '' : 'muted'}`}>{m ?? '—'}</span>
              </div>
            );
          })}
        </section>
      </div>

      <div className="grid g-2">
        <section className="card">
          <div className="card-head"><h2 className="h3">Sleep this week</h2><span className="label brand">{avg ? `Average ${fmtDuration(avg)}` : 'No data yet'}</span></div>
          <div className="bars" role="img" aria-label="Sleep hours for the last 7 days">
            {week.map((d, i) => {
              const s = sleeps[i];
              return (
                <div key={d} className="bar-col">
                  <span className="caption muted">{s ? `${(s / 60).toFixed(1)} h` : '—'}</span>
                  <div className="bar" style={{ height: s ? `${Math.min(100, (s / 600) * 100)}%` : 4, ['--bar' as string]: s && s < 420 ? 'var(--color-status-warning)' : 'var(--color-bg-primary)' }} />
                  <span className="caption muted">{dayName(d)}</span>
                </div>
              );
            })}
          </div>
          <div className="legend"><span><i style={{ ['--dot' as string]: 'var(--color-bg-primary)' }} />7+ hours</span><span><i style={{ ['--dot' as string]: 'var(--color-status-warning)' }} />Less than 7 hours</span></div>
        </section>
        <section className="card">
          <h2 className="h3">Diary</h2>
          {diaries.map(l => (
            <button key={l.date} className="col" style={{ textAlign: 'left', gap: 2, paddingBottom: 12, borderBottom: '1px solid var(--color-border-default)' }} onClick={() => setDate(l.date)}>
              <span className="caption brand">{fmtLong(l.date)}{l.mood ? ` · ${l.mood}` : ''}</span>
              <span className="body-m">{l.diary}</span>
            </button>
          ))}
          {!diaries.length && <p className="body-s muted">No diary entries yet.</p>}
        </section>
      </div>
    </>
  );
}
