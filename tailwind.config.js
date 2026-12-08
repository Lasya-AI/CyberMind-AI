/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Core surfaces — deep navy/charcoal, not pure black, so panels have depth.
        void: "#080B12",      // page background
        hull: "#0E1420",      // section background
        panel: "#141B29",     // card background
        "panel-raised": "#1A2333",
        line: "#252F42",      // hairline borders
        // Text
        ink: "#EDEFF4",       // primary text (soft white, not pure white)
        "ink-dim": "#9AA4B8", // secondary text
        "ink-faint": "#5C6883",
        // Signature accents — electric blue & cyber violet
        signal: "#3D7FFF",
        "signal-bright": "#60A5FA",
        "signal-dim": "#274C99",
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
        panel: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 12px 40px -12px rgba(0,0,0,0.6)",
        glow: "0 0 32px -6px rgba(61, 127, 255, 0.35), 0 0 18px -6px rgba(139, 92, 246, 0.25)",
        "glow-sm": "0 0 18px -4px rgba(61, 127, 255, 0.28)",
      },
      animation: {
        "fade-up": "fadeUp 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "fade-in": "fadeIn 0.5s ease-out forwards",
        "pulse-slow": "pulseSlow 3s ease-in-out infinite",
        "float-slow": "floatSlow 7s ease-in-out infinite",
        "sweep": "sweep 2.2s linear infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: 0, transform: "translateY(16px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        pulseSlow: {
          "0%, 100%": { opacity: 0.55 },
          "50%": { opacity: 1 },
        },
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        sweep: {
          "0%": { backgroundPosition: "0% 0%" },
          "100%": { backgroundPosition: "200% 0%" },
        },
      },
    },
  },
  plugins: [],
};
