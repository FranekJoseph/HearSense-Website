/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        // Brand
        accent: {
          DEFAULT: '#2DD4BF',
          50: '#E6FBF8',
          100: '#CCF7F0',
          200: '#99EFE1',
          300: '#66E7D2',
          400: '#33DFC3',
          500: '#2DD4BF',
          600: '#22A99A',
          700: '#187F73',
          800: '#0F544D',
          900: '#072A26',
        },
        ink: {
          950: '#05080C',
          900: '#0A0F16',
          800: '#101822',
          700: '#1A2433',
          600: '#2A3445',
          500: '#3E4A5E',
          400: '#6B7689',
          300: '#9AA3B4',
          200: '#C7CCD6',
          100: '#E4E7EC',
          50: '#F4F5F8',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(45,212,191,0.35), 0 10px 40px -10px rgba(45,212,191,0.35)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'wave': {
          '0%, 100%': { transform: 'scaleY(0.4)' },
          '50%': { transform: 'scaleY(1)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.8s ease-out both',
        'wave': 'wave 1.4s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
