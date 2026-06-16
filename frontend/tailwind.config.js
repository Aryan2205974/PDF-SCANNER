/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#080a10',
        darkCard: '#0f131a',
        darkBorder: '#1b202e',
        brandPrimary: '#6366f1',
        brandAccent: '#8b5cf6',
        successGreen: '#10b981',
        warningYellow: '#f59e0b',
        errorRed: '#ef4444',
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
