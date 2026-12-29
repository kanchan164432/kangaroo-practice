# Math Practice Portal: Owner's Guide

This guide explains how the portal works and how to run it day to day: where the GitHub token goes and how to create login codes after students pay.

- Public site: https://kangaroo.kanchankumari.com (use HTTPS once GitHub has issued the certificate; see section 9)
- Admin page: https://kangaroo.kanchankumari.com/admin.html
- GitHub repo: https://github.com/kanchan164432/kangaroo-practice
- Project folder on your Mac: `/Users/prashantkumarshahi/Documents/Claude_Projects/kangaroo-practice`

---

## 1. What this project is

A small website of Kangaroo-style contest practice for school grades 1 to 12. Visitors try a few questions free. To get everything, a student pays you by Zelle or Venmo and you send them one login code.

It is a **static site**: there is no server and no database. GitHub Pages simply hands the files to the visitor's browser.

| Thing | Where it lives |
|---|---|
| The pages and code | GitHub repo `kangaroo-practice` |
| The list of valid login codes | `codes.js` in the repo (only a scrambled hash of each code plus your label, never the code itself) |
| A student's answers, saved questions and rough work | That student's own browser (localStorage) |
| Your payment details and price | `config.js` in the repo |
| Your GitHub token | Only your own browser, on the admin page |

### What is in the app

| Content | Amount |
|---|---|
| Levels | 6: Felix (grades 1-2), Explorer (3-4), Challenger (5-6), Pathfinder (7-8), Strategist (9-10), Master (11-12) |
| Papers | 12 for Felix, 17 for each other level, 24 questions each (2,328 questions) |
| Practice sets | 4 for every paper: same 24 question types with new numbers (9,312 questions) |
| Original practice | 8 original questions per level, each with 10 variants (tagged Original or Variant) |
| Points | Paper questions 1-8 are 3 points, 9-16 are 4 points, 17-24 are 5 points |

The questions are original and were written and checked by program for this project. They are not copies of the Kangaroo contest papers. A few question types repeat some wording across papers because their number space is small.

Students can also save questions for later, jump between questions from a number strip, and use a rough-work pad (notes, drawing, grid) for each question.

---

## 2. What a visitor and a student see

1. The first page shows sample questions for each level (one 3-point, one 4-point and two 5-point) and no login form up front.
2. Under the samples is **Want the full set? Get a login code**: the price, your Zelle and Venmo number, and the steps. The visitor pays, then texts you their first name (and an email address if they want the code by email).
3. You create a login code (section 4) and send it by text or email.
4. The student types the code into **Already have a code?** and taps **Log in**. That is all they need.

Disclaimer on the page: one code is for one student only. If a code is shared and used by more than one person, it may be disabled.

---

## 3. One-time setup: the GitHub token (the admin credential)

The admin page saves codes by editing `codes.js` in your repo through GitHub. A GitHub **token** is what permits that. It is your admin credential: there is no separate admin username or password.

### Create the token

1. Sign in to GitHub as `kanchan164432`.
2. Open https://github.com/settings/personal-access-tokens/new
3. **Token name:** `kangaroo-admin`
4. **Expiration:** 90 days (or longer if you prefer).
5. **Repository access:** choose **Only select repositories**, then select `kangaroo-practice`.
6. **Permissions:** under Repository permissions set **Contents** to **Read and write**. Leave everything else as No access.
7. Tap **Generate token** and copy it straight away. It starts with `github_pat_`. GitHub shows it only once.

### Where to put the token

Paste it into the **token box on the admin login page** and tap **Log in**. Nowhere else.

- Do not paste it into chat, email, or any file in the project.
- It is saved only in that browser. **Log out** on the admin page removes it.
- If you lose it or it leaks, delete it at GitHub (Settings, Developer settings, Personal access tokens) and make a new one.
- When it expires, make a new token and log in again.

---

## 4. Creating a login code after a student pays

