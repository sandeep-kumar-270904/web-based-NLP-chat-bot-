/**
 * useAuth.js — Admin authentication hook.
 * Stores token in sessionStorage (cleared when tab closes).
 */

import { useState, useCallback } from 'react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';
const TOKEN_KEY   = 'anits_admin_token';
const USER_KEY    = 'anits_admin_user';

export function useAuth() {
  const [token, setToken]     = useState(() => sessionStorage.getItem(TOKEN_KEY) || null);
  const [username, setUsername] = useState(() => sessionStorage.getItem(USER_KEY) || null);
  const [error, setError]     = useState(null);
  const [loading, setLoading] = useState(false);

  const login = useCallback(async (uname, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ username: uname, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      sessionStorage.setItem(TOKEN_KEY, data.token);
      sessionStorage.setItem(USER_KEY, data.username);
      setToken(data.token);
      setUsername(data.username);
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    if (token) {
      try {
        await fetch(`${BACKEND_URL}/api/auth/logout`, {
          method:  'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch { /* silent */ }
    }
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    setToken(null);
    setUsername(null);
  }, [token]);

  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  return { token, username, login, logout, error, loading, authHeaders, isLoggedIn: !!token };
}
