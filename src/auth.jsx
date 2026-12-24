import { createContext, useContext, useState } from 'react';
import { api } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('ccms_user') || 'null'));
  const [flash, setFlash] = useState(null); // { type: 'success' | 'error', text }

  async function login(reg_no, password) {
    const { token, user } = await api('/login', { method: 'POST', body: { reg_no, password } });
    localStorage.setItem('ccms_token', token);
    localStorage.setItem('ccms_user', JSON.stringify(user));
    setUser(user);
    return user;
  }

  async function logout() {
    try { await api('/logout', { method: 'POST' }); } catch { /* session already gone */ }
    localStorage.removeItem('ccms_token');
    localStorage.removeItem('ccms_user');
    setUser(null);
    setFlash({ type: 'success', text: 'You have been logged out.', path: '/login' });
  }

  // called when the server says the token is no longer valid (e.g. server restarted)
  function expire() {
    localStorage.removeItem('ccms_token');
    localStorage.removeItem('ccms_user');
    setUser(null);
    setFlash({ type: 'error', text: 'Your session has expired. Please log in again.', path: '/login' });
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, expire, flash, setFlash }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
