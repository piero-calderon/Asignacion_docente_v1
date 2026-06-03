/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fff1f4', 100: '#ffe3e9', 200: '#ffcbd7', 300: '#ffa2b7',
          400: '#fb6f91', 500: '#e83a65', 600: '#ce1f48', 700: '#a91538',
          800: '#8d1533', 900: '#76162f', 950: '#420817',
        },
        institutional: {
          DEFAULT: '#CE1F48',
          light: '#F7DDE4',
          dark: '#111111',
          gold: '#C7A34A',
          ink: '#050505',
          paper: '#FFF7F9',
        },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'soft-pop': 'softPop 0.18s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        softPop: {
          '0%': { transform: 'scale(0.98)', opacity: '0.4' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
