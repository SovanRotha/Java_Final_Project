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

  const login = async (email, password) => {
    const userData = await authApi.login({ email, password });
    if (userData?.role !== 'ADMIN') {
      throw new Error('Access denied: Administrator account required.');
    }
    localStorage.setItem('admin_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const logout = async () => {
    await authApi.logout();
    localStorage.removeItem('admin_user');
    setUser(null);
  };

  const isAdmin = Boolean(user && user.role === 'ADMIN');

  return (
    <AuthContext.Provider value={{ user, isAdmin, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
