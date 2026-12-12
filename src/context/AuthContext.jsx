import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cmsApi } from '../api/cmsApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const res = await cmsApi.me();
      setAdmin(res.admin || null);
    } catch {
      setAdmin(null);
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const login = async (identifier, password) => {
    const res = await cmsApi.login(identifier, password);
    setAdmin(res.admin);
    return res.admin;
  };

  const logout = async () => {
    await cmsApi.logout().catch(() => {});
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{ admin, checkingAuth, login, logout, refreshSession }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
