import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// Served from liamrawsthorne.github.io/north-pole-ops/
// Two front ends share src/lib: the dashboard at / and the elves' ledger at /christmas/.
export default defineConfig({
  base: "/north-pole-ops/",
  plugins: [react(), tailwindcss()],
  build: {
    // React, Radix and the icons together come to about 160 kB gzipped.
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      input: {
        dashboard: `${import.meta.dirname}/index.html`,
        christmas: `${import.meta.dirname}/christmas/index.html`,
      },
    },
  },
  resolve: {
    alias: {
      "@": `${import.meta.dirname}/src`,
    },
  },
})
