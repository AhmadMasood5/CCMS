import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import AuthLayout from './AuthLayout.jsx';

export default function Register() {
  const { setFlash } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: '', reg_no: '', password: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const mismatch = form.confirm && form.confirm !== form.password;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { message } = await api('/register', { method: 'POST', body: form });
      setFlash({ type: 'success', text: message, path: '/login' });
      navigate('/login');
    } catch (err) {
      setFlash({ type: 'error', text: err.message });
      setBusy(false);
    }
  }

  return (
    <AuthLayout>
      <h2>Create a student account</h2>
      <p>You’ll use your registration number to log in.</p>
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="name">Full name</label>
          <input id="name" value={form.full_name} onChange={set('full_name')} required autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="reg">Registration number</label>
          <input id="reg" value={form.reg_no} onChange={set('reg_no')} required placeholder="FA23-BSE-001" autoComplete="username" />
        </div>
        <div className="field">
          <label htmlFor="pw">Password <span className="hint">At least 6 characters</span></label>
          <PasswordInput id="pw" value={form.password} onChange={set('password')} autoComplete="new-password" />
        </div>
        <div className="field">
          <label htmlFor="pw2">Confirm password</label>
          <PasswordInput id="pw2" value={form.confirm} onChange={set('confirm')} autoComplete="new-password" />
          {mismatch && <p className="field-error">The passwords don’t match yet.</p>}
        </div>
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
    </AuthLayout>
  );
}
