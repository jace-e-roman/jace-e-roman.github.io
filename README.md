# qevora.news

A blog and newsletter in the qevora.dev style. Static pages, no tracking, everything self-hosted.

- **Add a story:** put a Markdown file in `posts/` with the same top block as the others, then run `npm run build`. The file name becomes the address.
- **Look at it:** `npm run dev`, then open http://localhost:4180
- **Order:** stories sort by date. `lead: true` puts one at the top, and `order: 1` breaks ties on the same day.
- **Figures:** `{{name}}` on its own line pulls a figure from `scripts/figures.mjs`.
- **Move the site:** change `SITE` in `scripts/build.mjs`.
- **Check:** `node scripts/check.mjs` compares the seed demo with real Python. `node scripts/shots.mjs` checks every page for overflow, errors and broken links.

`src/theme.css`, `site.js`, `kit.js` and `sprites.js` are copied from qevora-website.

## Publishing

GitHub Pages serves the site at https://jace-e-roman.github.io/. Push changes to `main` to build and deploy automatically. The workflow publishes only `public/`.
