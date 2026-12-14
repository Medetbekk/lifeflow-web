// Figma screen W02 Log in (with error state) + Sign up.
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Button } from '../components/ui/Button';
import { TextField, Checkbox } from '../components/ui/Fields';

function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <div className="auth-brand">
        {[['var(--color-category-study)', 160, '10%', '60%'], ['var(--color-category-life)', 120, '70%', '8%'], ['var(--color-accent-coral)', 80, '76%', '62%'], ['var(--color-bg-secondary)', 60, '16%', '14%']].map(([c, s, top, left], i) => (
          <span key={i} className="blob" style={{ background: c as string, width: s as number, height: s as number, top: top as string, left: left as string }} />
        ))}
        <Link to="/" className="h2" style={{ position: 'relative' }}>LifeFlow</Link>
        <p className="display" style={{ position: 'relative', fontSize: 40 }}>Small steps every day change your life.</p>
      </div>
      <div className="auth-form">{children}</div>
    </div>
  );
}

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

export function Login() {
  const login = useAppStore(s => s.login);
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!isEmail(email)) errs.email = 'Enter a valid email';
    if (!password) errs.password = 'Enter your password';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const res = await login(email, password);
    setBusy(false);
    if (!res.ok) return setErrors({ password: res.error });
    navigate(res.role === 'admin' ? '/admin' : from && from !== '/login' ? from : '/dashboard', { replace: true });
  };
  const fill = (e: string, p: string) => { setEmail(e); setPassword(p); setErrors({}); };

  return (
    <AuthFrame>
      <form onSubmit={submit} noValidate>
        <div className="col"><h1 className="h1">Welcome back</h1><p className="body-m muted">Log in to continue organizing your life.</p></div>
        <TextField label="Email" type="email" autoComplete="email" placeholder="you@mail.com" value={email} error={errors.email} onChange={e => { setEmail(e.target.value); setErrors({}); }} />
        <TextField label="Password" type="password" autoComplete="current-password" placeholder="Your password" value={password} error={errors.password} onChange={e => { setPassword(e.target.value); setErrors({}); }} />
        <div className="row between"><Checkbox checked={remember} onChange={() => setRemember(!remember)}>Remember me</Checkbox><span className="caption muted">Demo: no email reset</span></div>
        <Button type="submit" block disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</Button>
        <p className="body-m muted" style={{ textAlign: 'center' }}>Don't have an account? <Link to="/signup" className="link">Sign up</Link></p>
        <div className="demo">
          <span className="label-s brand">DEMO ACCOUNTS</span>
          <button type="button" className="body-s" style={{ textAlign: 'left' }} onClick={() => fill('alex@lifeflow.app', 'lifeflow123')}>User: <b>alex@lifeflow.app</b> / lifeflow123 — click to fill</button>
          <button type="button" className="body-s" style={{ textAlign: 'left' }} onClick={() => fill('admin@lifeflow.app', 'admin123')}>Admin: <b>admin@lifeflow.app</b> / admin123 — click to fill</button>
        </div>
      </form>
    </AuthFrame>
  );
}

export function Signup() {
  const signup = useAppStore(s => s.signup);
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: typeof errors = {};
    if (name.trim().length < 2) errs.name = 'Enter your name';
    if (!isEmail(email)) errs.email = 'Enter a valid email';
    if (password.length < 6) errs.password = 'Use at least 6 characters';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const res = await signup(name, email, password);
    if (!res.ok) return setErrors({ email: res.error });
    navigate('/dashboard', { replace: true });
  };

  return (
    <AuthFrame>
      <form onSubmit={submit} noValidate>
        <div className="col"><h1 className="h1">Create account</h1><p className="body-m muted">Start organizing your life in one minute.</p></div>
        <TextField label="Name" autoComplete="name" placeholder="Your name" value={name} error={errors.name} onChange={e => setName(e.target.value)} />
        <TextField label="Email" type="email" autoComplete="email" placeholder="you@mail.com" value={email} error={errors.email} onChange={e => setEmail(e.target.value)} />
        <TextField label="Password" type="password" autoComplete="new-password" placeholder="At least 6 characters" value={password} error={errors.password} helper="Your data is saved in this browser" onChange={e => setPassword(e.target.value)} />
        <Button type="submit" block>Create account</Button>
        <p className="body-m muted" style={{ textAlign: 'center' }}>Already have an account? <Link to="/login" className="link">Log in</Link></p>
      </form>
    </AuthFrame>
  );
}
