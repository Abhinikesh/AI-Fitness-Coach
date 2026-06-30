/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        cream:      '#FFF8F0',
        creamDark:  '#F5ECD7',
        accent:     '#E8825A',
        accentDark: '#C96644',
        success:    '#4CAF7D',
        warning:    '#F5A623',
        error:      '#E85A5A',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        box:  '12px',
        pill: '9999px',
      },
      boxShadow: {
        card: '0 4px 24px rgba(0,0,0,0.08)',
        box:  '0 2px 12px rgba(0,0,0,0.06)',
      },
      keyframes: {
        slideInLeft: {
          '0%':   { transform: 'translateX(-100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)',     opacity: '1' },
        },
        slideInRight: {
          '0%':   { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)',    opacity: '1' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(232, 130, 90, 0.4)' },
          '50%':      { boxShadow: '0 0 0 12px rgba(232, 130, 90, 0)' },
        },
      },
      animation: {
        slideInLeft:  'slideInLeft 0.4s ease-out forwards',
        slideInRight: 'slideInRight 0.4s ease-out forwards',
        fadeIn:       'fadeIn 0.3s ease-out forwards',
        pulseGlow:    'pulseGlow 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
