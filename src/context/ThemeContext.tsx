import { useState, createContext, useEffect, useCallback, useMemo, type ReactNode } from 'react';
import { STORAGE_KEYS } from '../constants';

export type Theme = 'light' | 'dark';
export interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

const loadingInitialTheme = (): Theme => {
  try {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
    return savedTheme === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState(loadingInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // Ignore the error if localStorage is unavailable or full
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo(() => {
    return { theme, toggleTheme };
  }, [theme, toggleTheme]);

  return <ThemeContext value={value}>{children}</ThemeContext>;
}
