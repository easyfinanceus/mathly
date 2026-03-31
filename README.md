# Math Kids

Static demo-ready educational website for grades 1–5 with games, tests, and printable worksheets.

## Project structure

`src/`  
Source assets, shared content catalog, and route manifest.

`scripts/build.sh`  
No-dependency build script that generates the static site into `dist/`.

`dist/`  
Deployable output for Cloudflare Pages.

## Local build

Run:

```bash
bash scripts/build.sh
```

## Local preview in browser

Do not open `dist/index.html` by double-clicking it.  
This project should be opened through a local server, otherwise styles and scripts may not load correctly.

Run:

```bash
bash scripts/build.sh
bash scripts/serve.sh
```

Then open:

```text
http://localhost:4173
```

Optional custom base URL for canonical tags and sitemap:

```bash
BASE_URL=https://your-project.pages.dev bash scripts/build.sh
```

## Cloudflare Pages deploy

1. Push this project to GitHub.
2. In Cloudflare Pages, create a new project and connect the repository.
3. Use these settings:

```text
Framework preset: None
Build command: bash scripts/build.sh
Build output directory: dist
Root directory: /
```

4. Add your final `pages.dev` or custom domain as `BASE_URL` in Pages environment variables.
5. Redeploy so canonical URLs and `sitemap.xml` use the correct production domain.

## What is implemented

1. Home page with class selection, featured topics, safe ad slots, and random training shortcut.
2. Separate pages for class, topic, format, and final activity routes.
3. Demo content for 10 topics across grades 1–5.
4. Interactive game flow, quiz flow, printable worksheet flow, and answer pages.
5. Local progress dashboard with stars, completed routes, and recent sessions.
6. Cookie notice, privacy policy, sitemap, robots, breadcrumbs, and baseline schema markup.

## Assumptions used

1. Launch language is Russian, because the spec is written in Russian and no final language choice was provided.
2. The MVP prioritizes broad demo coverage over maximum content depth, so each grade starts with two representative topics.
3. Game interactions use quick multiple-choice mechanics instead of drag-and-drop to keep the static MVP robust and lightweight.
4. Worksheet printing is HTML/CSS-based A4 output rather than PDF export in the first version.
5. Consent handling is starter-level for the MVP and will need expansion before adding real ad or analytics vendors.
