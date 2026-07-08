/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        ink: 'var(--ink)',
        'ink-2': 'var(--ink-2)',
        muted: 'var(--muted)',
        primary: 'var(--primary)',
        'primary-ink': 'var(--primary-ink)',
        soft: 'var(--border-soft)',
        mint: { DEFAULT: 'var(--mint)', deep: 'var(--mint-deep)' },
        sky: { DEFAULT: 'var(--sky)', deep: 'var(--sky-deep)' },
        coral: { DEFAULT: 'var(--coral)', deep: 'var(--coral-deep)' },
        lemon: { DEFAULT: 'var(--lemon)', deep: 'var(--lemon-deep)' },
        lav: { DEFAULT: 'var(--lav)', deep: 'var(--lav-deep)' },
        pink: 'var(--pink)',
      },
      borderRadius: {
        'clay-sm': 'var(--radius-sm)',
        'clay-md': 'var(--radius-md)',
        'clay-lg': 'var(--radius-lg)',
        'clay-pill': 'var(--radius-pill)',
      },
      boxShadow: {
        clay: 'var(--clay)',
        'clay-sm': 'var(--clay-sm)',
        'clay-press': 'var(--clay-press)',
      },
      fontFamily: {
        display: ['var(--font-display)'],
        body: ['var(--font-body)'],
      },
      transitionTimingFunction: {
        clay: 'var(--ease-clay)',
      },
    },
  },
  plugins: [],
};
