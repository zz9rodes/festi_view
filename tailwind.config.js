/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ground: "#12132A",
        "on-ground": "#FFFFFF",
        surface: "#1B1D3D",
        "on-surface": "#FFFFFF",
        "surface-raised": "#242752",
        "on-surface-raised": "#FFFFFF",
        "surface-border": "#32366E",
        primary: "#C81E3A",
        "on-primary": "#FFFFFF",
        "primary-lip": "#8F1126",
        "primary-soft": "#FF8DA1",
        accent: "#FFB800",
        "on-accent": "#12132A",
        "accent-lip": "#C78A00",
        mint: "#1FD18A",
        "on-mint": "#12132A",
        "mint-lip": "#149B65",
        sky: "#38BDF8",
        "on-sky": "#12132A",
        "ink-muted": "#B2B6DC",
        danger: "#EF4444",
        "on-danger": "#1C1C1C",
        "danger-lip": "#B91C1C",
      },
      borderRadius: {
        sm: "8px",
        DEFAULT: "12px",
        md: "12px",
        lg: "16px",
        xl: "24px",
        full: "9999px",
      },
      spacing: {
        xs: "4px",
        sm: "8px",
        md: "16px",
        lg: "24px",
        xl: "32px",
        "2xl": "48px",
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        display: ['"Fredoka"', "sans-serif"],
        headline: ['"Fredoka"', "sans-serif"],
        title: ['"Fredoka"', "sans-serif"],
        body: ['"Plus Jakarta Sans"', "sans-serif"],
        label: ['"Fredoka"', "sans-serif"],
      },
      fontSize: {
        "display-lg": [
          "44px",
          { lineHeight: "52px", letterSpacing: "-0.5px", fontWeight: "700" },
        ],
        "display-lg-mobile": [
          "32px",
          { lineHeight: "38px", letterSpacing: "-0.25px", fontWeight: "700" },
        ],
        "headline-lg": [
          "28px",
          { lineHeight: "34px", letterSpacing: "-0.25px", fontWeight: "700" },
        ],
        "headline-md": [
          "22px",
          { lineHeight: "28px", letterSpacing: "0px", fontWeight: "700" },
        ],
        "title-md": [
          "18px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "600" },
        ],
        "body-lg": [
          "16px",
          { lineHeight: "24px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "body-md": [
          "14px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "400" },
        ],
        "label-lg": [
          "15px",
          { lineHeight: "20px", letterSpacing: "0px", fontWeight: "700" },
        ],
        "label-sm": [
          "12px",
          { lineHeight: "16px", letterSpacing: "0.2px", fontWeight: "600" },
        ],
      },
      transitionDuration: {
        press: "100ms",
        "hover-fade": "150ms",
      },
      transitionDelay: {
        press: "0ms",
        "hover-fade": "0ms",
      },
      transitionTimingFunction: {
        press: "ease-out",
        "hover-fade": "ease-in-out",
      },
      boxShadow: {
        "tactile-primary": "0 4px 0 0 #8F1126",
        "tactile-accent": "0 4px 0 0 #C78A00",
        "tactile-mint": "0 4px 0 0 #149B65",
        "tactile-card": "0 6px 0 0 #32366E",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "pop-in": {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "pop-in": "pop-in 200ms ease-out",
      },
    },
  },
  plugins: [],
};
