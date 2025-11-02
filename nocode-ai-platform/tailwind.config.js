/** @type {import('tailwindcss').Config} */
module.exports = {
	darkMode: ['class'],
	content: [
		'./pages/**/*.{ts,tsx}',
		'./components/**/*.{ts,tsx}',
		'./app/**/*.{ts,tsx}',
		'./src/**/*.{ts,tsx}',
	],
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px',
			},
		},
		extend: {
			fontFamily: {
				sans: ["'Inter'", '-apple-system', 'BlinkMacSystemFont', "'Segoe UI'", 'sans-serif'],
				mono: ["'SF Mono'", 'Consolas', "'Courier New'", 'monospace'],
			},
			fontSize: {
				'hero': ['64px', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '700' }],
				'title': ['48px', { lineHeight: '1.2', letterSpacing: '-0.01em', fontWeight: '700' }],
				'subtitle': ['32px', { lineHeight: '1.3', fontWeight: '600' }],
				'large': ['20px', { lineHeight: '1.6', fontWeight: '400' }],
				'body': ['16px', { lineHeight: '1.5', fontWeight: '400' }],
				'small': ['14px', { lineHeight: '1.5', fontWeight: '400' }],
				'caption': ['12px', { lineHeight: '1.4', letterSpacing: '0.01em', fontWeight: '400' }],
			},
			colors: {
				primary: {
					50: '#E6F0FF',
					100: '#CCE0FF',
					500: '#0066FF',
					600: '#0052CC',
					900: '#003D99',
					DEFAULT: '#0066FF',
				},
				neutral: {
					50: '#FAFAFA',
					100: '#F5F5F5',
					200: '#E5E5E5',
					500: '#A3A3A3',
					700: '#404040',
					900: '#171717',
				},
				success: {
					500: '#10B981',
					700: '#047857',
				},
				warning: {
					500: '#F59E0B',
					800: '#92400E',
				},
				error: {
					500: '#EF4444',
					700: '#B91C1C',
				},
				bg: {
					page: '#FAFAFA',
					surface: '#F5F5F5',
					elevated: '#FFFFFF',
				},
			},
			spacing: {
				'1': '8px',
				'2': '16px',
				'3': '24px',
				'4': '32px',
				'6': '48px',
				'8': '64px',
				'12': '96px',
				'16': '128px',
			},
			borderRadius: {
				'sm': '8px',
				'md': '12px',
				'lg': '16px',
				'xl': '24px',
				'full': '9999px',
			},
			boxShadow: {
				'card': '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
				'card-hover': '0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)',
				'modal': '0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04)',
				'focus': '0 0 0 3px rgba(0, 102, 255, 0.2)',
			},
			transitionDuration: {
				'fast': '200ms',
				'normal': '250ms',
				'slow': '300ms',
			},
			keyframes: {
				'fade-in': {
					'0%': { opacity: '0', transform: 'translateY(20px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' },
				},
				'slide-in': {
					'0%': { transform: 'translateX(-100%)' },
					'100%': { transform: 'translateX(0)' },
				},
			},
			animation: {
				'fade-in': 'fade-in 0.4s ease-out',
				'slide-in': 'slide-in 0.3s ease-out',
			},
		},
	},
	plugins: [require('tailwindcss-animate')],
}
