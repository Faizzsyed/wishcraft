import React, { useEffect, useState } from 'react';
import { HiMoon, HiSun } from 'react-icons/hi';
import './ThemeToggle.css';

const getCurrentTheme = () => {
  if (typeof document === 'undefined') return 'dark';
  const currentTheme = document.documentElement.dataset.theme;
  return currentTheme === 'light' || currentTheme === 'dark' ? currentTheme : 'dark';
};

const applyTheme = (nextTheme) => {
  document.documentElement.dataset.theme = nextTheme;
  document.documentElement.style.colorScheme = nextTheme;
  localStorage.setItem('wishcraft-theme', nextTheme);
  window.dispatchEvent(new CustomEvent('wishcraft-theme-change', { detail: { theme: nextTheme } }));
};

const ThemeToggle = ({ className = '' }) => {
  const [theme, setTheme] = useState(getCurrentTheme);

  useEffect(() => {
    const handleThemeChange = (event) => {
      const nextTheme = event.detail?.theme || getCurrentTheme();
      setTheme(nextTheme);
    };

    const handleStorage = (event) => {
      if (event.key === 'wishcraft-theme') {
        setTheme(getCurrentTheme());
      }
    };

    window.addEventListener('wishcraft-theme-change', handleThemeChange);
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('wishcraft-theme-change', handleThemeChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const toggleTheme = () => {
    const currentTheme = getCurrentTheme();
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    setTheme(nextTheme);
  };

  return (
    <button
      type="button"
      className={`theme-toggle-btn ${className}`.trim()}
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {theme === 'dark' ? <HiSun size={20} /> : <HiMoon size={20} />}
    </button>
  );
};

export default ThemeToggle;
