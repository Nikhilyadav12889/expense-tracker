/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0B0E14",
          900: "#12161F",
          800: "#1B212D",
          700: "#262E3D",
          600: "#3A4557",
        },
        paper: "#EDEAE2",
        muted: "#8B93A6",
        gold: {
          400: "#E8B24D",
          500: "#D99B2B",
        },
        coral: {
          400: "#FF7A6B",
          500: "#F0594A",
        },
        mint: {
          400: "#5EEAD4",
          500: "#2DD4BF",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      backgroundImage: {
        "grain": "radial-gradient(circle at 1px 1px, rgba(237,234,226,0.035) 1px, transparent 0)",
      },
    },
  },
  plugins: [],
};
