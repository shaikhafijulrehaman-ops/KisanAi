/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        editorial: ['Newsreader', 'Playfair Display', 'Georgia', 'serif'],
        ui: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        bg: {
          app: 'var(--color-bg-app)',
        },
        surface: {
          1: 'var(--color-surface-1)',
          2: 'var(--color-surface-2)',
          elevated: 'var(--color-surface-elevated)',
          sunken: 'var(--color-surface-sunken)',
        },
        border: {
          subtle: 'var(--color-border-subtle)',
          medium: 'var(--color-border-medium)',
          strong: 'var(--color-border-strong)',
          accent: 'var(--color-border-accent)',
        },
        text: {
          primary: 'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
          muted: 'var(--color-text-muted)',
          inverse: 'var(--color-text-inverse)',
        },
        brand: {
          DEFAULT: 'var(--color-brand)',
          hover: 'var(--color-brand-hover)',
          subtle: 'var(--color-brand-subtle)',
          text: 'var(--color-brand-text)',
        },
        decision: {
          doNow: 'var(--color-do-now)',
          doNowBg: 'var(--color-do-now-bg)',
          doNowBorder: 'var(--color-do-now-border)',
          consider: 'var(--color-consider-later)',
          considerBg: 'var(--color-consider-later-bg)',
          considerBorder: 'var(--color-consider-later-border)',
          monitor: 'var(--color-monitor)',
          monitorBg: 'var(--color-monitor-bg)',
          monitorBorder: 'var(--color-monitor-border)',
          water: 'var(--color-water)',
          waterBg: 'var(--color-water-bg)',
        }
      },
      boxShadow: {
        flat: 'var(--shadow-flat)',
        card: 'var(--shadow-card)',
        elevated: 'var(--shadow-elevated)',
        modal: 'var(--shadow-modal)',
      },
      borderRadius: {
        xs: 'var(--radius-xs)',
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
      },
      transitionTimingFunction: {
        snappy: 'cubic-bezier(0.16, 1, 0.3, 1)',
        natural: 'cubic-bezier(0.32, 0.72, 0, 1)',
      }
    },
  },
  plugins: [],
}
