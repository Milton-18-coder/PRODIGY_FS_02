import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('stratahr_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('stratahr_theme', theme);
  }, [theme]);

  const toggleTheme = async (syncWithServer = true) => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (syncWithServer && localStorage.getItem('stratahr_token')) {
      try {
        await api.patch('/auth/theme', { theme: next });
      } catch (_) {
        // Non-blocking theme sync
      }
    }
  };

  const applyTheme = (nextTheme) => {
    if (nextTheme === 'dark' || nextTheme === 'light') {
      setTheme(nextTheme);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === 'dark', toggleTheme, applyTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
