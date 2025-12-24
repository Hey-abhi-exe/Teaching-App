/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6C63FF',
          50: '#F0EFFF',
          100: '#E0DFFF',
          200: '#C7C5FF',
          300: '#A5A2FF',
          400: '#8B87FF',
          500: '#6C63FF',
          600: '#5A52E6',
          700: '#4A42CC',
          800: '#3C35A8',
          900: '#2E2885',
        },
        secondary: {
          DEFAULT: '#3DFF78',
          50: '#E6FFF0',
          100: '#CCFFE1',
          200: '#99FFC3',
          300: '#66FFA5',
          400: '#3DFF78',
          500: '#14FF5A',
          600: '#00E64D',
          700: '#00CC44',
          800: '#00B33A',
          900: '#009930',
        },
        accent: {
          DEFAULT: '#FFD64D',
          50: '#FFF9E6',
          100: '#FFF3CC',
          200: '#FFE799',
          300: '#FFDB66',
          400: '#FFD64D',
          500: '#FFD133',
          600: '#E6BC1A',
          700: '#CCAA14',
          800: '#B3980F',
          900: '#99800A',
        },
        background: {
          DEFAULT: '#FAFAFA', // Pearl White
          dark: '#0F172A',
        },
        text: {
          primary: '#1E293B', // Luxury Slate
          secondary: '#64748B',
          light: '#FFFFFF',
        },
        'card-bg': 'rgba(255, 255, 255, 0.95)',
      },
      backgroundImage: {
        'glass': 'linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.9))',
        'gradient-primary': 'linear-gradient(135deg, #6C63FF 0%, #8B87FF 100%)',
        'gradient-secondary': 'linear-gradient(135deg, #3DFF78 0%, #14FF5A 100%)',
        'gradient-accent': 'linear-gradient(135deg, #FFD64D 0%, #FFD133 100%)',
      },
      fontFamily: {
        'heading': ['Space Grotesk', 'Sora', 'system-ui', 'sans-serif'],
        'body': ['Inter', 'Manrope', 'system-ui', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.5s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        glow: {
          '0%': { boxShadow: '0 0 20px rgba(99, 102, 241, 0.5)' },
          '100%': { boxShadow: '0 0 30px rgba(99, 102, 241, 0.8)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
      },
    },
  },
  plugins: [],
}