1. Check that the payment arrived (Zelle or Venmo) and note who paid.
2. Open the admin page and log in with your token.
3. Under **Create a login code**, type a label (for example the student's first name) and tap create.
4. The code appears **once**, like `ABCD-EFGH-JKLM`. Tap **Copy** and send it to the student by text or email. The site cannot show it again, because only a scrambled hash is stored.
5. Wait about one minute. The site updates and the code works.

Under **Active codes** the page lists every label. Tap **Disable** next to one to stop that code working (the student is logged out next time the page loads).

### Safe way to use the admin page (recommended until HTTPS is on)

Run the admin page from your own Mac so the token never travels over plain HTTP:

```bash
cd /Users/prashantkumarshahi/Documents/Claude_Projects/kangaroo-practice && python3 -m http.server 8000
```

Then open http://localhost:8000/admin.html. It still saves to the real repo and the real site. Press Control-C in the Terminal to stop it.

### Alternative: from the command line (no token needed)

```bash
cd /Users/prashantkumarshahi/Documents/Claude_Projects/kangaroo-practice
node approve.js --new "Student name"      # prints the code once
node approve.js --list                    # show labels
node approve.js --remove "Student name"   # disable (label or hash start)
git add -A && git commit -m "Update codes" && git push
```

### Shared codes

The site cannot tell when two people use one code, because there is no server. If you hear a code is being shared, disable it and issue a new one. Automatic detection and logging out both users would need a small free backend (for example Cloudflare Workers, Firebase or Supabase); it can be added later if you want it.

---

## 5. Changing price or payment details

Edit `config.js` in the project folder:

- `price`: the amount shown to students (currently a `$20` placeholder, set the real price).
- `zelle` and `venmo`: the numbers or handles shown.
- `textNumber`: the number students text after paying.

`config.js` is public. Only put details you are happy for anyone to see.

Then publish the change:

```bash
cd /Users/prashantkumarshahi/Documents/Claude_Projects/kangaroo-practice
git add -A && git commit -m "Update config" && git push
```

The live site updates in about a minute.

---

## 6. Changing the questions

- `questions.js`: the original practice questions (8 per level). List the correct answer first and then four wrong answers; the site shuffles them. Add an explanation line.
- `variants.js`: 10 variants per original, built by `gen-variants.js`.
- `papers.js` and `practice.js`: the papers and the 4 practice sets, built by `gen-papers.js` from the question templates in the `tpl` folder (`level0.js` to `level5.js`). Each template is checked by an independent calculation, and the build stops if an answer does not match or the five options are not all different.

To rebuild after editing templates:

```bash
cd /Users/prashantkumarshahi/Documents/Claude_Projects/kangaroo-practice
node gen-papers.js && node test.js
```

Then publish as in section 5.

---

## 7. How publishing works

Every push to the `main` branch runs a GitHub Actions workflow (`.github/workflows/pages.yml`). It copies the site files into GitHub Pages. You can watch runs at https://github.com/kanchan164432/kangaroo-practice/actions. A green tick means the site is updated.

The files that make up the site: `index.html`, `app.js`, `style.css`, `config.js`, `questions.js`, `variants.js`, `papers.js`, `practice.js`, `codes.js`, `admin.html`, `admin.js`.

---

## 8. Copyright note

The questions are original, but the paper layout follows the Kangaroo levels. You decided to carry on and deal with any copyright question later, if one is raised. Real Kangaroo papers are not on the site. Importing them would be a separate large job (the answer keys are scanned images and the diagrams need cropping), and putting them behind a paid login is the riskier choice.

---

## 9. Domain and HTTPS

- DNS (in Namecheap): a CNAME record with Host `kangaroo` and Value `kanchan164432.github.io.`
- GitHub Pages is set to the custom domain `kangaroo.kanchankumari.com`.
- **HTTPS:** GitHub issues the certificate automatically after DNS is verified, which can take a while. Until then the HTTPS address shows an error, and `http://` works. When the certificate is ready, open the repo, then Settings, then Pages, and tick **Enforce HTTPS**.
- If it stays stuck for many hours: in Settings, Pages, remove the custom domain, save, and add `kangaroo.kanchankumari.com` back. Also check the Namecheap CNAME and that there are no other A, AAAA or CNAME records for `kangaroo`.
- Login codes travel over plain HTTP until HTTPS is on, so use the local admin page (section 4).

---

## 10. Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| Page looks blank on the domain | HTTPS not ready yet. Try the `http://` address. |
| Admin page says "Token rejected" | Wrong repository selected, Contents not set to Read and write, or the token has expired. Make a new token. |
| Student has a code but it does not work | Wait one minute after creating it. Check for typing mistakes (letters I, O and the digits 0, 1 are never used). Check the label is under Active codes. |
| Student lost their code | Codes cannot be shown again. Disable the old one and create a new one. |
| Code is shared by several people | Disable it and issue a new one (section 4). |
| Student switched phone or browser | Progress lives in the browser. They can log in again, but old answers do not move across. |

---

## 11. Limits to know about

- Everything, including the questions and answers, is sent to the visitor's browser. A determined person can get around the login. This is accepted for a trial.
- Codes are stored in a public file as scrambled hashes. They are 12 random characters, so they cannot be guessed offline in practice.
- Progress, saved questions and rough work are stored per browser and do not sync across devices.
- There is no password reset, no automatic payment checking and no detection of shared codes. You confirm payments and send codes yourself.
- If the trial grows, the next step is a small backend (it would also allow detecting shared codes). An earlier server version exists in the private repo `math-practice-platform`.

---

## 12. Quick reference

| I want to... | Do this |
|---|---|
| Give a student access | Admin page, enter a label, create, send them the code |
| Remove access | Admin page, Disable |
| Change price or Zelle/Venmo | Edit `config.js`, commit, push |
| Rebuild papers and practice sets | `node gen-papers.js && node test.js`, commit, push |
| Check the site is updated | GitHub repo, Actions tab, look for a green tick |
| Run the admin page safely | `python3 -m http.server 8000`, then open `localhost:8000/admin.html` |
