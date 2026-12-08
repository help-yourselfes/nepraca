/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './App.tsx', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(-10px)' },
          '50%': { transform: 'translateY(12px)' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        'orbit-tags': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        'orbit-tags-counter': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(-360deg)' },
        },
      },
      animation: {
        float: 'float 7s ease-in-out infinite',
        'spin-slow': 'spin-slow 48s linear infinite',
        'orbit-tags': 'orbit-tags 48s linear infinite',
        'orbit-tags-counter': 'orbit-tags-counter 48s linear infinite',
      },
    },
  },
  plugins: [],
};
