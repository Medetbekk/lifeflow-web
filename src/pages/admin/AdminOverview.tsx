// Admin overview: statistics about users and marathons.
import { useNavigate } from 'react-router-dom';
import { Topbar } from '../../components/layout/Topbar';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/Bits';
import { useAppStore } from '../../store/useAppStore';
import { useMarathonStats } from './stats';
import { pct } from '../../lib/utils';

export default function AdminOverview() {
  const navigate = useNavigate();
  const users = useAppStore(s => s.users).filter(u => u.role === 'user');
  const stats = useMarathonStats();
  const joined = stats.reduce((s, x) => s + x.joined, 0);
  const finished = stats.reduce((s, x) => s + x.finished, 0);

  return (
    <>
      <Topbar title="Overview" subtitle="Admin panel" action={<Button icon="plus" onClick={() => navigate('/admin/marathons?new=1')}>Create marathon</Button>} />
      <div className="grid g-4">
        {[[users.length, 'Users'], [joined, 'Joined marathons'], [finished, 'Finished'], [stats.filter(s => s.m.status === 'Live').length, 'Live marathons']].map(([v, l]) => (
          <section key={l as string} className="card"><span className="stat-value">{v}</span><span className="body-s muted">{l}</span></section>
        ))}
      </div>
      <section className="card">
        <h2 className="h3">Marathons popularity</h2>
        {stats.map(s => (
          <div key={s.m.id} className="col">
            <div className="row between"><span className="body-m strong">{s.m.title}</span><span className="body-s muted">{s.joined} joined · {s.activeToday} active today</span></div>
            <ProgressBar value={pct(s.joined, Math.max(users.length, 1))} label={s.m.title} />
          </div>
        ))}
      </section>
    </>
  );
}
