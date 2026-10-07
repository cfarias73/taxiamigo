/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        taxi: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B', // Primary Yellow
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
          dark: '#111827',
          black: '#0A0E17',
          card: '#182234',
        },
        status: {
          libre: '#10B981',      // Green: Available
          asignado: '#F59E0B',   // Yellow/Orange: Assigned / On way
          encamino: '#EA580C',   // Deep Orange: En camino
          abordar: '#8B5CF6',    // Purple/Blue: Passenger onboard
          fuera: '#64748B',      // Slate: Off duty
          sos: '#DC2626',        // Intense Red: Emergency SOS
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      screens: {
        'pwa-mobile': '400px',
      },
      boxShadow: {
        'taxi-glow': '0 0 25px -5px rgba(245, 158, 11, 0.35)',
        'sos-glow': '0 0 30px 5px rgba(220, 38, 38, 0.45)',
        'status-glow': '0 0 20px -3px rgba(16, 185, 129, 0.4)',
      },
      animation: {
        'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
        'radar': 'radar 3s linear infinite',
      },
      keyframes: {
        radar: {
          '0%': { transform: 'scale(0.8)', opacity: '0.9' },
          '100%': { transform: 'scale(2.4)', opacity: '0' },
        }
      }
    },
  },
  plugins: [],
}
