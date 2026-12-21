# UX decisions

Why the site works the way it does. Findings came from simulated user tests: 5 newcomers (beginner, mobile, impatient PM, planner, keyboard-only at 150% zoom) and 3 data practitioners (data engineer, data scientist, data analyst). Each finding was checked against the live page before acting on it.

## Round 1: persona findings, fixed

| Finding | Change | Why |
|---|---|---|
| Home never says what RAG is | One-line intro until the first item is done | Newcomers left before pressing play |
| Teasers only in `title` tooltips | Visible 2-line `.hook` on cards and map | Tooltips are invisible on touch and to most users |
| No total time, no required/optional | Chapter tag, goal and time; map total | People decide to start by cost |
| Progress had no denominator | `已完成 X / N 關` | "12 done" means nothing without N |
| English videos unlabeled | `中文` / `英文 · 可開 CC 字幕` badge | Language is a reason to skip |
| Translucent header, 40px nav | Opaque header, 44px targets, underline on current tab | Readability; touch targets; not color-only |
| Pass moved focus to `body`; no next step | Focus the result; `下一個：<title>` link | Keyboard users lost their place |
| Disabled 交卷 unexplained | `還有 N 題沒答` counter | A disabled button without a reason reads as broken |
| Data people had no on-ramp | `BRIDGE` table + `FAST_TRACK`; `#/map/bridge` | Map new terms to ETL, TF-IDF, B-tree, recsys ranking |
| Wrong article answer, no way back | Text-fragment link to the quoted passage | Points to the source without leaking the answer |

Rejected after checking: "done item shows quiz again" (test artifact: state was set after load), "quiz does not scroll into view" (measured: it does).

## Round 2: production and practice

| Request | Decision | Why |
|---|---|---|
| Production ops (incremental updates, model change, cost) | New `上線與維運` chapter, 3 resources, cards q10-q11 | The most-asked gap from the data personas; maps to work they already know (incremental load, backfill, storage cost) |
| Eval metrics with numbers | Card q12 with a worked recall@k / MRR example | A definition is easy to recite and hard to apply; numbers were computed by script, not by hand |
| Scenario questions instead of recall questions | New items only: questions framed as scenarios, answer still quoted in `src` | The quiz checks you read the source; every answer must stay verifiable. Old questions keep working, so they were not rewritten |
| Skip what you already know | Hint under the button: you can take the quiz without watching | Skipping already worked (pass the quiz), but the button said "watched, take quiz", so nobody found it |
| Re-practice weak flashcards | After flipping: `講得出來` (done) or `還不熟` (adds to a `再練一次` home row, confirms, offers next; on a done card it un-marks it) | Self-grading is what makes recall practice work; a row on home brings weak cards back without a scheduler |

Also fixed while testing: link-type covers said "press 標記完成" even when the button said "看完了，做測驗"; reading caveats (dated code, which part to read) now show on the cover via `note`.

Found in the round-2 recheck and review, fixed: 還不熟 jumped away with no feedback; 還不熟 on a done card claimed the card was queued but it was not; focus fell to `body` after flipping (now moves to `講得出來`).

Kept: the home intro stays while nothing is done, even if cards were marked 還不熟. Progress starts at the first completion.

Not done: spaced-repetition scheduling. With 12 cards, a "practice again" row covers the need; revisit if the deck grows.

## Rules that follow from these

- Every quiz answer quotes its source (`src`), verified verbatim against the page before shipping.
- Pages that refuse framing (`X-Frame-Options`, `frame-ancestors`) are `type: 'link'`.
- Use the reading time the source states; add a `note` when only part is worth reading.
