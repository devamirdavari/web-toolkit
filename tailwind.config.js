/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./src/**/*.{html,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        devtool: {
          bg: "#1e1e1e",
          panel: "#252526",
          border: "#3c3c3c",
          accent: "#3b82f6",
          text: "#d4d4d4",
          muted: "#8a8a8a"
        }
      },
      fontFamily: {
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"]
      }
    }
  },
  plugins: []
};
