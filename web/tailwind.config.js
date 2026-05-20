/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--bg) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        edge: 'rgb(var(--edge) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        primary: 'rgb(var(--primary) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        ok: 'rgb(var(--ok) / <alpha-value>)',
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        bitmap: ['VT323', '"Press Start 2P"', 'monospace'],
        display: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        tightest: '-0.04em',
      },
      animation: {
        'blink-step': 'blink 1.1s steps(2) infinite',
        'spool-spin': 'spoolSpin 1.6s steps(8) infinite',
        'eq-1': 'eqBounce 0.7s steps(4) infinite alternate',
        'eq-2': 'eqBounce 0.9s steps(4) infinite alternate',
        'eq-3': 'eqBounce 1.1s steps(4) infinite alternate',
        'scan': 'scan 4s steps(40) infinite',
        'pop-in': 'popIn 0.18s steps(3) forwards',
      },
      keyframes: {
        blink: {
          '0%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        spoolSpin: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        eqBounce: {
          '0%': { transform: 'scaleY(0.3)' },
          '100%': { transform: 'scaleY(1)' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        popIn: {
          '0%': { transform: 'scale(0.6)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      boxShadow: {
        'pixel': '4px 4px 0 0 rgb(var(--ink))',
        'pixel-sm': '2px 2px 0 0 rgb(var(--ink))',
        'glow': '0 0 12px rgb(var(--primary) / 0.6), 0 0 24px rgb(var(--primary) / 0.3)',
      },
    },
  },
  plugins: [],
};
