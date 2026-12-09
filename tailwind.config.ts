import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#B22218',
          dark: '#951B13',
          soft: '#FBECEA'
        },
        cream: '#FAF7F2',
        line: {
          DEFAULT: '#EFE9E0',
          strong: '#DCD2C6'
        },
        ink: {
          DEFAULT: '#2B211C',
          soft: '#6F6158'
        },
        success: {
          DEFAULT: '#1F8A4C',
          soft: '#E6F4EC'
        },
        warning: {
          DEFAULT: '#A8661A',
          soft: '#FDF1DE'
        },
        info: {
          DEFAULT: '#2563A8',
          soft: '#E7F0FA'
        }
      },
      fontFamily: {
        sans: ['var(--font-sans)', '"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', '"JetBrains Mono"', 'ui-monospace', 'monospace']
      },
      boxShadow: {
        soft: '0 1px 2px rgba(43,33,28,0.04), 0 4px 12px -4px rgba(43,33,28,0.08)',
        card: '0 1px 2px rgba(43,33,28,0.04), 0 12px 32px -12px rgba(43,33,28,0.14)',
        lift: '0 2px 6px rgba(43,33,28,0.06), 0 24px 48px -16px rgba(43,33,28,0.24)',
        brand: '0 10px 24px -10px rgba(178,34,24,0.65)'
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.23, 1, 0.32, 1)'
      }
    }
  },
  plugins: []
};

export default config;
