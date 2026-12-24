/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#003366',
        footer: '#0A1F3D',
        gold: { DEFAULT: '#F4C23B', dark: '#7A5600' },
        page: '#EDF0F5',
        ink: '#0E1726',
        sub: '#4F5D73',
        faint: '#5F6E84',
        track: '#DEE5EF',
        line: '#D9DFE9',
        blue: { tint: '#E0ECFA', ink: '#1B4D8C' },
        green: { tint: '#DEF2E6', ink: '#1C6943' },
        purple: { tint: '#EBE6FA', ink: '#5B2E9E' },
        yellow: { tint: '#FFF3D1', ink: '#7A5600' },
        red: { tint: '#FDE6DE', ink: '#A03A20' },
        month: '#B3261E',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: { card: '28px' },
    },
  },
  plugins: [],
}
