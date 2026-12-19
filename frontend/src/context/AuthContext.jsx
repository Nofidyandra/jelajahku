import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    const token = localStorage.getItem('jelajahku_token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await api.get('/auth/me');
      setUser(res.data.data);
    } catch {
      localStorage.removeItem('jelajahku_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
  }, []);

  const signUp = async ({ full_name, email, password }) => {
    const res = await api.post('/auth/register', { full_name, email, password });
    const { user: newUser, token } = res.data.data;
    localStorage.setItem('jelajahku_token', token);
    setUser(newUser);
    return newUser;
  };

  const signIn = async ({ email, password }) => {
    const res = await api.post('/auth/login', { email, password });
    const { user: loggedUser, token } = res.data.data;
    localStorage.setItem('jelajahku_token', token);
    setUser(loggedUser);
    return loggedUser;
  };

  const signOut = () => {
    localStorage.removeItem('jelajahku_token');
    setUser(null);
  };

  const value = {
    user,
    profile: user,
    isAdmin: user?.role === 'admin',
    loading,
    signUp,
    signIn,
    signOut,
    refreshProfile: fetchMe,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}