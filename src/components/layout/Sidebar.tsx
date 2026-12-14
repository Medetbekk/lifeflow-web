// Figma component "Sidebar" with "Nav item" (Default / Hover / Active).
import { NavLink, useNavigate } from 'react-router-dom';
import { Icon, type IconName } from '../ui/Icon';
import { useAppStore, useCurrentUser, useData } from '../../store/useAppStore';
import { initials } from '../../lib/utils';
import { marathonDay } from '../../lib/marathon';

export interface NavEntry { to: string; label: string; icon: IconName; extra?: boolean; }

export const USER_NAV: NavEntry[] = [
  { to: '/dashboard', label: 'Dashboard', icon: 'home' },
  { to: '/calendar', label: 'Calendar', icon: 'calendar' },
  { to: '/tasks', label: 'Tasks', icon: 'list' },
  { to: '/goals', label: 'Goals', icon: 'target', extra: true },
  { to: '/mind', label: 'Mind', icon: 'idea', extra: true },
  { to: '/money', label: 'Money', icon: 'wallet', extra: true },
  { to: '/marathons', label: 'Marathons', icon: 'flag' },
  { to: '/mood', label: 'Mood & Sleep', icon: 'moon', extra: true },
];
export const ADMIN_NAV: NavEntry[] = [
  { to: '/admin', label: 'Overview', icon: 'chart' },
  { to: '/admin/marathons', label: 'Marathons', icon: 'flag' },
  { to: '/admin/users', label: 'Users', icon: 'user' },
];

export function Sidebar({ items, admin }: { items: NavEntry[]; admin?: boolean }) {
  const user = useCurrentUser();
  const data = useData();
  const marathons = useAppStore(s => s.marathons);
  const navigate = useNavigate();
  const active = data.marathons[0];
  const m = active && marathons.find(x => x.id === active.marathonId);

  return (
    <aside className="sidebar" aria-label="Main navigation">
      <div className="logo">
        <div className="logo-mark">L</div>
        <span className="h3 logo-text">LifeFlow</span>
        {admin && <span className="tag logo-text" style={{ ['--tag-bg' as string]: 'var(--color-bg-primary-soft)', ['--tag-fg' as string]: 'var(--color-text-brand)' }}>ADMIN</span>}
      </div>
      <p className="label-s menu-title">MENU</p>
      {items.map(i => (
        <NavLink key={i.to} to={i.to} end={i.to === '/admin'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''} ${i.extra ? 'extra' : ''}`} title={i.label}>
          <Icon name={i.icon} /><span className="nav-label">{i.label}</span>
        </NavLink>
      ))}
      <NavLink to="/settings" className={({ isActive }) => `nav-item extra ${isActive ? 'active' : ''}`} title="Settings">
        <Icon name="settings" /><span className="nav-label">Settings</span>
      </NavLink>
      <div className="sidebar-spacer" />
      {!admin && m && active && (
        <button className="promo" style={{ textAlign: 'left' }} onClick={() => navigate('/marathons')}>
          <span className="label brand">Day {Math.min(marathonDay(active), m.durationDays)} of {m.durationDays}</span>
          <span className="caption muted">{m.title}</span>
        </button>
      )}
      {user && (
        <NavLink to="/settings" className="profile" title="Profile and settings">
          <div className="avatar">{initials(user.name)}</div>
          <div className="profile-text">
            <div className="label">{user.name}</div>
            <div className="caption muted">{admin ? 'Administrator' : 'Settings'}</div>
          </div>
        </NavLink>
      )}
    </aside>
  );
}
