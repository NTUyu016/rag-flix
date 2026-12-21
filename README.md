# RAGFLIX

Static learning site: RAG resources as a "just press play" streaming page. No framework, no build.

- `data.js`: all content, plus `HOOKS` (one-line teaser per main item), `BRIDGE` and `FAST_TRACK` (map-page primer for data/ML people). Sections carry `tag` and `goal` for the map. Items may carry a `note` (reading caveat shown on link covers).
- `quiz.js`: 3 questions per main video/article/link item; 2 of 3 right marks it done. Each `src` quotes the source; `at` is the jump-back time. Article misses link to `src` via a `#:~:text=` fragment.
- `app.js`: routes (`#/`, `#/map`, `#/watch/<id>`), progress, YouTube resume, quiz at chapter end, flashcard self-grade (`還不熟` feeds the `再練一次` home row).
- `style.css`: layout; breakpoints at 1000px and 600px.

Progress, notes and weak cards live in `localStorage` (per browser, no sync).

Why things are the way they are: [DECISIONS.md](DECISIONS.md).

Run locally: `python3 -m http.server 8000` (YouTube embeds fail on `file://`).
Deploy: push to `main`; GitHub Pages serves the repo root.

Videos and articles belong to their authors and are embedded or linked, not copied.
