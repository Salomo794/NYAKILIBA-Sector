import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Institutional navy — primary brand colour for a public-sector office
        brand: {
          50: "#eef4fa",
          100: "#d9e6f3",
          200: "#b6cde6",
          300: "#8aacd3",
          400: "#5b86ba",
          500: "#3d679c",
          600: "#2f517f",
          700: "#274268",
          800: "#1d3350",
          900: "#16263c",
        },
        // Restrained gold accent, used for rules, highlights and emphasis
        gold: {
          50: "#fdf8ec",
          100: "#faedc9",
          200: "#f4d98d",
          300: "#ecc257",
          400: "#dcab2f",
          500: "#c08f18",
          600: "#9c7213",
          700: "#7d5a14",
          800: "#684b17",
          900: "#573f17",
        },
        slate: {
          50: "#f7f8fa",
          100: "#eef0f4",
          200: "#e0e4ea",
          300: "#c3cad5",
          400: "#98a2b1",
          500: "#6d788a",
          600: "#556070",
          700: "#414b5a",
          800: "#2d3542",
          900: "#1b2230",
        },
        ink: "#101827",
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
        card: "0 1px 2px rgba(16, 24, 39, 0.04), 0 14px 34px -18px rgba(16, 24, 39, 0.22)",
        soft: "0 1px 2px rgba(16, 24, 39, 0.06)",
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
