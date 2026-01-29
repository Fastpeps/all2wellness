import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        sage: {
          50: '#f4f7f5',
          100: '#e3ebe6',
          200: '#c5d9cd',
          300: '#9dbfcc', // Muted blue overlap
          500: '#5c8c74', // Primary Sage
          600: '#466e5a',
        },
        teal: {
          500: '#2d7a7a',
          600: '#236060',
        },
        'muted-blue': {
          500: '#64748b',
          600: '#475569',
        },
        'dark-grey': '#1A1A1A',
        'off-white': '#F9FAFB',
        'soft-grey': '#F3F4F6',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        display: ['var(--font-montserrat)', 'sans-serif'], // Added for headers
      },
      boxShadow: {
        'glow-teal': '0 0 40px -10px rgba(45, 122, 122, 0.15)',
        'glow-sage': '0 0 40px -10px rgba(92, 140, 116, 0.15)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
};
export default config;
