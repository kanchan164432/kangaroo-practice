// Admin page: approves or revokes students by committing codes.js to this repo through the GitHub API.
// The credential is a fine-grained GitHub token limited to this one repository (Contents: read and write).
// It is kept only in this browser's localStorage and is sent only to api.github.com.
const REPO = 'kanchan164432/kangaroo-practice', FILE = 'codes.js', TK = 'mp.admin.token';
const app = document.getElementById('app'), nav = document.getElementById('nav');
const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else e.setAttribute(k, v); } for (const k of kids.flat()) if (k != null && k !== '') e.append(k.nodeType ? k : document.createTextNode(k)); return e; };
const show = (...n) => app.replaceChildren(...n);
const b64 = s => btoa(unescape(encodeURIComponent(s))), unb64 = s => decodeURIComponent(escape(atob(s.replace(/\n/g, ''))));
async function gh(method, path, token, body) {
  const r = await fetch('https://api.github.com' + path, { method, headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.message || ('GitHub error ' + r.status)); return d;
}
const parse = text => JSON.parse(text.replace(/^window\.USERS = /, '').replace(/;\s*$/, ''));
const serialize = u => 'window.USERS = ' + JSON.stringify(u, null, 1) + ';\n';
async function readUsers(token) { const f = await gh('GET', `/repos/${REPO}/contents/${FILE}`, token); return { users: parse(unb64(f.content)), sha: f.sha }; }
async function writeUsers(token, users, sha, message) { await gh('PUT', `/repos/${REPO}/contents/${FILE}`, token, { message, content: b64(serialize(users)), sha }); }

function loginView(msg) {
  const t = h('input', { type: 'password', placeholder: 'GitHub token (github_pat_…)', autocomplete: 'off' }), err = h('p', { class: 'err' }, msg || '');
  show(h('div', { class: 'card' }, h('h2', {}, 'Admin login'),
    h('p', { class: 'muted' }, 'Paste your GitHub fine-grained token for this repository (Contents: read and write). It is stored only in this browser.'),
    h('form', { onsubmit: async ev => { ev.preventDefault(); err.textContent = '';
      try { await readUsers(t.value.trim()); localStorage.setItem(TK, t.value.trim()); route(); } catch (e) { err.textContent = 'Token rejected: ' + e.message; } } }, t, err, h('button', { class: 'p' }, 'Log in'))));
}

async function panel(token, note) {
  const { users, sha } = await readUsers(token), ids = Object.keys(users).sort();
  const req = h('textarea', { rows: '3', placeholder: "Paste the student's request code here (loginId:64 characters)", style: 'width:100%;font-family:monospace' }), msg = h('p', { class: note ? 'ok' : 'err' }, note || '');
  async function act(fn, message) { msg.className = 'err'; msg.textContent = 'Saving…'; try { const f = await readUsers(token); fn(f.users); await writeUsers(token, f.users, f.sha, message); panel(token, message + '. The live site updates in about a minute.'); } catch (e) { msg.textContent = e.message; } }
  show(h('div', { class: 'card' }, h('h2', {}, 'Approve a student'),
      h('p', { class: 'muted' }, 'After you see their payment, paste the request code from the payment note.'), req,
      h('button', { class: 'p', onclick: () => { const m = /^([a-z0-9._-]{3,30}):([0-9a-f]{64})$/.exec(req.value.trim()); if (!m) { msg.className = 'err'; msg.textContent = 'That is not a valid request code.'; return; } act(u => { u[m[1]] = m[2]; }, `Approved ${m[1]}`); } }, 'Approve'), msg),
    h('div', { class: 'card' }, h('h3', {}, `Approved students (${ids.length})`),
      ids.length ? h('table', {}, h('tbody', {}, ...ids.map(i => h('tr', {}, h('td', {}, i), h('td', {}, h('button', { class: 's', onclick: () => { if (confirm(`Revoke access for ${i}?`)) act(u => { delete u[i]; }, `Revoked ${i}`); } }, 'Revoke')))))) : h('p', { class: 'muted' }, 'None yet.')));
}

async function route() {
  const token = localStorage.getItem(TK); nav.replaceChildren();
  if (!token) return loginView();
  nav.append(h('button', { onclick: () => { localStorage.removeItem(TK); route(); } }, 'Log out'));
  try { await panel(token); } catch (e) { localStorage.removeItem(TK); nav.replaceChildren(); loginView('Session expired or token rejected: ' + e.message); }
}
route();
