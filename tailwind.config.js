export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        mint: {
          50: '#E6F7F1',
          100: '#D1F2E6',
          500: '#10B981',
          600: '#0E9F6E',
          700: '#047857',
        },
        ink: '#1F2937',
      },
      fontFamily: { serif: ['Georgia', 'serif'] },
    },
  },
  plugins: [],
}
