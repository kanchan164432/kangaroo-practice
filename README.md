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

## Honest limits
Everything, including the questions and answers, is delivered to the browser, so a determined person can bypass the login.
A static site cannot detect one code used by several people. Progress does not move between devices.
