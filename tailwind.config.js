/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html","./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bsiBgStart: "#1b1b3a",
        bsiBgEnd: "#2b1460",
        bsiGreen: "#34f5a0"
      }
    }
  },
  plugins: []
};
