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

  const saveUser = (userData) => {
    localStorage.setItem('user_profile', JSON.stringify(userData));
    setUser(userData);
  };

  const login = async (email, password) => {
    const userData = await authApi.login({ email, password });
    if (userData.role !== 'USER') {
      throw new Error('Please use the Admin Portal for administrator accounts.');
    }
    saveUser(userData);
    return userData;
  };

  const register = async (name, email, password) => {
    const userData = await authApi.register({ name, email, password });
    saveUser(userData);
    return userData;
  };

  const logout = async () => {
    await authApi.logout();
    localStorage.removeItem('user_profile');
    setUser(null);
  };

  const isAuthenticated = Boolean(user && user.role === 'USER');

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
