import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// Served from liamrawsthorne.github.io/north-pole-ops/
export default defineConfig({
  base: "/north-pole-ops/",
  plugins: [react(), tailwindcss()],
  build: {
    // React, Radix and the icons together come to about 160 kB gzipped.
    chunkSizeWarningLimit: 600,
  },
  resolve: {
    alias: {
      "@": `${import.meta.dirname}/src`,
    },
  },
})
