# Jarin Tasneem — personal academic website

A static, dependency-free website. All content lives in one file; a small Node script generates every page.

```
src/content.mjs    ← edit this: bio, papers, abstracts, news, awards, CV
src/figures.mjs    ← SVG schematics (home illustration + one per paper)
src/build.mjs      ← page templates; writes the site into site/
src/static/        ← style.css, site.js, favicon.svg (copied to site/assets/)
site/              ← generated output — this is what gets deployed
```

## Update and preview

Requires Node 18 or newer.

```
npm run build      # regenerate site/
npm run serve      # preview at http://localhost:8080
```

You can also open `site/index.html` directly in a browser.

### Common edits (all in `src/content.mjs`)

- **New paper**: add an object to `papers` (slug, title, authors, status, venue, thrust, abstract, …). Its page,
  its publications entry, its CV line and its links on the home and research pages are all generated.
  A figure is optional: add a function to `figures` in `src/figures.mjs` under the same slug.
- **Status change** (e.g. accepted): set `status: 'published'`, update `venue`, add a `links` entry and `bib`.
- **Portrait**: put `portrait.jpg` in `src/static/` and set `site.photo = 'portrait.jpg'`.
- **Domain**: set `site.siteUrl` (e.g. `https://jarintasneem.github.io`) to get canonical URLs and `sitemap.xml`.

## Deploy

**GitHub Pages**: push this folder to a repository, then in *Settings → Pages* choose *GitHub Actions*.
The included workflow (`.github/workflows/deploy.yml`) builds and publishes `site/` on every push to `main`.
For the root address `https://<username>.github.io`, name the repository `<username>.github.io`.

**Netlify / Cloudflare Pages / Vercel**: build command `npm run build`, output directory `site`.

The 404 page uses root-relative links, so it works when the site is served from a domain root.
