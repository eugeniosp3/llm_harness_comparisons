import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0A0B0D",
        graphite: "#15181C",
        steel: "#2A2E34",
        bone: "#ECE7DD",
        ember: {
          DEFAULT: "#FF7A1A",
          50: "#FFF1E5",
          100: "#FFDDC0",
          400: "#FF944D",
          500: "#FF7A1A",
          600: "#E6660A",
        },
        ice: {
          DEFAULT: "#7CE7FF",
          400: "#A6F0FF",
          500: "#7CE7FF",
          600: "#3FCFE8",
        },
      },
      fontFamily: {
        display: [
          "var(--font-display)",
          "SF Pro Display",
          "Inter",
          "system-ui",
          "sans-serif",
        ],
        sans: [
          "var(--font-sans)",
          "SF Pro Text",
          "Inter",
          "system-ui",
          "sans-serif",
        ],
        mono: [
          "var(--font-mono)",
          "SF Mono",
          "ui-monospace",
          "Menlo",
          "monospace",
        ],
      },
      letterSpacing: {
        tightest: "-0.04em",
        tighter: "-0.02em",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      boxShadow: {
        glass:
          "0 1px 0 rgba(255,255,255,0.06) inset, 0 30px 60px -20px rgba(0,0,0,0.6)",
        "glass-light":
          "0 1px 0 rgba(255,255,255,0.5) inset, 0 20px 40px -20px rgba(0,0,0,0.15)",
        ember: "0 0 0 1px rgba(255,122,26,0.4), 0 0 24px -4px rgba(255,122,26,0.55)",
      },
      backdropBlur: {
        xs: "2px",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        scan: {
          "0%, 100%": { transform: "translateY(0%)", opacity: "0.0" },
          "50%": { opacity: "0.6" },
          "99%": { transform: "translateY(100%)", opacity: "0.0" },
        },
        breathe: {
          "0%, 100%": { opacity: "0.7" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        shimmer: "shimmer 2.4s linear infinite",
        scan: "scan 3.5s ease-in-out infinite",
        breathe: "breathe 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
