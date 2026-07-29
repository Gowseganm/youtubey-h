import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0E1116',
        paper: '#F2F0EA',
        panel: {
          DEFAULT: '#161A21',
          light: '#FFFFFF',
        },
        signal: '#FF4D3D',
        teal: '#2DD4BF',
        border: {
          DEFAULT: '#242933',
          light: '#E4E1D8',
        },
      },
      fontFamily: {
        display: ['"General Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      keyframes: {
        pulseTally: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.35' },
        },
      },
      animation: {
        tally: 'pulseTally 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
