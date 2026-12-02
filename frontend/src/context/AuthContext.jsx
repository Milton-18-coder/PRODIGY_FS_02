import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';
import { useTheme } from './ThemeContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { applyTheme } = useTheme();
  const [admin, setAdmin] = useState(() => {
    try {
      const cached = localStorage.getItem('stratahr_admin');
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem('stratahr_token');
    if (!token) {
      setAdmin(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/auth/me');
      const profile = res.data.data;
      setAdmin(profile);
      localStorage.setItem('stratahr_admin', JSON.stringify(profile));
    } catch {
      localStorage.removeItem('stratahr_token');
      localStorage.removeItem('stratahr_admin');
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, admin: loggedAdmin } = res.data.data;
    localStorage.setItem('stratahr_token', token);
    localStorage.setItem('stratahr_admin', JSON.stringify(loggedAdmin));
    setAdmin(loggedAdmin);
    if (loggedAdmin.theme_preference) {
      applyTheme(loggedAdmin.theme_preference);
    }
    return loggedAdmin;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Proceed with local sign-out even if token already expired
    } finally {
      localStorage.removeItem('stratahr_token');
      localStorage.removeItem('stratahr_admin');
      setAdmin(null);
    }
  };

  const updateAdminState = (updated) => {
    setAdmin(updated);
    localStorage.setItem('stratahr_admin', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: Boolean(admin),
        loading,
        login,
        logout,
        refreshProfile,
        updateAdminState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
