import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { UserResponse } from '../types';

interface AuthContextType {
  user: UserResponse | null;
  token: string | null;
  login: (token: string, user: UserResponse) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('gstmate_token'));
  const [user, setUser] = useState<UserResponse | null>(() => {
    const u = localStorage.getItem('gstmate_user');
    return u ? JSON.parse(u) : null;
  });

  const login = (t: string, u: UserResponse) => {
    localStorage.setItem('gstmate_token', t);
    localStorage.setItem('gstmate_user', JSON.stringify(u));
    setToken(t);
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem('gstmate_token');
    localStorage.removeItem('gstmate_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
