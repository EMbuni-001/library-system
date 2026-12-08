
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        sage: {
          DEFAULT: '#3F6253',
          hover: '#335044',
          light: '#5A8A75',
          tint: '#EBF0EE',
        },
        linen: {
          DEFAULT: '#F7F7F2',
          mist: '#EEF2F0',
          sand: '#F3EFE6',
        },
        charcoal: {
          DEFAULT: '#222629',
          slate: '#16191B',
          muted: '#4B5257',
        },
        terracotta: {
          DEFAULT: '#C85A32',
          hover: '#AE4B27',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};