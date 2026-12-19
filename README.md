# RAGFLIX

Static learning site: RAG resources as a "just press play" streaming page. No framework, no build.

- `data.js`: all content. Edit only this to add or change resources.
- `app.js`: routes (`#/`, `#/map`, `#/watch/<id>`), progress, YouTube resume/auto-complete.
- `style.css`: layout; breakpoints at 1000px and 600px.

Progress and notes live in `localStorage` (per browser, no sync).

Run locally: `python3 -m http.server 8000` (YouTube embeds fail on `file://`).
Deploy: push to `main`; GitHub Pages serves the repo root.

Videos and articles belong to their authors and are embedded or linked, not copied.
