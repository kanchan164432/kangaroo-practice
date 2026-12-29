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

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => { const b = crypto.getRandomValues(new Uint8Array(12)); let c = ''; for (const x of b) c += ALPHA[x % 32]; return c; };
async function hashCode(c) { const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(c), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 100000, salt: new TextEncoder().encode('kp-code') }, key, 256); return [...new Uint8Array(bits)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const fmt = c => c.match(/.{4}/g).join('-');

async function panel(token, note, shownCode) {
  const { users } = await readUsers(token), hashes = Object.keys(users).sort((a, b) => users[a].localeCompare(users[b]));
  const label = h('input', { placeholder: 'Who is it for? (first name or note, no email)' }), msg = h('p', { class: note ? 'ok' : 'err' }, note || '');
  async function act(fn, message, code) { msg.className = 'err'; msg.textContent = 'Saving…'; try { const f = await readUsers(token); fn(f.users); await writeUsers(token, f.users, f.sha, message); panel(token, message + '. The live site accepts it in about a minute.', code); } catch (e) { msg.textContent = e.message; } }
  show(h('div', { class: 'card' }, h('h2', {}, 'Create a login code'),
      h('p', { class: 'muted' }, 'After you see the payment, create a code and text or email it to the student. One code is for one student.'), label,
      h('button', { class: 'p', onclick: async () => { const l = label.value.trim(); if (!l) { msg.className = 'err'; msg.textContent = 'Type a label first, so you can find this code later.'; return; } const c = newCode(), hs = await hashCode(c); act(u => { u[hs] = l; }, `Created code for ${l}`, { c: fmt(c), l }); } }, 'Create code'), msg,
      shownCode ? h('div', { class: 'card', style: 'background:#fff8e1' }, h('p', {}, `Code for ${shownCode.l}. Copy it now; it cannot be shown again:`), h('p', { style: 'font:700 1.6rem monospace;letter-spacing:.1em' }, shownCode.c),
        h('button', { class: 's', onclick: () => navigator.clipboard.writeText(shownCode.c) }, 'Copy')) : ''),
    h('div', { class: 'card' }, h('h3', {}, `Active codes (${hashes.length})`),
      hashes.length ? h('table', {}, h('tbody', {}, ...hashes.map(x => h('tr', {}, h('td', {}, users[x]), h('td', { class: 'muted' }, x.slice(0, 6)), h('td', {}, h('button', { class: 's', onclick: () => { if (confirm(`Disable the code for ${users[x]}?`)) act(u => { delete u[x]; }, `Revoked ${users[x]}`); } }, 'Disable')))))) : h('p', { class: 'muted' }, 'None yet.')));
}

async function route() {
  const token = localStorage.getItem(TK); nav.replaceChildren();
  if (!token) return loginView();
  nav.append(h('button', { onclick: () => { localStorage.removeItem(TK); route(); } }, 'Log out'));
  try { await panel(token); } catch (e) { localStorage.removeItem(TK); nav.replaceChildren(); loginView('Session expired or token rejected: ' + e.message); }
}
route();
