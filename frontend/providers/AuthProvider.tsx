"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import apiClient from '../lib/api-client';
import type { User } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: { name: string; email: string; password: string; confirmPassword: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('vidstream_token') : null;
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await apiClient.get('/auth/me');
      setUser(data.user);
    } catch (error) {
      console.error(error);
      localStorage.removeItem('vidstream_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await apiClient.post('/auth/login', { email, password });
    if (typeof window !== 'undefined') {
      localStorage.setItem('vidstream_token', data.token);
    }
    setUser(data.user);
  }, []);

  const signup = useCallback(async ({ name, email, password, confirmPassword }: { name: string; email: string; password: string; confirmPassword: string }) => {
    const { data } = await apiClient.post('/auth/signup', { name, email, password, confirmPassword });
    if (typeof window !== 'undefined') {
      localStorage.setItem('vidstream_token', data.token);
    }
    setUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.error(error);
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('vidstream_token');
    }
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    await loadUser();
  }, [loadUser]);

  const value = useMemo(
    () => ({ user, loading, login, signup, logout, refreshProfile }),
    [user, loading, login, signup, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return ctx;
};
