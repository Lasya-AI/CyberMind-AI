/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Core surfaces — deep midnight navy / near-black for 3D layered depth
        void: "#040711",
        hull: "#090F1E",
        panel: "#0F172A",
        "panel-raised": "#162038",
        line: "#23304C",
        // Text
        ink: "#F1F5F9",
        "ink-dim": "#94A3B8",
        "ink-faint": "#64748B",
        // Signature accents — electric blue, cyan & cyber violet
        signal: "#3D7FFF",
        "signal-bright": "#60A5FA",
        "signal-dim": "#274C99",
        cyanx: "#22D3EE",
        cyber: "#8B5CF6",
        "cyber-deep": "#6D28D9",
        // Risk tiers (Green -> Yellow -> Orange -> Red)
        safe: "#22C55E",
        caution: "#EAB308",
        "risk-high": "#F97316",
        alarm: "#EF4444",
        "alarm-dim": "#7A2529",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      boxShadow: {
        panel: "0 1px 0 0 rgba(255,255,255,0.05) inset, 0 20px 50px -15px rgba(0,0,0,0.75)",
        glow: "0 0 36px -6px rgba(34, 211, 238, 0.35), 0 0 24px -6px rgba(61, 127, 255, 0.35), 0 0 18px -6px rgba(139, 92, 246, 0.25)",
        "glow-sm": "0 0 20px -4px rgba(56, 189, 248, 0.3)",
      },
      animation: {
        "fade-up": "fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "pulse-slow": "pulseSlow 3s ease-in-out infinite",
        "float-slow": "floatSlow 7s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: 0, transform: "translateY(14px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        pulseSlow: {
          "0%, 100%": { opacity: 0.55 },
          "50%": { opacity: 1 },
        },
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
    },
  },
  plugins: [],
};
