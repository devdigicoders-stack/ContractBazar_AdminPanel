/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0052CC', // ContractBazar Royal Blue (from logo)
          dark: '#0038D1',
          light: '#2684FF',
          50: '#EFF6FF',
          100: '#DBEAFE',
          500: '#0052CC',
          600: '#0038D1',
          700: '#002EAA',
        },
        secondary: {
          DEFAULT: '#FFB800', // ContractBazar Sun Gold (from logo)
          dark: '#E5A600',
          light: '#FFD54F',
        },
        accent: {
          DEFAULT: '#FFC107',
          dark: '#FFA000',
          light: '#FFD54F',
        },
        navy: {
          DEFAULT: '#06132D', // Deep logo navy
          dark: '#020B1C',
          light: '#0A1E46',
        }
      }
    },
  },
  plugins: [],
}
