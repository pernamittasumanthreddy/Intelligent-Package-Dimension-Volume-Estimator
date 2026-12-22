/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: {
          DEFAULT: '#171A1D',
          900: '#0F1113',
          800: '#171A1D',
          700: '#22262B',
          600: '#2D3238',
        },
        ivory: {
          DEFAULT: '#F5F2EA',
          50: '#FAF9F5',
          100: '#F5F2EA',
          200: '#EAE4D6',
          300: '#DDD5C2',
        },
        industrial: {
          DEFAULT: '#F47738',
          hover: '#E06526',
          soft: '#FBE5D8',
          deep: '#C65218',
        },
        mutedgrey: {
          DEFAULT: '#92979C',
          light: '#C5C9CC',
          dark: '#5E6368',
        },
        success: {
          DEFAULT: '#2E7D5B',
          soft: '#E3F2EC',
        },
      },
      fontFamily: {
        sans: ['"Space Grotesk"', '"Inter"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      boxShadow: {
        panel: '0 8px 32px rgba(23, 26, 29, 0.08)',
        'panel-dark': '0 12px 40px rgba(0, 0, 0, 0.35)',
        industrial: '0 6px 24px rgba(244, 119, 56, 0.28)',
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
    },
  },
  plugins: [],
};
