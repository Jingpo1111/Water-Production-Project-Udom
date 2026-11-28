import { createContext, useCallback, useContext, useState } from 'react';

const AuthContext = createContext(null);
const KEY = 'aquaflow-auth';

// Demo credentials – a real deployment must verify these on a server.
const VALID = { username: 'admin', password: 'admin123' };

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || 'null');
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(read);

  /** Returns true on success. `remember` keeps the session after the browser closes. */
  const login = useCallback((username, password, remember) => {
    if (username.trim().toLowerCase() !== VALID.username || password !== VALID.password) return false;
    const u = { username: VALID.username, name: 'អ្នកគ្រប់គ្រង', role: 'Admin' };
    localStorage.removeItem(KEY);
    sessionStorage.removeItem(KEY);
    (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(u));
    setUser(u);
    return true;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(KEY);
    sessionStorage.removeItem(KEY);
    setUser(null);
  }, []);

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
