/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FFFFFF",
        cloud: "#FFFBF6",
        ink: "#241B2F",
        "ink-soft": "#7A6C82",
        pink: {
          50: "#FFF3F8",
          100: "#FFE1EE",
          300: "#FFB0D3",
          500: "#FF6FA9",
          600: "#F2478E",
          700: "#D42C6F"
        },
        yellow: {
          50: "#FFFBEA",
          100: "#FFF6D9",
          300: "#FFE58A",
          500: "#FFD23F",
          600: "#F2B705"
        }
      },
      fontFamily: {
        display: ["'Fredoka'", "sans-serif"],
        body: ["'Inter'", "sans-serif"]
      },
      boxShadow: {
        tag: "0 6px 20px -6px rgba(242, 71, 142, 0.35)",
        soft: "0 4px 24px -8px rgba(36, 27, 47, 0.12)"
      },
      borderRadius: {
        blob: "42% 58% 63% 37% / 41% 45% 55% 59%"
      }
    }
  },
  plugins: []
};
