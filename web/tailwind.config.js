export default {
  darkMode: 'class',
  content: ['./index.html', './*/index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Inter Variable"', 'system-ui', 'sans-serif'], serif: ['"Source Serif 4 Variable"', 'Georgia', 'serif'] },
      colors: { paper: '#f7f5f0', ink: '#111827', cobalt: { 600: '#1d4ed8', 800: '#1e3a8a' } },
    },
  },
  plugins: [],
};
