import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import { errText } from '../api';
import { Icon } from '../components/icons.jsx';

const FEATURES = [
  ['resume', 'Resume builder', '8 templates, print to PDF'],
  ['test', 'Aptitude tests', 'Practise 17 timed tests'],
  ['calendar', 'Interview invites', 'Get scheduled in one place'],
];

export default function Auth() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ username: '', password: '', first_name: '', email: '', role: 'seeker', company_name: '' });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const run = async (fn) => {
    setErr(''); setBusy(true);
    try { await fn(); } catch (x) { setErr(errText(x)); }
    setBusy(false);
  };
  const submit = (e) => {
    e.preventDefault();
    run(() => (mode === 'login' ? login(f.username.trim(), f.password) : register({ ...f, username: f.username.trim() })));
  };

  return (
    <div className="auth2">
      <section className="a2-hero">
        <div className="brand light"><span className="brand-mark">CS</span> CareerSpark</div>
        <h1>Your first role starts with one good application.</h1>
        <p>Jobs, internships, resumes and interviews in one place.</p>
        <ul className="a2-feats">
          {FEATURES.map(([ic, t, s]) => (
            <li key={t}><span><Icon name={ic} size={20} /></span><div><b>{t}</b><small>{s}</small></div></li>
          ))}
        </ul>
      </section>

      <form className="a2-sheet" onSubmit={submit}>
        <div className="a2-grip" aria-hidden="true" />
        <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
        <p className="muted a2-sub">{mode === 'login' ? 'Log in to continue your job search.' : 'It takes less than a minute.'}</p>

        <div className="seg" role="tablist">
          <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'on' : ''} onClick={() => setMode('login')}>Log in</button>
          <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'on' : ''} onClick={() => setMode('register')}>Sign up</button>
        </div>

        {mode === 'register' && (
          <>
            <div className="role-pick">
              <button type="button" className={f.role === 'seeker' ? 'on' : ''} onClick={() => setF({ ...f, role: 'seeker' })}>
                <Icon name="user" /><b>I'm looking for work</b><small>Student or job seeker</small>
              </button>
              <button type="button" className={f.role === 'company' ? 'on' : ''} onClick={() => setF({ ...f, role: 'company' })}>
                <Icon name="briefcase" /><b>I'm hiring</b><small>Company or recruiter</small>
              </button>
            </div>
            <label>{f.role === 'company' ? 'Contact person' : 'Full name'}<input value={f.first_name} onChange={set('first_name')} required autoComplete="name" /></label>
            {f.role === 'company' && <label>Company name<input value={f.company_name} onChange={set('company_name')} required /></label>}
            <label>Email<input type="email" value={f.email} onChange={set('email')} required autoComplete="email" /></label>
          </>
        )}

        <label>Username<input value={f.username} onChange={set('username')} required autoComplete="username" autoCapitalize="none" /></label>
        <label>Password
          <span className="pw">
            <input type={show ? 'text' : 'password'} value={f.password} onChange={set('password')} required minLength={6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
            <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}><Icon name={show ? 'eyeoff' : 'eye'} size={20} /></button>
          </span>
        </label>

        {err && <div className="alert" role="alert">{err}</div>}
        <button className="btn primary wide big" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button>

        <p className="a2-switch">
          {mode === 'login' ? 'New here? ' : 'Already have an account? '}
          <button type="button" className="link-btn" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'Create an account' : 'Log in'}</button>
        </p>
      </form>
    </div>
  );
}
