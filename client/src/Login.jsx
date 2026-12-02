import { useState } from 'react';
import { api } from './api.js';

export default function Login({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setErr('');
    try { onAuth(await api(`/auth/${mode}`, 'POST', f)); }
    catch (x) { setErr(x.message); }
  }

  return (
    <form className="card auth" onSubmit={submit}>
      <div className="mark">℞</div>
      <h1>{mode === 'login' ? 'Sign in' : 'Create your account'}</h1>
      {mode === 'register' && <label>Doctor name<input value={f.name} onChange={set('name')} required /></label>}
      <label>Email<input type="email" value={f.email} onChange={set('email')} required /></label>
      <label>Password<input type="password" minLength={8} value={f.password} onChange={set('password')} required /></label>
      {err && <p className="err" role="alert">{err}</p>}
      <button className="pri">{mode === 'login' ? 'Sign in' : 'Create account'}</button>
      <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr(''); }}>
        {mode === 'login' ? 'I need an account' : 'I already have an account'}
      </button>
    </form>
  );
}
