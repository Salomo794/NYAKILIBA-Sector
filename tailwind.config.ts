import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        pink: {
          50: "#fdf2f5",
          100: "#fbe4eb",
          200: "#f6c6d5",
          300: "#ef9eba",
          400: "#e56a98",
          500: "#d43f76",
          600: "#b92e63",
          700: "#9a2452",
          800: "#7c1d44",
          900: "#5f1734",
        },
        sunshine: {
          50: "#fffaeb",
          100: "#fff1c6",
          200: "#ffe088",
          300: "#ffd24f",
          400: "#f2c230",
          500: "#e0a800",
          600: "#b88a00",
          700: "#946c00",
          800: "#7a5800",
          900: "#664a00",
        },
        slate: {
          50: "#f6f7f9",
          100: "#eceef2",
          200: "#d9dde5",
          300: "#b8bfcd",
          400: "#8a93a3",
          500: "#6b7487",
          600: "#555d6e",
          700: "#454c5a",
          800: "#353b47",
          900: "#1f2430",
        },
        ink: "#1f2430",
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 6px 24px rgba(31, 36, 48, 0.10)",
        soft: "0 2px 10px rgba(31, 36, 48, 0.07)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.25s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
