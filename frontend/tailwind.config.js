/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: '#FAF9F7',
          subtle: '#F3F1EC',
          elevated: '#FFFFFF',
        },
        navy: {
          DEFAULT: '#0F172A',
          soft: '#1E293B',
          muted: '#475569',
          subtle: '#64748B',
        },
        vaani: {
          indigo: '#4338CA',
          violet: '#6D28D9',
          accent: '#5B46E5',
          tint: '#EEF2FF',
          lavender: '#F5F3FF',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px rgba(15, 23, 42, 0.04)',
        elevated: '0 2px 6px rgba(15, 23, 42, 0.04), 0 16px 40px rgba(67, 56, 202, 0.08)',
        orb: '0 12px 36px rgba(79, 70, 229, 0.28), 0 2px 8px rgba(15, 23, 42, 0.12)',
      },
      animation: {
        'pulse-ring': 'pulseRing 1.8s cubic-bezier(0.215, 0.61, 0.355, 1) infinite',
        'fade-in': 'fadeIn 0.32s ease-out forwards',
        'slide-up': 'slideUp 0.38s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        pulseRing: {
          '0%': { transform: 'scale(0.95)', opacity: '0.6' },
          '70%': { transform: 'scale(1.38)', opacity: '0' },
          '100%': { transform: 'scale(1.38)', opacity: '0' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
