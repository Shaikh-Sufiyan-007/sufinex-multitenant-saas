/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
        },
        // Landing page identity — preserved untouched
        midnight: {
          DEFAULT: '#080F1E',
          deep: '#101D33',
          panel: '#0C1728',
        },
        electric: '#176BFF',
        ice: '#43B9FF',
        silver: '#B9C7D9',
        snow: '#F4F7FC',
        // Overworld Application Dashboard Palette (Dark + Light)
        ow: {
          bg: '#111912',
          sidebar: '#172319',
          card: '#202D23',
          elevated: '#2B3A2D',
          grass: '#78BE4B',
          emerald: '#36A66B',
          sky: '#59BCEB',
          oak: '#B98550',
          stone: '#737E76',
          text: '#F1F4EA',
          // Light mode Overworld surfaces
          lightBg: '#F3F6EF',
          lightSidebar: '#E5EDE0',
          lightCard: '#FFFFFF',
          lightElevated: '#EBF1E6',
          lightBorder: '#CBD6C6',
          lightText: '#162118',
          lightMuted: '#4F5E52',
        },
      },
      fontFamily: {
        sfDisplay: ['Geist', 'Inter', '-apple-system', 'Segoe UI', 'sans-serif'],
        sfBody: ['Inter', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        manrope: ['Manrope', 'Inter', '-apple-system', 'Segoe UI', 'sans-serif'],
        pixel: ['Silkscreen', 'monospace'],
      },
      boxShadow: {
        sfCard: '0 18px 48px -24px rgba(4, 10, 22, 0.9)',
        sfGlow: '0 0 0 1px rgba(67, 185, 255, 0.22), 0 24px 60px -30px rgba(23, 107, 255, 0.55)',
        owCard: '0 6px 20px -8px rgba(8, 14, 9, 0.45)',
        owLightCard: '0 6px 20px -10px rgba(22, 33, 24, 0.12)',
      },
    },
  },
  plugins: [],
}
