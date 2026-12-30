/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './paginas/**/*.html', './js/**/*.js'],
  darkMode: ['class', '[data-bs-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        neumo: {
          light: '#e0e5ec',
          dark: '#1e2430',
          ink: '#0f172a',
          paper: '#f8fafc'
        },
        morado: {
          700: '#6b21a8',
          600: '#7c3aed',
          300: '#c4b5fd'
        }
      },
      boxShadow: {
        neumo: '6px 6px 12px #a3b1c6, -6px -6px 12px #ffffff',
        'neumo-inset': 'inset 4px 4px 8px #a3b1c6, inset -4px -4px 8px #ffffff',
        'neumo-dark': '5px 5px 10px #12161f, -5px -5px 10px #2a3344',
        'neumo-dark-inset': 'inset 4px 4px 8px #12161f, inset -5px -5px 10px #2a3344'
      }
    }
  },
  plugins: []
};
