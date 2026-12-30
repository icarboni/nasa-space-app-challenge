import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const token = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;
const pair = (name: string) => ({
  DEFAULT: token(name),
  foreground: token(`${name}-foreground`),
});

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: token("background"),
        foreground: token("foreground"),
        border: token("border"),
        input: token("input"),
        ring: token("ring"),
        primary: pair("primary"),
        secondary: pair("secondary"),
        muted: pair("muted"),
        accent: pair("accent"),
        popover: pair("popover"),
        card: pair("card"),
        destructive: pair("destructive"),
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      fontSize: {
        planet: ["clamp(2.6rem, 7.4vw, 7.5rem)", { lineHeight: "0.98", letterSpacing: "-0.045em" }],
        title: ["clamp(1.9rem, 4vw, 3.25rem)", { lineHeight: "1.08", letterSpacing: "-0.035em" }],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      transitionTimingFunction: { out: "var(--ease-out)" },
      keyframes: {
        rise: {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "none" },
        },
        unveil: {
          from: { opacity: "0", transform: "translateX(-28px)", clipPath: "inset(-10% 100% -20% -10%)" },
          to: { opacity: "1", transform: "none", clipPath: "inset(-10% -10% -20% -10%)" },
        },
      },
      animation: {
        rise: "rise 700ms var(--ease-out) both",
        unveil: "unveil 1100ms var(--ease-out) both",
      },
    },
  },
  plugins: [animate],
};
export default config;
