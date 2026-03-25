/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef6ff',
          100: '#dcecff',
          200: '#bddcff',
          300: '#90c6ff',
          400: '#5ca8ff',
          500: '#3b8cff',
          600: '#256ee8',
          700: '#1f58c1',
          800: '#214a9b',
          900: '#223f7c'
        },
        surface: {
          50: '#fbfdff',
          100: '#f5f8fc',
          200: '#e8eef6',
          300: '#d9e3f0',
          400: '#a8b8cd',
          500: '#6c7c93',
          600: '#4a5870',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a'
        }
      },
      boxShadow: {
        soft: '0 10px 30px rgba(15, 23, 42, 0.08)',
        panel: '0 12px 32px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(148, 163, 184, 0.08)',
        floating: '0 20px 48px rgba(15, 23, 42, 0.14)',
      },
      borderRadius: {
        panel: '24px',
        card: '20px',
      },
      backdropBlur: {
        panel: '18px',
      },
      backgroundImage: {
        'app-shell': 'radial-gradient(circle at top left, rgba(59, 140, 255, 0.16), transparent 22%), radial-gradient(circle at top right, rgba(255, 255, 255, 0.72), transparent 18%), linear-gradient(180deg, #f8fbff 0%, #eef2f8 52%, #e8eef6 100%)',
        'hero-panel': 'linear-gradient(135deg, rgba(255,255,255,0.86) 0%, rgba(244,248,255,0.82) 48%, rgba(233,241,255,0.9) 100%)',
      }
    },
  },
  plugins: [],
};

