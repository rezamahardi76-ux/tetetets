/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Space Grotesk'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      colors: {
        carbon: {
          950: "#000000",
          900: "#050505",
          800: "#0a0a0a",
          700: "#111111",
          600: "#181818",
          500: "#222222",
          400: "#2a2a2a",
          300: "#3a3a3a",
          200: "#5a5a5a",
        },
        ash: {
          50: "#f4f4f4",
          100: "#dcdcdc",
          200: "#a8a8a8",
          300: "#787878",
          400: "#4a4a4a",
        },
        // Single accent kept for cosmic flavour. Used sparingly.
        signal: {
          cyan: "#19f5ff",
          amber: "#ffc857",
          red: "#ff4d4d",
          green: "#7cff8e",
        },
        // Aliases retained for backward compat with older components.
        cosmos: {
          900: "#000000",
          800: "#050505",
          700: "#0a0a0a",
          600: "#111111",
          500: "#181818",
        },
        nebula: {
          pink: "#ffffff",
          purple: "#a8a8a8",
          blue: "#a8a8a8",
          cyan: "#19f5ff",
          gold: "#ffc857",
        },
      },
      boxShadow: {
        glow: "0 0 24px rgba(25, 245, 255, 0.18)",
        "glow-cyan": "0 0 24px rgba(25, 245, 255, 0.25)",
        frame: "inset 0 0 0 1px rgba(255,255,255,0.08)",
      },
      keyframes: {
        twinkle: {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "1" },
        },
        floaty: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        pulseRing: {
          "0%": { transform: "scale(0.8)", opacity: "0.8" },
          "100%": { transform: "scale(2.4)", opacity: "0" },
        },
        gradientShift: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        glitchX: {
          "0%, 92%, 100%": { transform: "translateX(0)" },
          "94%": { transform: "translateX(-2px)" },
          "96%": { transform: "translateX(2px)" },
          "98%": { transform: "translateX(-1px)" },
        },
        ticker: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        twinkle: "twinkle 3s ease-in-out infinite",
        floaty: "floaty 6s ease-in-out infinite",
        pulseRing: "pulseRing 1.8s cubic-bezier(0.4,0,0.6,1) infinite",
        gradientShift: "gradientShift 12s ease infinite",
        scan: "scan 3s linear infinite",
        glitchX: "glitchX 4s steps(1) infinite",
        ticker: "ticker 60s linear infinite",
      },
      backgroundImage: {
        "scan-grid":
          "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
        "diag-stripes":
          "repeating-linear-gradient(135deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 7px)",
        // Backwards-compat: kept so older components don't break, but rendered as flat black.
        "cosmic-gradient":
          "linear-gradient(135deg, #111111 0%, #181818 100%)",
        "aurora":
          "radial-gradient(ellipse at 30% 0%, rgba(25,245,255,0.04), transparent 60%)",
      },
      backgroundSize: {
        grid: "44px 44px",
        gridSm: "28px 28px",
      },
    },
  },
  plugins: [],
};
