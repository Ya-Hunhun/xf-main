// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
    content: [
      "./index.html",
      "./src/**/*.{vue,js,ts,jsx,tsx}",
    ],
    safelist: [
      'text-primary',
      'text-secondary', 
      'text-success',
      'text-warning',
      'text-danger',
      'bg-primary',
      'bg-secondary',
      'bg-success', 
      'bg-warning',
      'bg-danger',
      'bg-primary/10',
      'bg-secondary/10',
      'bg-success/10',
      'bg-warning/10', 
      'bg-danger/10',
      'border-primary',
      'hover:bg-primary/90',
      'hover:text-primary',
      'hover:text-success',
      'hover:text-danger',
      'hover:border-primary',
      'focus:ring-primary/30',
      'focus:ring-2'
    ],
    theme: {
      extend: {
        colors: {
          primary: {
            DEFAULT: '#165DFF',
            50: '#f0f4ff',
            100: '#e0ebff',
            500: '#165DFF',
            600: '#1454e6',
            700: '#1149cc',
            900: '#0d3599'
          },
          secondary: {
            DEFAULT: '#0FC6C2',
            50: '#f0fdfc',
            100: '#ccfbf1',
            500: '#0FC6C2',
            600: '#0ea39f',
            700: '#0c827f'
          },
          success: {
            DEFAULT: '#00B42A',
            50: '#f0fdf4',
            100: '#dcfce7',
            500: '#00B42A',
            600: '#009624',
            700: '#00791e'
          },
          warning: {
            DEFAULT: '#FF7D00',
            50: '#fffbf0',
            100: '#fff3d3',
            500: '#FF7D00',
            600: '#e66d00',
            700: '#cc5e00'
          },
          danger: {
            DEFAULT: '#F53F3F',
            50: '#fef2f2',
            100: '#fee2e2',
            500: '#F53F3F',
            600: '#dc3535',
            700: '#c32b2b'
          },
          info: '#86909C',
          dark: '#1D2129',
          light: '#F2F3F5',
          'gray-50': '#F9FAFB',
          'gray-100': '#F3F4F6',
          'gray-200': '#E5E7EB',
          'gray-300': '#D1D5DB',
          'gray-400': '#9CA3AF',
          'gray-500': '#6B7280',
          'gray-600': '#4B5563',
          'gray-700': '#374151',
          'gray-800': '#1F2937',
          'gray-900': '#111827',
        },
        fontFamily: {
          inter: ['Inter', 'sans-serif'],
        },
        boxShadow: {
          'card': '0 4px 20px rgba(0, 0, 0, 0.08)',
          'card-hover': '0 8px 30px rgba(0, 0, 0, 0.12)',
          'dropdown': '0 10px 25px rgba(0, 0, 0, 0.1)',
        }
      },
    },
    plugins: [],
  }