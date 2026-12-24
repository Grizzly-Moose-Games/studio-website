# studio-website
Grizzly Moose Games Inc. studio website, built with [Astro](https://astro.build) and [Tailwind CSS](https://tailwindcss.com).

- `src/pages/index.astro`: Home
- `src/pages/games.astro`: Our Games and services
- `src/pages/about.astro`: About, values and team

## Running it locally

Needs Node 22.12 or newer (`nvm use` picks it up from `.nvmrc`).

```bash
npm install
npm run dev
```

Then visit http://localhost:4321/.

`npm run build` type-checks the site and writes it to `dist/`. `npm run preview` serves that build.

## How it's put together

- `src/data/site.ts` holds the content: games, services, team, links. Most copy edits happen here.
  To add a teammate, drop a photo (at least 900px wide) in `src/assets/` and copy an entry in `team`. They take the next
  free space in the grid, which is laid out for nine.
- `src/styles/global.css` holds the colours, fonts and shared components. Each game has its own palette,
  switched on with `data-world="biorogue"` and so on.
- `src/scripts/` holds the interactive parts, all plain TypeScript with no libraries:
  - `living-art.ts` and `scenes.ts` animate the key art with WebGL shaders. Positions in `scenes.ts` match
    the current artwork, so new key art needs new positions.
  - `toys.ts` runs the four playable service tiles.
  - `ridge.ts` draws the mountains on the About page.
  - `cut.ts` fills the home page's team photos with colour as they scroll up, and `moose.ts` moves the moose's eye.
- `src/assets/gm-lockup.svg` is a vector trace of the original 796px logo PNG. Swap in the source file if you have it.

Everything interactive falls back to still images when WebGL is missing or the visitor prefers reduced motion.

## Publishing

`.github/workflows/site.yml` type-checks and builds every push. Pushes to `main`, the live branch, are also
published to GitHub Pages.

The last version of the old HTML site is commit `eee1e5f`. To go back to it, run this on `main`, commit and push:

```bash
git rm -r .
git checkout eee1e5f -- .
```

Then set Settings > Pages > Source to "Deploy from a branch" with `main` and `/ (root)`, because the old site has no
build of its own, and check that the custom domain is still filled in there.

The domain is set in Settings > Pages and as `site` in `astro.config.mjs`. Its DNS records are at Cloudflare, set to
"DNS only" so GitHub can renew the HTTPS certificate.
