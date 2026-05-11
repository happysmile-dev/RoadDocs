/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#0E5C3F",
          dark: "#0A4530",
          light: "#1F8055",
          50: "#EAF6EF",
          100: "#D4ECDE",
          200: "#A8D8BD",
        },
        accent: {
          green: "#22C58A",
          red: "#EF4F4F",
          amber: "#F5B500",
          orange: "#FF9F43",
        },
        ink: {
          900: "#0F1F18",
          700: "#384a40",
          500: "#6B7B73",
          300: "#B7C2BC",
        },
        canvas: "#F2F5F3",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(15,31,24,0.04), 0 6px 16px rgba(15,31,24,0.05)",
      },
      borderRadius: {
        xl2: "18px",
      },
    },
  },
  plugins: [],
};
