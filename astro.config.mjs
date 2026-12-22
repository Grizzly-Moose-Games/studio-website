import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // GitHub Pages serves this repo from a sub-path. On a custom domain, set `site` to it and drop `base`.
  site: "https://grizzly-moose-games.github.io",
  base: "/studio-website",
  // Emits games.html and about.html, so links to the current site keep working.
  build: { format: "file" },
  vite: { plugins: [tailwindcss()] },
});
