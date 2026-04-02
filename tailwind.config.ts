/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "celo-green": "#35D07F",
        "celo-gold": "#FBCC5C",
        "celo-purple": "#6C4FA3",
      },
    },
  },
  plugins: [],
};
