import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://www.grizzlymoosegames.com",
  // The services page of the old Wix site.
  redirects: { "/services-6": "/#services" },
  // Emits games.html and about.html, so older links keep working.
  build: { format: "file" },
  vite: { plugins: [tailwindcss()] },
});
