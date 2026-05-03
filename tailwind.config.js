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
        cosmos: {
          900: "#03030a",
          800: "#070712",
          700: "#0b0b1d",
          600: "#13132b",
          500: "#1c1c3d",
        },
        nebula: {
          pink: "#ff5fa2",
          purple: "#7c4dff",
          blue: "#3aa0ff",
          cyan: "#19f5ff",
          gold: "#ffc857",
        },
      },
      boxShadow: {
        glow: "0 0 24px rgba(124, 77, 255, 0.45)",
        "glow-cyan": "0 0 24px rgba(25, 245, 255, 0.45)",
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
      },
      animation: {
        twinkle: "twinkle 3s ease-in-out infinite",
        floaty: "floaty 6s ease-in-out infinite",
        pulseRing: "pulseRing 1.8s cubic-bezier(0.4,0,0.6,1) infinite",
        gradientShift: "gradientShift 12s ease infinite",
        scan: "scan 3s linear infinite",
      },
      backgroundImage: {
        "cosmic-gradient":
          "linear-gradient(135deg, #ff5fa2 0%, #7c4dff 35%, #19f5ff 100%)",
        "aurora":
          "radial-gradient(ellipse at 20% 0%, rgba(124,77,255,0.35), transparent 60%), radial-gradient(ellipse at 80% 100%, rgba(25,245,255,0.25), transparent 60%), radial-gradient(ellipse at 50% 50%, rgba(255,95,162,0.18), transparent 70%)",
      },
    },
  },
  plugins: [],
};
