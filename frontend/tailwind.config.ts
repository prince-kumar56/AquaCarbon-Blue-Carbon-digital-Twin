import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        "city-cyan":     "#00E5FF",
        "city-green":    "#00FF9D",
        "city-amber":    "#FFB547",
        "city-red":      "#FF4D6D",
        "city-base":     "#080C14",
        "city-surface":  "#0E1420",
        "city-elevated": "#141B2B",
      },
    },
  },
  plugins: [],
};

export default config;