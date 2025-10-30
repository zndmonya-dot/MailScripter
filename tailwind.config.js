/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6750A4',
          50: '#F4F1FF',
          100: '#E9E4FF',
          200: '#D4CAFF',
          300: '#BFB0FF',
          400: '#A996FF',
          500: '#6750A4',
          600: '#4F378B',
          700: '#381E72',
          800: '#21005D',
          900: '#1A0049',
        },
        surface: {
          DEFAULT: '#FEF7FF',
          container: '#F3EDF7',
          'container-high': '#ECE6F0',
          'container-highest': '#E6E0E9',
        },
      },
    },
  },
  plugins: [],
}

