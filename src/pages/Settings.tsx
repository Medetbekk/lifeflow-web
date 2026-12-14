// Settings: profile, theme, data, log out.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Topbar } from '../components/layout/Topbar';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/Fields';
import { ConfirmDialog } from '../components/ui/Modal';
import { useAppStore, useCurrentUser } from '../store/useAppStore';
import { useToast } from '../components/ui/Toast';

export default function Settings() {
  const user = useCurrentUser();
  const { theme, toggleTheme, updateProfile, logout, resetDemo } = useAppStore();
  const navigate = useNavigate();
  const toast = useToast();
  const [name, setName] = useState(user?.name ?? '');
  const [reset, setReset] = useState(false);

  return (
    <>
      <Topbar title="Settings" subtitle="Profile and app" action={<span />} />
      <div className="grid g-2">
        <section className="card">
          <h2 className="h3">Profile</h2>
          <TextField label="Name" value={name} onChange={e => setName(e.target.value)} />
          <TextField label="Email" value={user?.email ?? ''} disabled helper="Email cannot be changed in the demo version" />
          <Button onClick={() => { if (name.trim()) { updateProfile(name.trim()); toast('Profile saved'); } }} style={{ alignSelf: 'flex-start' }}>Save profile</Button>
        </section>
        <section className="card">
          <h2 className="h3">Appearance</h2>
          <div className="row between">
            <div><p className="body-m strong">Dark mode</p><p className="body-s muted">The same design tokens with dark values.</p></div>
            <Button variant="secondary" onClick={toggleTheme}>{theme === 'dark' ? 'Switch to light' : 'Switch to dark'}</Button>
          </div>
          <h2 className="h3">Data</h2>
          <p className="body-s muted">Your data is saved in this browser (localStorage). A server and database can be added in the next version.</p>
          <div className="row wrap">
            <Button variant="secondary" onClick={() => setReset(true)}>Reset demo data</Button>
            <Button variant="danger" icon="logout" onClick={() => { logout(); navigate('/'); }}>Log out</Button>
          </div>
        </section>
      </div>
      {reset && <ConfirmDialog title="Reset all data?" text="All changes will be deleted and the demo data will come back." confirmLabel="Reset" onConfirm={() => { resetDemo(); toast('Demo data restored'); navigate('/dashboard'); }} onClose={() => setReset(false)} />}
    </>
  );
}
