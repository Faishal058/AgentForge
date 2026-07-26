/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Legacy tokens (kept for any missed references)
        darkBg:            '#090D16',
        cardBg:            '#0F1623',
        cardHover:         '#141C2D',
        inputBg:           '#0C1220',
        'nav-bg':          '#0B1019',
        borderColor:       '#1E2A3D',
        brandPrimary:      '#6366F1',
        brandPrimaryHover: '#4F46E5',
        brandPurple:       '#8B5CF6',
        brandEmerald:      '#10B981',
        brandAmber:        '#F59E0B',
        brandRose:         '#EF4444',
        textMuted:         '#6B7EA0',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['Inter', '-apple-system', 'sans-serif'],
      },
      animation: {
        'fade-in':    'fadeIn 0.35s ease-out both',
        'slide-up':   'fadeSlideUp 0.4s ease-out both',
        'spin-slow':  'spin 3s linear infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:       { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        fadeSlideUp:  { from: { opacity: '0', transform: 'translateY(20px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 12px rgba(99,102,241,0.3)' },
          '50%':       { boxShadow: '0 0 28px rgba(99,102,241,0.6)' },
        },
      },
    },
  },
  plugins: [],
}
