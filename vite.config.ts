import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  envPrefix: ["VITE_", "DISCORD_", "GITHUB_USER", "LASTFM_USER", "INSTAGRAM_USER"],
  server: {
    proxy: { "/api": { target: process.env.VITE_API_URL ?? "http://localhost:8787", changeOrigin: true } },
  },
  build: {
    target: "es2022",
    cssMinify: true,
  },
});
