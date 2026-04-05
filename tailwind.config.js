/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 深蓝色调
        deepBlue: {
          900: '#0a1628',
          800: '#1a2744',
          700: '#2a3b5c',
          600: '#3a4f74',
          500: '#4a638c',
        },
        // 金色强调
        gold: {
          400: '#d4af37',
          500: '#c5a028',
          600: '#b6911f',
        },
      },
    },
  },
  plugins: [],
}