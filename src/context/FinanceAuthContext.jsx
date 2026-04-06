// Provides JWT auth state (user, token) to all finance dashboard pages.
// Stored in localStorage so a page refresh keeps the session alive.
import React, { createContext, useContext, useState, useEffect } from 'react';

const FinanceAuthContext = createContext(null);

export function FinanceAuthProvider({ children }) {
  const [user, setUser]   = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('finance_token'));
  const [loading, setLoading] = useState(true);

  // Rehydrate user from stored token on mount
  useEffect(() => {
    const stored = localStorage.getItem('finance_user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch (_) {}
    }
    setLoading(false);
  }, []);

  function login(userData, jwt) {
    setUser(userData);
    setToken(jwt);
    localStorage.setItem('finance_token', jwt);
    localStorage.setItem('finance_user', JSON.stringify(userData));
  }

  function logout() {
    setUser(null);
    setToken(null);
    localStorage.removeItem('finance_token');
    localStorage.removeItem('finance_user');
  }

  return (
    <FinanceAuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </FinanceAuthContext.Provider>
  );
}

export function useFinanceAuth() {
  return useContext(FinanceAuthContext);
}
