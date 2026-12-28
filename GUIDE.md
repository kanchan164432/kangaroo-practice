# Math Practice Portal: Owner's Guide

This guide explains how the portal works and how to run it day to day: where the GitHub token goes and how to approve students after they pay.

- Public site: http://kangaroo.kanchankumari.com (use HTTPS once GitHub has issued the certificate; see section 8)
- Admin page: http://kangaroo.kanchankumari.com/admin.html
- GitHub repo: https://github.com/kanchan164432/kangaroo-practice
- Project folder on your Mac: `/Users/prashantkumarshahi/Documents/Claude_Projects/kangaroo-practice`

---

## 1. What this project is

A small website with 40 original practice questions in 5 levels (Explorer to Master). Students pay you by Zelle or Venmo, you approve their login, and then they can practise on the site.

It is a **static site**: there is no server and no database. GitHub Pages simply hands the files to the visitor's browser.

| Thing | Where it lives |
|---|---|
| The pages and code | GitHub repo `kangaroo-practice` |
| The list of approved students | `codes.js` in the repo (login ID plus a scrambled password hash, never the password) |
| A student's answers and progress | That student's own browser (localStorage) |
| Your payment details and price | `config.js` in the repo |
| Your GitHub token | Only your own browser, on the admin page |

The questions are original, written for this project. They are not the Kangaroo contest papers.

---

## 2. What a student sees

1. They open the site. The first page shows the price, your Zelle number and your Venmo number.
2. They type a login ID and a password, then tap **Create login**.
3. The site shows a **request code** (their login ID plus a scrambled form of their password). Their password never leaves their browser.
4. They pay and paste the request code into the Zelle or Venmo payment note.
5. You approve them (section 4). From then on they log in with their login ID and password and practise.

Passwords cannot be recovered. A student who forgets theirs makes a new login ID.

---

## 3. One-time setup: the GitHub token (the admin credential)

The admin page saves approvals by editing `codes.js` in your repo through GitHub. A GitHub **token** is what permits that. It is your admin credential: there is no separate admin username or password.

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

## 4. Approving a student after they pay

1. Check that the payment arrived (Zelle or Venmo) and note the **request code** in the payment note. It looks like `loginid:` followed by 64 letters and numbers.
2. Open the admin page and log in with your token.
3. Paste the request code into the box and tap **Approve**.
4. Wait about one minute. The site updates and the student can log in.

Under the box, the page lists all approved students. Tap **Revoke** next to a login ID to remove their access.

### Safe way to use the admin page (recommended until HTTPS is on)

Run the admin page from your own Mac so the token never travels over plain HTTP:

```bash
cd /Users/prashantkumarshahi/Documents/Claude_Projects/kangaroo-practice && python3 -m http.server 8000
```

Then open http://localhost:8000/admin.html. It still saves to the real repo and the real site. Press Control-C in the Terminal to stop it.

### Alternative: approve from the command line (no token needed)

```bash
cd /Users/prashantkumarshahi/Documents/Claude_Projects/kangaroo-practice
node approve.js "<request code>"          # approve
node approve.js --remove <loginId>        # revoke
git add -A && git commit -m "Update students" && git push
```

---

## 5. Changing price or payment details

Edit `config.js` in the project folder:

- `price`: the amount shown to students.
- `zelle` and `venmo`: the numbers or handles shown.
- `note`: the sentence about the payment note.

`config.js` is public. Only put details you are happy for anyone to see.

Then publish the change:

```bash
cd /Users/prashantkumarshahi/Documents/Claude_Projects/kangaroo-practice
git add -A && git commit -m "Update config" && git push
```

The live site updates in about a minute.

---

## 6. Changing the questions

The questions are in `questions.js`: five levels, eight questions each. For each question, list the correct answer first and then four wrong answers. The site shuffles the order for the student. Add an explanation line for each question. After editing, run `node test.js` and publish as in section 5.

---

## 7. How publishing works

Every push to the `main` branch runs a GitHub Actions workflow (`.github/workflows/pages.yml`). It copies the site files into GitHub Pages. You can watch runs at https://github.com/kanchan164432/kangaroo-practice/actions. A green tick means the site is updated.

The files that make up the site: `index.html`, `app.js`, `style.css`, `config.js`, `questions.js`, `codes.js`, `admin.html`, `admin.js`.

---

## 8. Domain and HTTPS

- DNS (in Namecheap): a CNAME record with Host `kangaroo` and Value `kanchan164432.github.io.`
- GitHub Pages is set to the custom domain `kangaroo.kanchankumari.com`.
- **HTTPS:** GitHub issues the certificate automatically after DNS is verified, which can take up to an hour or more. Until then the HTTPS address shows an error or a blank page, and `http://` works. When the certificate is ready, open the repo, then Settings, then Pages, and tick **Enforce HTTPS**.
- Until HTTPS is on, avoid real signups on the public address, because passwords would travel over plain HTTP. Use the local admin page (section 4).

---

## 9. Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| Page looks blank on the domain | HTTPS not ready yet. Try the `http://` address. |
| Admin page says "Token rejected" | Wrong repository selected, Contents not set to Read and write, or the token has expired. Make a new token. |
| Student approved but cannot log in | Wait one minute for the site to update. Check the login ID spelling. They must use the same password they created. |
| "Wrong login ID or password, or your payment has not been approved yet" | Either of the above. Check the admin list for their login ID. |
| Student forgot their password | Passwords cannot be recovered. Revoke the old login ID and ask them to create a new one. |
| Approve says "not a valid request code" | The paste was cut off or has extra text. The code must be exactly `loginid:` plus 64 letters and numbers. |
| Student switched phone or browser | Progress lives in the browser. They can log in again, but their old answers do not move across. |

---

## 10. Limits to know about

- Everything, including the questions and answers, is sent to the visitor's browser. A determined person can get around the login. This is accepted for a trial.
- Approved logins are stored in a public file as scrambled hashes. Weak passwords could be guessed offline, so ask students for 8 or more characters, ideally longer.
- Progress is stored per browser and does not sync across devices.
- There are no email addresses, no password reset and no automatic payment checking. You confirm payments yourself.
- If the trial grows, the next step is a small server with a hosted database. An earlier version of this project did that (private repo `math-practice-platform`), and it can be revived.

---

## 11. Quick reference

| I want to... | Do this |
|---|---|
| Approve a student | Admin page, paste their request code, Approve |
| Remove a student | Admin page, Revoke |
| Change price or Zelle/Venmo | Edit `config.js`, commit, push |
| Add or edit questions | Edit `questions.js`, run `node test.js`, commit, push |
| Check the site is updated | GitHub repo, Actions tab, look for a green tick |
| Run the admin page safely | `python3 -m http.server 8000`, then open `localhost:8000/admin.html` |
