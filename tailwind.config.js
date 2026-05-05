/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563EB',
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
          900: '#1E3A8A',
        },
        success: {
          DEFAULT: '#16A34A',
          50: '#F0FDF4',
          100: '#DCFCE7',
          600: '#16A34A',
          700: '#15803D',
        },
        warning: {
          DEFAULT: '#EA580C',
          50: '#FFF7ED',
          100: '#FFEDD5',
          600: '#EA580C',
          700: '#C2410C',
        },
        danger: {
          DEFAULT: '#EF4444',
          50: '#FEF2F2',
          600: '#EF4444',
          700: '#DC2626',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['10px', '14px'],
      },
      borderRadius: {
        lg: '0.5rem',
        md: '0.375rem',
        sm: '0.25rem',
      },
      keyframes: {
        pulse_dot: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        slideInRight: {
          from: { transform: 'translateX(24px)', opacity: '0' },
          to: { transform: 'translateX(0)', opacity: '1' },
        },
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        flashBg: {
          '0%': { backgroundColor: 'rgba(255,255,255,1)' },
          '40%': { backgroundColor: 'rgba(239,246,255,1)' },
          '100%': { backgroundColor: 'rgba(255,255,255,1)' },
        },
        attentionBlink: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(37,99,235,0.7)', transform: 'scale(1)' },
          '50%': { boxShadow: '0 0 0 6px rgba(37,99,235,0)', transform: 'scale(1.04)' },
        },
      },
      animation: {
        pulse_dot: 'pulse_dot 1.5s ease-in-out infinite',
        shimmer: 'shimmer 1.5s linear infinite',
        slideInRight: 'slideInRight 0.3s ease-out',
        fadeIn: 'fadeIn 0.2s ease-out',
        flashBg: 'flashBg 0.6s ease-out',
        attentionBlink: 'attentionBlink 1.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
