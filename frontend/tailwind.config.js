/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Navy institutionnel — couleur principale
                navy: {
                    50:  '#f0f4fb',
                    100: '#dde6f5',
                    200: '#bacceb',
                    300: '#8aabdc',
                    400: '#5484c9',
                    500: '#3066b5',
                    600: '#2150a0',
                    700: '#1c4290',
                    800: '#1a3778',
                    900: '#112057',
                    950: '#0c1638',
                },
                // Bleu institutionnel (accent)
                primary: {
                    50:  '#eff6ff',
                    100: '#dbeafe',
                    200: '#bfdbfe',
                    300: '#93c5fd',
                    400: '#60a5fa',
                    500: '#3b82f6',
                    600: '#2563eb',
                    700: '#1d4ed8',
                    800: '#1e40af',
                    900: '#1e3a8a',
                    950: '#172554',
                },
                // Ardoise académique
                academic: {
                    50:  '#f8fafc',
                    100: '#f1f5f9',
                    200: '#e2e8f0',
                    300: '#cbd5e1',
                    400: '#94a3b8',
                    500: '#64748b',
                    600: '#475569',
                    700: '#334155',
                    800: '#1e293b',
                    900: '#0f172a',
                },
                // Or discret pour les accents
                gold: {
                    100: '#fef9e7',
                    200: '#fdf3c3',
                    300: '#fce77f',
                    400: '#fad03b',
                    500: '#c9a227',
                    600: '#b8860b',
                },
            },
            fontFamily: {
                sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
                serif: ['Georgia', 'Cambria', 'ui-serif', 'serif'],
            },
            boxShadow: {
                'card': '0 1px 3px 0 rgba(0,0,0,0.07), 0 1px 2px -1px rgba(0,0,0,0.04)',
                'card-md': '0 4px 6px -1px rgba(0,0,0,0.08), 0 2px 4px -2px rgba(0,0,0,0.04)',
                'card-lg': '0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -4px rgba(0,0,0,0.04)',
            },
            borderRadius: {
                'xl': '0.75rem',
                '2xl': '1rem',
                '3xl': '1.5rem',
            },
        },
    },
    plugins: [],
}
