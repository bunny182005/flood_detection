/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Syne"', 'sans-serif'],
        body:    ['"DM Sans"', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        ink:  '#0A0E1A',
        navy: '#0F1629',
        card: '#141B2D',
        edge: '#1E2A45',
        blue: {
          400: '#38BDF8',
          500: '#0EA5E9',
          600: '#0284C7',
        },
        cyan: {
          400: '#22D3EE',
          500: '#06B6D4',
        },
        risk: {
          high:   '#EF4444',
          medium: '#F59E0B',
          low:    '#10B981',
        },
      },
      boxShadow: {
        glow:    '0 0 30px rgba(14,165,233,0.25)',
        'glow-sm':'0 0 15px rgba(14,165,233,0.15)',
        card:    '0 4px 24px rgba(0,0,0,0.35)',
      },
      borderRadius: {
        xl2: '16px',
        xl3: '20px',
      },
    },
  },
  plugins: [],
}
