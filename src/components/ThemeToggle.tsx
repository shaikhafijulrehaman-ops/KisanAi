import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
  const [isDark, setIsDark] = useState<boolean>(true);

  useEffect(() => {
    // Check initial html class
    const isCurrentlyDark = document.documentElement.classList.contains('dark');
    setIsDark(isCurrentlyDark);
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);

    if (nextDark) {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      document.documentElement.setAttribute('data-theme', 'light');
    }
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to Sunlit Field (Light Theme)" : "Switch to Nocturne Soil (Dark Theme)"}
      className={`relative inline-flex items-center gap-2 px-3 py-2 rounded-full border border-border-medium bg-surface-1 text-text-primary hover:border-brand transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand active:scale-95 ${className}`}
      title={isDark ? "Theme: Nocturne Soil (Dark)" : "Theme: Sunlit Field (Light)"}
    >
      <div className="relative w-4 h-4 flex items-center justify-center">
        {isDark ? (
          <Moon className="w-4 h-4 text-brand animate-scale-in" aria-hidden="true" />
        ) : (
          <Sun className="w-4 h-4 text-amber-500 animate-scale-in" aria-hidden="true" />
        )}
      </div>
      <span className="hidden sm:inline-block text-xs font-medium font-ui">
        {isDark ? "Nocturne" : "Sunlit"}
      </span>
    </button>
  );
};
