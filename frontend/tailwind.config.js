export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { display: ['Plus Jakarta Sans', 'sans-serif'], sans: ['Inter', 'sans-serif'] },
      colors: { ink: 'var(--text)', surface: 'var(--surface)', muted: 'var(--muted)', brand: { indigo: '#4F46E5', violet: '#7C3AED', cyan: '#06B6D4' }, success: '#10B981', warning: '#F59E0B', danger: '#F43F5E' },
      boxShadow: { soft: '0 18px 48px rgba(15, 23, 42, .08)', glow: '0 12px 32px rgba(79, 70, 229, .22)' },
    },
  },
  plugins: [],
}
