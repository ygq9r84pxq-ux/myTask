/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Monday.com inspired color palette
                primary: {
                    DEFAULT: '#0073EA',
                    dark: '#0060B9',
                    light: '#579BFC',
                },
                success: '#00C875',
                warning: '#FDAB3D',
                danger: '#E44258',
                purple: '#A25DDC',
                dark: {
                    bg: '#181B34',
                    surface: '#292F4C',
                    border: '#323546',
                }
            },
        },
    },
    plugins: [],
}
