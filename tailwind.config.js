/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/templates/**/*.html', './app/static/js/**/*.js'],
  theme: {
    extend: {
      colors: { cream: '#FAF5E9', sky: '#90D5FF', ink: '#29251F' },
      fontFamily: {
        display: ['DM Serif Text', 'Georgia', 'serif'],
        sans: ['Source Sans 3', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
