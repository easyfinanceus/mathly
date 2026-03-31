# Implementation Plan

## Product translation from the spec

1. Build a fast static multi-page website with unique URLs for class, topic, format, and material pages.
2. Use a shared content catalog so new grades and topics can be added without changing the overall architecture.
3. Cover the core flow end to end:
   `class -> topic -> format -> activity`.
4. Ship all three content modes for the MVP:
   game, test, and printable worksheet.
5. Store progress and achievements locally with `localStorage` and no registration.
6. Prepare the project for Cloudflare Pages deployment with a no-dependency build step.
7. Include baseline SEO support:
   unique page metadata, breadcrumbs, `robots.txt`, `sitemap.xml`, and Schema.org `WebPage` metadata.
8. Reserve safe zones for future advertising and include a starter privacy policy and cookie notice.

## Technical approach

1. Keep source files in `src/`.
2. Use `scripts/build.sh` to generate deployable static HTML into `dist/`.
3. Store the learning content in a reusable JavaScript catalog and a small TSV route manifest.
4. Use one shared application script to render page-specific UI based on `data-*` attributes in each generated HTML file.
5. Use dedicated print styles so worksheet pages print cleanly on A4.

## MVP coverage in this scaffold

1. Home page and separate class directory page.
2. Five class pages.
3. Ten demo topics across grades 1–5.
4. For every topic:
   one game hub, one playable game, one test hub, one test page, one worksheet hub, one printable worksheet page, one answer page.
5. Shared progress page, games catalog, worksheets catalog, privacy policy page, and 404 page.

## Growth path after launch

1. Add more topics by extending `src/content/topics.tsv` and `src/assets/js/catalog.js`.
2. Move to locale-prefixed routes when the second language is introduced.
3. Replace placeholder ad zones with consent-aware ad components.
4. Add richer generators, PDFs, seasonal collections, and teacher bundles without changing the route model.
