/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: "class",
    content: [
        "./src/**/*.{js,jsx,ts,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                purple: {
                    50: "#f6eff9",
                    100: "#eadbf2",
                    200: "#d8bfe6",
                    300: "#c39bd6",
                    400: "#a970c0",
                    500: "#8140a5",
                    600: "#612D87",
                    700: "#522370",
                    800: "#421b5c",
                    900: "#311446",
                },
            },
            fontFamily: {
                sans: ['"Outfit"', 'sans-serif'],
            }
        },
    },
    plugins: [],
}
