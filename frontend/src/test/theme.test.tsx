import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '../hooks/useTheme';
import { ThemeToggle } from '../components/ThemeToggle';

describe('ThemeToggle', () => {
  it('toggles between light and dark themes and persists choice', () => {
    localStorage.clear();
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    fireEvent.click(screen.getByRole('button', { name: /Switch to dark theme/i }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('packvision_theme')).toBe('dark');
  });
});
