import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Baggrunde
        'bg-primary': '#1a1f2e',
        'bg-card': '#252b3d',
        'bg-hover': '#353d54',
        'bg-elevated': '#2d3548',
        
        // Accent
        'accent-primary': '#6366f1',
        'accent-secondary': '#8b5cf6',
        
        // Tekst
        'text-heading': '#F9FAFB',
        'text-body': '#D1D5DB',
        'text-secondary': '#9CA3AF',
        'text-muted': '#6B7280',
        
        // Kategorier
        'category-news': '#ef4444',
        'category-knowledge': '#3b82f6',
        'category-guides': '#10b981',
        'category-prompts': '#8b5cf6',
        'category-courses': '#f59e0b',
        'category-events': '#ec4899',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow': '0 0 20px rgba(99, 102, 241, 0.3)',
        'glow-lg': '0 0 40px rgba(99, 102, 241, 0.4)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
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

export default config;
