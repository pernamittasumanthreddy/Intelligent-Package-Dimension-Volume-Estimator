import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light theme' : 'Dark theme'}
      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-ivory-300 bg-white text-charcoal hover:border-industrial hover:text-industrial transition-colors"
    >
      {isDark ? <Sun className="h-4 w-4 text-industrial" /> : <Moon className="h-4 w-4" />}
    </button>
  );
};
