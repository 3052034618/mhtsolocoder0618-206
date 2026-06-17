/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: '1rem',
    },
    extend: {
      colors: {
        primary: {
          50: '#FFF5EB',
          100: '#FFE6D1',
          200: '#FFCC9E',
          300: '#FFB36B',
          400: '#FF9938',
          500: '#FF8C42',
          600: '#F56B00',
          700: '#CC5800',
          800: '#994200',
          900: '#662C00',
        },
        secondary: {
          50: '#F0FDF4',
          100: '#DCFCE7',
          200: '#BBF7D0',
          300: '#86EFAC',
          400: '#6BCB77',
          500: '#4ADE80',
          600: '#22C55E',
          700: '#16A34A',
          800: '#15803D',
          900: '#166534',
        },
        cream: {
          50: '#FFFCF7',
          100: '#FFF9F0',
          200: '#FFF2DE',
          300: '#FFE9C9',
        },
        warm: {
          50: '#FAF8F6',
          100: '#F5F1ED',
          200: '#EDE6DF',
        }
      },
      fontFamily: {
        display: ['"Nunito"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px rgba(0, 0, 0, 0.06)',
        'soft-lg': '0 8px 30px rgba(0, 0, 0, 0.08)',
        'warm': '0 4px 20px rgba(255, 140, 66, 0.15)',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'bounce-soft': 'bounceSoft 2s infinite',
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
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
      },
    },
  },
  plugins: [],
};
