/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        primary: {
          50: '#F0F7F7',
          100: '#D9ECEC',
          200: '#B5D9DA',
          300: '#84BFC1',
          400: '#519FA3',
          500: '#318186',
          600: '#21666B',
          700: '#0F4C5C',
          800: '#0C3D4A',
          900: '#092F3A',
          950: '#051D24',
        },
        accent: {
          50: '#FBF8EE',
          100: '#F5EDD3',
          200: '#EBD9A3',
          300: '#DFC16E',
          400: '#D4AB46',
          500: '#C59B27',
          600: '#A67C1B',
          700: '#855E17',
          800: '#6E4C1A',
          900: '#5C3F1A',
        },
        ivory: '#FAF9F6',
      },
      boxShadow: {
        soft: '0 8px 30px -8px rgba(15, 76, 92, 0.08)',
        elevated: '0 18px 45px -12px rgba(15, 76, 92, 0.16)',
      },
    },
  },
  plugins: [],
};