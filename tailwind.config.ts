import type { Config } from "tailwindcss";
import colors from "tailwindcss/colors";

/**
 * A colour with a light twin in src/app/look.css. The dark one, here, counts wherever nothing sets the variable:
 * in the dark look, and always on the member and admin pages.
 */
const twin = (name: string, dark: string) => `rgb(var(--${name}, ${[1, 3, 5].map((n) => parseInt(dark.slice(n, n + 2), 16)).join(" ")}) / <alpha-value>)`;
const twins = (family: "zinc" | "slate" | "purple" | "indigo" | "cyan" | "emerald" | "amber" | "red", ...shades: `${50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950}`[]) =>
  Object.fromEntries(shades.map((shade) => [shade, twin(`${family}-${shade}`, colors[family][shade])]));

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // On the public pages "white" is the strongest text and "black" the deepest background, so in the light look they
        // trade places. "snow" is white in both, for the words on a coloured button.
        white: twin("white", "#ffffff"),
        black: twin("black", "#000000"),
        snow: "#ffffff",
        zinc: twins("zinc", "200", "300", "400", "500", "600", "700", "800", "900", "950"),
        slate: twins("slate", "100"),
        purple: twins("purple", "300", "400", "900", "950"),
        indigo: twins("indigo", "400"),
        cyan: twins("cyan", "300", "950"),
        emerald: twins("emerald", "200", "300", "400", "950"),
        amber: twins("amber", "200", "300", "400", "950"),
        red: twins("red", "300", "400"),
        void: {
          black: twin("void-black", "#08070d"),
          dark: twin("void-dark", "#0e0c15"),
          card: twin("void-card", "#161424"),
          panel: twin("void-panel", "#100f1a"),
          deep: twin("void-deep", "#050409"),
          purple: twin("void-purple", "#8b5cf6"),
          cyan: twin("void-cyan", "#06b6d4"),
          pink: twin("void-pink", "#ec4899"),
          blue: twin("void-blue", "#3b82f6"),
        },
      },
      // The line at the top while the next page is made: fast at first, and it never quite gets there.
      keyframes: { going: { from: { transform: "scaleX(0)" }, to: { transform: "scaleX(.92)" } } },
      animation: { going: "going 5s cubic-bezier(.1, .7, .2, 1) .15s both" },
      fontFamily: {
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "liberation mono", "courier new", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
