import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Forwards to server.js (the local stand-in for Vercel's /api
      // serverless functions) so `npm run dev` works end-to-end without
      // needing the Vercel CLI.
      "/api": {
        target: `http://localhost:${process.env.API_PORT || 5174}`,
        changeOrigin: true
      }
    }
  }
});
