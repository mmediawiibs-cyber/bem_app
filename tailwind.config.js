/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      colors: { stit: { primary: '#005ACF', deepNavy: '#03224A', gold: '#D09420', ivory: '#F8F8F8', blue: '#005ACF', silver: '#D8D8E0' } },
    },
  },
  plugins: [],
};
