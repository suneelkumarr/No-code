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
			colors: {
				// Design System Colors - Modern Minimalism Premium
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				
				// Primary Brand - Modern Blue
				primary: {
					50: '#E6F0FF',
					100: '#CCE0FF',
					500: '#0066FF',
					600: '#0052CC',
					900: '#003D99',
					DEFAULT: '#0066FF',
					foreground: '#FFFFFF',
				},
				
				// Neutral Palette (90% of interface)
				neutral: {
					50: '#FAFAFA',
					100: '#F5F5F5',
					200: '#E5E5E5',
					500: '#A3A3A3',
					700: '#404040',
					900: '#171717',
				},
				
				// Semantic Colors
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
				
				// Background Layers
				bg: {
					page: '#FAFAFA',
					surface: '#F5F5F5',
					elevated: '#FFFFFF',
				},
				
				text: {
					primary: '#171717',
					secondary: '#404040',
					disabled: '#A3A3A3',
					inverse: '#FFFFFF',
				},
				
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))',
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))',
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))',
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))',
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))',
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))',
				},
			},
			borderRadius: {
				sm: '8px',
				md: '12px',
				lg: '16px',
				xl: '24px',
				full: '9999px',
				DEFAULT: 'var(--radius)',
			},
			
			// Spacing System (8-point grid)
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
			
			// Typography Scale
			fontFamily: {
				primary: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
				mono: ['SF Mono', 'Consolas', 'Courier New', 'monospace'],
			},
			
			fontSize: {
				hero: ['64px', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
				title: ['48px', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
				subtitle: ['32px', { lineHeight: '1.3' }],
				large: ['20px', { lineHeight: '1.6' }],
				body: ['16px', { lineHeight: '1.5' }],
				small: ['14px', { lineHeight: '1.5' }],
				caption: ['12px', { lineHeight: '1.4', letterSpacing: '0.01em' }],
			},
			
			boxShadow: {
				// Card shadow - Subtle elevation
				card: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
				// Card hover - Gentle lift
				'card-hover': '0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)',
				// Modal - Prominent depth
				modal: '0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04)',
				// Focus ring - Brand-colored
				focus: '0 0 0 3px rgba(0, 102, 255, 0.2)',
			},
			
			keyframes: {
				'accordion-down': {
					from: { height: 0 },
					to: { height: 'var(--radix-accordion-content-height)' },
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: 0 },
				},
				'fade-in': {
					from: { opacity: '0', transform: 'translateY(20px)' },
					to: { opacity: '1', transform: 'translateY(0)' },
				},
				'slide-up': {
					from: { transform: 'translateY(100%)' },
					to: { transform: 'translateY(0)' },
				},
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'fade-in': 'fade-in 0.25s ease-out',
				'slide-up': 'slide-up 0.3s ease-out',
			},
		},
	},
	plugins: [require('tailwindcss-animate')],
}