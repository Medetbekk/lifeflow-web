// Admin: list of users (no private data — only counts).
import { Topbar } from '../../components/layout/Topbar';
import { useAppStore } from '../../store/useAppStore';
import { initials } from '../../lib/utils';
import { fmtShort } from '../../lib/date';

export default function AdminUsers() {
  const { users, data, marathons } = useAppStore();
  return (
    <>
      <Topbar title="Users" subtitle="Admin panel" action={<span />} />
      <section className="card">
        <p className="body-s muted">For privacy, the admin sees only counts — never notes, diary, mood or money.</p>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>User</th><th>Role</th><th>Joined</th><th>Tasks</th><th>Marathons</th></tr></thead>
            <tbody>
              {users.map(u => {
                const d = data[u.id];
                return (
                  <tr key={u.id}>
                    <td><div className="row"><span className="avatar">{initials(u.name)}</span><div className="col" style={{ gap: 0 }}><span className="body-m strong">{u.name}</span><span className="caption muted">{u.email}</span></div></div></td>
                    <td className="muted">{u.role}</td>
                    <td className="muted">{fmtShort(u.createdAt)}</td>
                    <td className="muted">{d?.tasks.length ?? 0}</td>
                    <td className="muted">{d?.marathons.map(p => marathons.find(m => m.id === p.marathonId)?.title).filter(Boolean).join(', ') || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
