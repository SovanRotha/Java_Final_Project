import { createContext, useContext, useState } from 'react';
import { authApi } from '../api/adminApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('admin_token') || '');

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    if (res.user?.role !== 'ADMIN') {
      throw new Error('Access denied: Administrator account required.');
    }
    localStorage.setItem('admin_token', res.token);
    localStorage.setItem('admin_user', JSON.stringify(res.user));
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = async () => {
    await authApi.logout();
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    setToken('');
    setUser(null);
  };

  const updateUser = (nextUser) => {
    localStorage.setItem('admin_user', JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const isAdmin = Boolean(token && user && user.role === 'ADMIN');

  return (
    <AuthContext.Provider value={{ user, token, isAdmin, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
