// Routes of the app. HashRouter (#/tasks) works on GitHub Pages without server settings.
import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAppStore } from './store/useAppStore';
import { ToastProvider } from './components/ui/Toast';
import { AdminLayout, AnyRoleLayout, AppLayout } from './components/layout/AppLayout';
import Landing from './pages/Landing';
import { Login, Signup } from './pages/Auth';
import Dashboard from './pages/Dashboard';
import CalendarPage from './pages/Calendar';
import Tasks from './pages/Tasks';
import Goals from './pages/Goals';
import Mind from './pages/Mind';
import Money from './pages/Money';
import Marathons from './pages/Marathons';
import MoodSleep from './pages/MoodSleep';
import SearchPage from './pages/Search';
import Settings from './pages/Settings';
import AdminOverview from './pages/admin/AdminOverview';
import AdminMarathons from './pages/admin/AdminMarathons';
import AdminUsers from './pages/admin/AdminUsers';

export default function App() {
  const theme = useAppStore(s => s.theme);
  // Light / Dark mode = Figma variable modes. Same token names, different values (see tokens.css).
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

  return (
    <ToastProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/mind" element={<Mind />} />
            <Route path="/money" element={<Money />} />
            <Route path="/marathons" element={<Marathons />} />
            <Route path="/mood" element={<MoodSleep />} />
            <Route path="/search" element={<SearchPage />} />
          </Route>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminOverview />} />
            <Route path="/admin/marathons" element={<AdminMarathons />} />
            <Route path="/admin/users" element={<AdminUsers />} />
          </Route>
          <Route element={<AnyRoleLayout />}>
            <Route path="/settings" element={<Settings />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </ToastProvider>
  );
}
