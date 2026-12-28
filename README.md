# Math Practice (static site)
Original practice questions behind a simple login, hosted on GitHub Pages. No server, no database.
Progress is saved in each student's browser (localStorage).

## How a student gets access
1. Student opens the site, picks a login ID and a password, taps "Create login".
2. The site shows a request string (login ID plus a slow hash of the password; the password never leaves their browser).
3. Student pays by Zelle or Venmo and sends you the request string.
4. You approve it:  `node approve.js "<request string>"`, then commit and push. The site updates in about a minute.
5. Revoke: `node approve.js --remove <loginId>`, commit, push.

## Before going live
Edit `config.js` (price, Zelle, Venmo). The file is public.

## Honest limits
Everything, including the questions and answers, is delivered to the browser, so a determined person can bypass the login.
Passwords cannot be recovered (a forgotten password means a new login). Progress does not move between devices.
