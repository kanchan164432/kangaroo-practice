# Math Practice (static site)
Kangaroo-style contest practice for grades 1-12 behind a single login code, hosted on GitHub Pages. No server, no database.
Papers: 12 (Felix) or 17 per level, 24 questions each, plus 4 practice sets per paper. Progress is saved in each student's browser (localStorage).

## How a student gets access
1. The first page shows free sample questions and the payment steps.
2. Student pays by Zelle or Venmo and texts you their first name (and optionally an email).
3. You create a code: admin page, or `node approve.js --new "label"` (printed once; only its hash is stored in `codes.js`). Commit and push; the site updates in about a minute.
4. You send the code by text or email. The student types it to log in.
5. Disable: admin page, or `node approve.js --remove "label"`, commit, push.

## Build and test
`node gen-papers.js && node test.js` (templates in `tpl/`).

## Before going live
Edit `config.js` (price, Zelle, Venmo, text number). The file is public.

## The wider site (Kangaroo Corner)
The home page is a hub of six cards: Fun Zone (`kids.html`, 7 age bands, 160+ games), Tools & Calculators, Study & Learning, Coding Corner, Create, and the private Maths Challenge Club (owner code only).
Other pages: Daily Puzzles (`daily-puzzle.html`), Sky tonight, Typing, Worksheets, For Parents & Teachers, My Progress, Seasonal hubs (`seasons/`), Today archive (`today/`).
Search pages are generated, never hand-edited: `gen-calc-pages.js` (calc/), `gen-game-pages.js` (games/), `gen-sheet-pages.js` (sheets/), `gen-season-pages.js` (seasons/), `gen-today-pages.js` (today/, built in the deploy job).
Every new file or folder must be added to the `cp` line in `.github/workflows/pages.yml` and (for pages) to `sitemap.xml`.
The deploy job runs daily: `fetch-daily.js` saves history, NASA picture, art and a quiz question to `daily.json` and `archive/`, then commits them back to `main` (run `git pull` before pushing).
Study quiz pools are built by `study_gen.js`. The Maths Challenge Club questions stay private to the owner code.

## Honest limits
Everything, including the questions and answers, is delivered to the browser, so a determined person can bypass the login.
A static site cannot detect one code used by several people. Progress does not move between devices.

## Game pages, hubs, sitemap (search and trust)
`node gen-game-pages.js` is the one command: it writes `games/*.html` (211 Fun Zone + 12 Brain Arcade pages, `games/index.html`), the 16 category hubs (`gen-hub-pages.js`: `games/free-puzzle-games.html`, `two-player-games.html`, age hubs and so on), `how-we-make-games.html` and `offline.html`, then runs `gen-sitemap.js`. Never edit those files by hand.
- Hubs: each is defined in the `HUBS` list in `gen-hub-pages.js` (title, description, 120-200 word intro, 3 FAQs that must be unique on the whole site, related hubs, and a `pick` rule over the same game data the game pages use). Add a game to a hub by changing its `pick` rule; the build fails if a hub is tiny, a title or description is too long, or an intro is outside 120-200 words. Game pages and `games/index.html` link back to the hubs they belong to.
- Every game page has VideoGame (free offer, age range, language), BreadcrumbList and FAQPage JSON-LD. No ratings or reviews are added because none exist.
- `sitemap.xml` is rebuilt from the real files (root pages, `games/`, `calc/`, `sheets/`, `seasons/`; not `admin.html` or `offline.html`). `<lastmod>` comes from `sitemap-lastmod.json`, which keeps a content hash per page, so a date only moves when the page really changed. Commit both files. The deploy job appends the `today/` pages.
- `node test.js` checks all of this (JSON-LD parses, canonical, one h1, labelled search box, skip link, heading order, internal links and sitemap URLs exist, FAQ questions unique, colour contrast, service worker rules). Run `node gen-game-pages.js` first.
- New root files must be added to the `cp` line in `.github/workflows/pages.yml` (`how-we-make-games.html` and `offline.html` already are).

## Service worker versions (`sw.js`)
Pages (`.html`, `daily.json`) and scripts/styles are network first, so a normal release needs no change to `sw.js`. Images, icons and the manifest are served from the saved copy and refreshed in the background. Cross-origin requests (relay, leaderboard, counters), POSTs and range requests are never touched. Offline page loads fall back to `offline.html`.
Bump `VERSION` in `sw.js` (for example `2027-01-15.1`) only when you change the list of pre-saved files (`SHELL_FILES`), the caching rules, or want every visitor's saved copies cleared. The new worker installs, deletes caches from older versions, and takes over at once.
