import { createContext, useContext, useState } from 'react';
import { authApi } from '../api/cinemaApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('user_profile');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('user_token') || '');

  const saveSession = (authData) => {
    localStorage.setItem('user_token', authData.token);
    localStorage.setItem('user_profile', JSON.stringify(authData.user));
    setToken(authData.token);
    setUser(authData.user);
  };

  const login = async (email, password) => {
    const data = await authApi.login({ email, password });
    if (data.user?.role !== 'USER') {
      throw new Error('Please use the admin portal for administrator accounts.');
    }
    saveSession(data);
    return data.user;
  };

  const register = async (name, email, password) => {
    const data = await authApi.register({ name, email, password });
    saveSession(data);
    return data.user;
  };

  const logout = async () => {
    await authApi.logout();
    localStorage.removeItem('user_token');
    localStorage.removeItem('user_profile');
    setToken('');
    setUser(null);
  };

  const updateUser = (nextUser) => {
    localStorage.setItem('user_profile', JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const isAuthenticated = Boolean(token && user && user.role === 'USER');

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
