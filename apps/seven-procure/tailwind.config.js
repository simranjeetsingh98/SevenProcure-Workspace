/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#F7F5F1',
        ink: '#3F4A58',
        slate: '#5A6472',
        muted: '#8A94A2',
        faint: '#AEB4BE',
        brand: {
          DEFAULT: '#F0522B',
          dark: '#D8451F',
        },
        pink: '#E91E7B',
        amber: '#F7941E',
        gold: '#FBC02D',
        tan: '#D8B877',
        success: '#1E7F4C',
        successBg: '#E6F4EC',
        danger: '#C23B2A',
        dangerBg: '#FCEAE8',
        warn: '#97650A',
        warnBg: '#FDF0D2',
      },
      fontFamily: {
        display: ['var(--font-cormorant)', 'serif'],
        prose: ['var(--font-ebgaramond)', 'serif'],
        sans: ['var(--font-jost)', 'sans-serif'],
      },
      keyframes: {
        pulseDot: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.3' } },
        fadeUp: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: {
        pulseDot: 'pulseDot 1.6s infinite',
        fadeUp: 'fadeUp .2s ease',
      },
    },
  },
  plugins: [],
};
