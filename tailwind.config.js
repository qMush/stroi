/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0F1F3D', 900: '#0A1630', 800: '#132a52', 700: '#1c3a6e', 500: '#3a5a8f' },
        concrete: { 50: '#F6F6F4', 100: '#ECECE9', 200: '#DCDCD7', 300: '#C4C4BD', 500: '#8C8C85', 700: '#55554F' },
        hard: { DEFAULT: '#F26B1D', 600: '#D9560C', 300: '#F8A56F' },
        line: '#9fb3d4',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Montserrat', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      maxWidth: { site: '1440px' },
    },
  },
  plugins: [],
};
