import { defineConfig } from "vite"
import { devtools } from "@tanstack/devtools-vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

// GitHub Pages serves a project site from /<repo>/, so the deploy workflow
// sets BASE_PATH. Locally and on a custom domain it is the root.
const base = process.env.BASE_PATH ?? "/"

const config = defineConfig({
  base,
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    tailwindcss(),
    // A static site: every page is rendered to HTML at build time.
    // Every page is linked from the home page, so crawling finds them all.
    tanstackStart({
      prerender: { enabled: true, crawlLinks: true, failOnError: true },
    }),
    viteReact(),
  ],
})

export default config
