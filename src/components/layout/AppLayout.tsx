// Page frame for logged-in users (and a separate one for the admin). Also protects the routes.
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ADMIN_NAV, Sidebar, USER_NAV } from './Sidebar';
import { QuickAddProvider } from './QuickAdd';
import { useCurrentUser } from '../../store/useAppStore';

export function AppLayout() {
  const user = useCurrentUser();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  return (
    <QuickAddProvider>
      <div className="app">
        <Sidebar items={USER_NAV} />
        <main className="main"><Outlet /></main>
      </div>
    </QuickAddProvider>
  );
}

export function AdminLayout() {
  const user = useCurrentUser();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return (
    <QuickAddProvider>
      <div className="app">
        <Sidebar items={ADMIN_NAV} admin />
        <main className="main"><Outlet /></main>
      </div>
    </QuickAddProvider>
  );
}

/** Settings page is shared by users and admins, so it chooses its own frame. */
export function AnyRoleLayout() {
  const user = useCurrentUser();
  if (!user) return <Navigate to="/login" replace />;
  return (
    <QuickAddProvider>
      <div className="app">
        <Sidebar items={user.role === 'admin' ? ADMIN_NAV : USER_NAV} admin={user.role === 'admin'} />
        <main className="main"><Outlet /></main>
      </div>
    </QuickAddProvider>
  );
}
