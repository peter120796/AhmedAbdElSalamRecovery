/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Fraunces', 'Tajawal', 'serif'],
        sans: ['"Hanken Grotesk"', 'Tajawal', 'system-ui', 'sans-serif'],
        ar: ['Tajawal', 'sans-serif'],
      },
      colors: {
        sage: {
          50: '#f3f7f4', 100: '#e3ece5', 200: '#c7d9cc',
          300: '#9fbda8', 400: '#6f9a7d', 500: '#4f7d60',
          600: '#3c644b', 700: '#31503e', 800: '#294033', 900: '#22352b',
        },
        clay: { 100: '#f7efe7', 200: '#ecd9c6', 400: '#d9a877', 600: '#b07c45' },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(31,36,33,.04), 0 8px 24px rgba(31,36,33,.06)',
      },
      keyframes: {
        rise: { '0%': { opacity: '0', transform: 'translateY(10px)' }, '100%': { opacity: '1', transform: 'none' } },
        pop: { '0%': { opacity: '0', transform: 'scale(.96)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
      },
      animation: {
        rise: 'rise .5s cubic-bezier(.22,1,.36,1) both',
        pop: 'pop .35s cubic-bezier(.22,1,.36,1) both',
      },
    },
  },
  plugins: [],
}
