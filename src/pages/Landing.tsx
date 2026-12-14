// Figma screen W01 Landing (Guest).
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Icon, type IconName } from '../components/ui/Icon';
import { ProgressBar, CategoryChip } from '../components/ui/Bits';
import { useCurrentUser } from '../store/useAppStore';

const features: [string, string, IconName, string][] = [
  ['One calendar', 'Study, work and life in one place, with colors.', 'calendar', 'var(--color-category-study)'],
  ['Tasks & goals', 'Tick off tasks and see your progress grow.', 'target', 'var(--color-category-self-dev)'],
  ['Money', 'Know where your money goes every month.', 'wallet', 'var(--color-status-success)'],
  ['Marathons', 'Change your habits step by step in 6 months.', 'flag', 'var(--color-accent-coral)'],
  ['Mind', 'Write down ideas, wishes, plans and worries.', 'idea', 'var(--color-status-warning)'],
  ['Mood & sleep', 'See how you feel and sleep every week.', 'moon', 'var(--color-status-info)'],
];

export default function Landing() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const appLink = user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/signup';

  return (
    <div className="landing">
      <nav className="landing-nav">
        <div className="row" style={{ gap: 8 }}><div className="logo-mark">L</div><span className="h3">LifeFlow</span></div>
        <div className="row" style={{ gap: 8 }}>
          {user ? <Button onClick={() => navigate(appLink)}>Open my LifeFlow</Button> : <>
            <Button variant="ghost" onClick={() => navigate('/login')}>Log in</Button>
            <Button onClick={() => navigate('/signup')}>Get started</Button>
          </>}
        </div>
      </nav>

      <section className="hero">
        <div className="col" style={{ gap: 24 }}>
          <span className="tag" style={{ alignSelf: 'flex-start', ['--tag-bg' as string]: 'var(--color-bg-primary-soft)', ['--tag-fg' as string]: 'var(--color-text-brand)' }}>NEW · 6-month marathons</span>
          <h1 className="display">Organize your whole life in one place</h1>
          <p className="body-l muted">Plan study, work and free time in one calendar. Track tasks, goals, money, mood and sleep — and change your life step by step.</p>
          <div className="row wrap">
            <Button onClick={() => navigate(appLink)}>{user ? 'Open my LifeFlow' : 'Start for free'}</Button>
            {!user && <Button variant="secondary" onClick={() => navigate('/login')}>Try the demo account</Button>}
          </div>
        </div>
        <div className="preview" aria-hidden="true">
          <div className="grid g-2">
            <div className="card primary">
              <p className="label">Today's progress</p>
              <p className="percent">75%</p>
              <ProgressBar value={75} />
            </div>
            <div className="card">
              <span style={{ color: 'var(--color-accent-coral)' }}><Icon name="fire" size={24} /></span>
              <p className="body-m strong">12-day streak</p>
              <p className="caption muted">Marathon · Day 23</p>
            </div>
          </div>
          {[['Morning workout', true, 'Life'], ['Finish UX report', false, 'Study']].map(([t, d, c]) => (
            <div key={t as string} className={`task ${d ? 'done' : ''}`}>
              <span className={`check ${d ? 'on' : ''}`}><Icon name="check" /></span>
              <span className="task-body"><span className="body-m strong task-title">{t as string}</span><span className="task-meta"><span className="caption muted">Today</span><CategoryChip category={c as 'Life'} /></span></span>
            </div>
          ))}
        </div>
      </section>

      <section className="grid g-3">
        {features.map(([t, d, i, c]) => (
          <div key={t} className="card">
            <div className="feature-icon" style={{ color: c }}><Icon name={i} /></div>
            <p className="body-m strong">{t}</p>
            <p className="body-s muted">{d}</p>
          </div>
        ))}
      </section>

      <footer className="row between wrap muted body-s">
        <span>© 2026 LifeFlow · UI/UX final project</span>
        <Link className="link" to={user ? appLink : '/login'}>{user ? 'Open the app' : 'Log in'}</Link>
      </footer>
    </div>
  );
}
