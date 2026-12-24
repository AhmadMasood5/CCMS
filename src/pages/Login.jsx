import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import AuthLayout from './AuthLayout.jsx';

export default function Login() {
  const { user, login, setFlash } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ reg_no: '', password: '' });
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(form.reg_no, form.password);
      setFlash(null);
      navigate(u.role === 'admin' ? '/admin' : '/student');
    } catch (err) {
      setFlash({ type: 'error', text: err.message });
      setBusy(false);
    }
  }

  return (
    <AuthLayout>
      <h2>Log in</h2>
      <p>Use your registration number. Administrators use their username.</p>
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="reg">Registration number</label>
          <input id="reg" value={form.reg_no} required placeholder="FA23-BSE-001" autoComplete="username"
                 onChange={(e) => setForm({ ...form, reg_no: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="pw">Password</label>
          <PasswordInput id="pw" value={form.password} autoComplete="current-password"
                         onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="auth-switch">First time here? <Link to="/register">Create a student account</Link></p>
      <p className="demo-note">Demo accounts: log in as <b>admin</b> with the <b>ADMIN_PASSWORD</b> value, or as student <b>FA23-BSE-001</b> with <b>student123</b>.</p>
    </AuthLayout>
  );
}
