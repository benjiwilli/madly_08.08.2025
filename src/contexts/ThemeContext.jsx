import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('system');
  const [systemTheme, setSystemTheme] = useState('light');

  // Initialize theme from localStorage or system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('madlab-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    setSystemTheme(prefersDark ? 'dark' : 'light');

    // savedTheme can be 'light' | 'dark' | 'system'
    if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
      setTheme(savedTheme);
    } else {
      // default to system
      setTheme('system');
      localStorage.setItem('madlab-theme', 'system');
    }
  }, []);

  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement;

    // Resolve effective theme based on explicit setting or system
    const effectiveTheme = theme === 'system' ? systemTheme : theme;

    // data-theme for CSS variables
    root.setAttribute('data-theme', effectiveTheme);

    // Tailwind dark variant support
    if (effectiveTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Persist the user's selection (including 'system')
    localStorage.setItem('madlab-theme', theme);
    
    // Log theme change for debugging
    if (import.meta.env?.DEV) {
      console.log('Theme changed:', { theme, systemTheme, effectiveTheme });
    }
  }, [theme, systemTheme]);

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleChange = (e) => {
      const newSystemTheme = e.matches ? 'dark' : 'light';
      setSystemTheme(newSystemTheme);
      // If user opted for 'system', update the effective theme immediately
      const savedTheme = localStorage.getItem('madlab-theme');
      if (savedTheme === 'system') {
        // trigger effect by updating state (theme already 'system', so rely on systemTheme in deps)
        // No-op needed here; state update above will trigger recompute via effect deps.
      }
    };

    // Safari compatibility: addEventListener may not exist; fallback to addListener
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    } else {
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    // Cycle through: light -> dark -> system -> light
    setTheme(prev => (prev === 'light' ? 'dark' : prev === 'dark' ? 'system' : 'light'));
  }, []);

  const setThemeMode = useCallback((newTheme) => {
    // newTheme should be 'light' | 'dark' | 'system'
    if (newTheme === 'light' || newTheme === 'dark' || newTheme === 'system') {
      setTheme(newTheme);
      localStorage.setItem('madlab-theme', newTheme);
    }
  }, []);

  const effectiveTheme = theme === 'system' ? systemTheme : theme;
  const isDark = effectiveTheme === 'dark';
  const isSystem = theme === 'system';

  // Listen for theme toggle events from CLI
  useEffect(() => {
    const handleThemeToggle = () => {
      toggleTheme();
    };

    window.addEventListener('toggle-theme', handleThemeToggle);
    return () => window.removeEventListener('toggle-theme', handleThemeToggle);
  }, []);

  const value = useMemo(() => ({
    theme,
    systemTheme,
    isDark,
    isSystem,
    toggleTheme,
    setThemeMode,
  }), [theme, systemTheme, isDark, isSystem, toggleTheme, setThemeMode]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};
