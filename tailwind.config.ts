import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-neue-haas)", "Neue Haas Grotesk Display Pro", "sans-serif"],
        mono: ["var(--font-monument-mono)", "ABC Monument Grotesk Mono", "monospace"],
      },
      colors: {
        bg: "var(--bg)",
        fg: "var(--fg)",
        "bg-invert": "var(--bg-invert)",
        "fg-invert": "var(--fg-invert)",
        "index-text-view": "var(--index-text-view)",
      },
      spacing: {
        gutter: "var(--gutter)",
        "page-gutter": "var(--page-gutter)",
      },
    },
  },
  plugins: [],
};
export default config;
