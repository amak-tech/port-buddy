/**** @type {import('tailwindcss').Config} ****/
export default {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace']
      },
      boxShadow: {
        panel: '0 8px 28px -10px rgb(24 46 94 / 12%), 0 2px 5px rgb(24 46 94 / 4%)',
      },
      colors: {
        ink: '#10162a',
        body: '#38435b',
        muted: '#56647b',
        quiet: '#637087',
        line: '#e1e6ef',
        canvas: '#f6f8fc',
        brand: '#3455ed',
        indigo: {
          400: '#5574ff', 500: '#4562ff', 600: '#3455ed', 700: '#2443cc',
        },
        jb: {
          blue: '#3455ed', purple: '#6540c5', pink: '#b73775', orange: '#b04b0d',
        }
      },
      keyframes: {
        progress: {
          '0%': { transform: 'translateX(-100%)' },
          '50%': { transform: 'translateX(-30%)' },
          '100%': { transform: 'translateX(0%)' },
        },
        flow: {
          '0%': { left: '-10%' },
          '100%': { left: '110%' },
        },
      },
      animation: {
        progress: 'progress 2s ease-in-out infinite',
        flow: 'flow 3s linear infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
}
