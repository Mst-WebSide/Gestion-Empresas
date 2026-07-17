import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: "#fcfcfb",
        plane: "#f9f9f7",
        ink: {
          primary: "#0b0b0b",
          secondary: "#52514e",
          muted: "#898781",
        },
        line: {
          hairline: "#e1e0d9",
          baseline: "#c3c2b7",
        },
        brand: {
          blue: "#2a78d6",
          green: "#008300",
          magenta: "#e87ba4",
          yellow: "#eda100",
          aqua: "#1baf7a",
          orange: "#eb6834",
          violet: "#4a3aa7",
          red: "#e34948",
        },
        status: {
          good: "#0ca30c",
          warning: "#fab219",
          serious: "#ec835a",
          critical: "#d03b3b",
        },
      },
    },
  },
  plugins: [],
};
export default config;
