const app = document.getElementById('app'), nav = document.getElementById('nav');
const KEY = 'mp.session', progKey = e => 'mp.progress.' + e;
const GRADES = null;
function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else e.setAttribute(k, v); }
  for (const k of kids.flat()) if (k != null && k !== '') e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
}
const ID_RE = /^[a-z0-9._-]{3,30}$/;
const normId = x => x.trim().toLowerCase();
// Slow salted hash (PBKDF2) so the public list in codes.js is hard to brute-force. The password never leaves this browser.
async function derive(id, pw) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 100000, salt: new TextEncoder().encode('kp:' + id) }, key, 256);
  return [...new Uint8Array(bits)].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function checkLogin(id, pw) { return window.USERS[id] === await derive(id, pw); }

// Deterministic shuffle so the correct answer is not always first.
function seeded(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
const VAR = window.VARIANTS || [];
const BANK = window.QUESTIONS.flatMap(q => [q, ...VAR.filter(v => v.parent === q.id)]).map(q => { const o = [q.correct, ...q.wrong], r = seeded(q.id); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { ...q, options: o, answer: o.indexOf(q.correct) }; });

const session = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const load = e => { try { return JSON.parse(localStorage.getItem(progKey(e))) || {}; } catch { return {}; } };
const save = (e, p) => localStorage.setItem(progKey(e), JSON.stringify(p));
function show(...n) { app.replaceChildren(...n); }
function setNav(s) { nav.replaceChildren(); if (s) nav.append(h('button', { onclick: () => { localStorage.removeItem(KEY); route(); } }, 'Log out')); }

function lockedView() {
  const c = window.CONFIG, msg = h('p', { class: 'err' }), out = h('div');
  const id = h('input', { placeholder: 'Login ID (letters, numbers . _ -)', autocomplete: 'username' }), pw = h('input', { type: 'password', placeholder: 'Password (8+ characters)', autocomplete: 'current-password' });
  async function login(ev) {
    ev.preventDefault(); msg.textContent = ''; const i = normId(id.value);
    if (!ID_RE.test(i) || !(await checkLogin(i, pw.value))) { msg.textContent = 'Wrong login ID or password, or your payment has not been approved yet.'; return; }
    localStorage.setItem(KEY, JSON.stringify({ id: i, hash: await derive(i, pw.value) })); route();
  }
  async function request() {
    msg.textContent = ''; out.replaceChildren(); const i = normId(id.value);
    if (!ID_RE.test(i)) { msg.textContent = 'Login ID: 3 to 30 characters, letters, numbers, dot, dash or underscore.'; return; }
    if (pw.value.length < 8) { msg.textContent = 'Password must be at least 8 characters.'; return; }
    if (window.USERS[i]) { msg.textContent = 'That login ID is taken. Choose another.'; return; }
    const req = `${i}:${await derive(i, pw.value)}`, box = h('textarea', { readonly: '', rows: '3', style: 'width:100%;font-family:monospace' }, req);
    out.append(h('div', { class: 'card' }, h('h3', {}, 'Your request code'), h('p', {}, `Pay ${c.price} to ${c.zelle} (Zelle or Venmo) and put this code in the payment note:`), box,
      h('button', { class: 's', type: 'button', onclick: () => { navigator.clipboard.writeText(req); box.select(); } }, 'Copy code'),
      h('p', { class: 'muted' }, 'Remember your password. It cannot be recovered. Once your payment is approved, log in above with your login ID and password.')));
  }
  show(h('div', { class: 'card' }, h('h2', {}, 'Math Practice: pay to unlock'),
      h('p', {}, h('b', {}, c.price), ' one-time access to all practice questions.'),
      h('p', {}, 'Zelle: ', h('b', {}, c.zelle)), h('p', {}, 'Venmo: ', h('b', {}, c.venmo)),
      h('ol', {}, h('li', {}, 'Choose a login ID and password below and tap "Create login" to get your request code.'),
        h('li', {}, 'Pay by Zelle or Venmo and paste the request code in the payment note.'),
        h('li', {}, 'After your payment is approved, log in below.'))),
    h('div', { class: 'card' }, h('h3', {}, 'Log in or create login'),
      h('form', { onsubmit: login }, id, pw, msg, h('div', { class: 'row' }, h('button', { class: 'p' }, 'Log in'), h('button', { class: 's', type: 'button', onclick: request }, 'Create login')))), out);
}

const PQ = (window.PAPERS || []).map(q => { const o = [q.correct, ...q.wrong], r = seeded(q.id); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { ...q, options: o, answer: o.indexOf(q.correct) }; });
const paperQs = (lv, k) => PQ.filter(q => q.level === lv && q.paper === k);
const NPAPERS = 12;

function papersView(s, lv) {
  const p = load(s.id), L = window.LEVELS.find(l => l.id === lv);
  show(h('div', { class: 'row' }, h('a', { href: '#' }, '← Levels')), h('h2', {}, `${L.name} · Grades ${L.grades.replace('Grades ', '')} · Papers`),
    h('p', { class: 'muted' }, 'Each paper has 24 original questions in the style of a maths contest: easy at the start, harder at the end.'),
    ...Array.from({ length: NPAPERS }, (_, i) => i + 1).map(k => { const qs = paperQs(lv, k), done = qs.filter(q => q.id in p), ok = done.filter(q => p[q.id] === q.answer);
      return h('div', { class: 'card' }, h('div', { class: 'row' }, h('b', {}, `Paper ${k}`), h('a', { href: `#paper/${lv}/${k}` }, done.length ? (done.length === qs.length ? 'Review' : 'Continue') : 'Start')),
        h('p', { class: 'muted' }, `${done.length}/${qs.length} answered, ${ok.length} correct`), h('div', { class: 'bar' }, h('div', { style: `width:${100 * done.length / qs.length}%` }))); }));
}

function dashView(s) {
  const p = load(s.id);
  show(h('p', { class: 'muted' }, `Signed in as ${s.id}. Progress is saved in this browser.`), h('h2', {}, 'Choose a level'),
    ...window.LEVELS.map(l => { const qs = BANK.filter(q => q.level === l.id), done = qs.filter(q => q.id in p), ok = done.filter(q => p[q.id] === q.answer);
      return h('div', { class: 'card' }, h('div', { class: 'row' }, h('div', {}, h('b', {}, l.name), ' ', h('span', { class: 'tag' }, l.grades)), h('span', {}, PQ.length ? h('a', { href: `#papers/${l.id}` }, 'Papers') : '', PQ.length ? '  ·  ' : '', h('a', { href: `#level/${l.id}` }, 'Practice' + (done.length ? ' (continue)' : '')))),
        h('p', { class: 'muted' }, `${done.length}/${qs.length} answered, ${ok.length} correct`), h('div', { class: 'bar' }, h('div', { style: `width:${100 * done.length / qs.length}%` }))); }));
}

// Contest-style points: papers use Q1-8 = 3, Q9-16 = 4, Q17-24 = 5. Practice questions L?-01..08: 1-3 = 3, 4-6 = 4, 7-8 = 5.
const pointsOf = q => q.paper ? (q.n <= 8 ? 3 : q.n <= 16 ? 4 : 5) : (n => n <= 3 ? 3 : n <= 6 ? 4 : 5)(Number((q.parent || q.id).slice(-2)));

function levelView(s, id, paper) {
  const all = paper ? paperQs(id, paper) : BANK.filter(q => q.level === id), p = load(s.id);
  let mode = paper ? 'all' : (localStorage.getItem('mp.mode') || 'all');
  let qs = all;
  const setMode = m => { mode = m; if (!paper) localStorage.setItem('mp.mode', m); qs = m === 'orig' ? all.filter(x => !x.parent) : all; i = Math.max(0, qs.findIndex(x => !(x.id in p))); paint(); };
  qs = mode === 'orig' ? all.filter(x => !x.parent) : all;
  let i = Math.max(0, qs.findIndex(q => !(q.id in p)));
  function paint() {
    const q = qs[i], done = qs.filter(x => x.id in p).length, score = qs.filter(x => p[x.id] === x.answer).length, answered = q.id in p;
    const opts = q.options.map((o, k) => {
      const b = h('button', { class: 'opt', onclick: () => { p[q.id] = k; save(s.id, p); paint(); } }, `${'ABCDE'[k]}. ${o}`);
      if (answered) { b.disabled = true; if (k === q.answer) b.classList.add('right'); else if (k === p[q.id]) b.classList.add('wrong'); }
      return b; });
    show(h('div', { class: 'row' }, h('a', { href: paper ? `#papers/${id}` : '#' }, paper ? `← Papers` : '← Levels'), h('span', { class: 'muted' }, `${done}/${qs.length} answered, ${score} correct`)),
      paper ? '' : h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Show:'), h('button', { class: mode === 'all' ? 'p' : 's', onclick: () => setMode('all') }, 'All questions'), h('button', { class: mode === 'orig' ? 'p' : 's', onclick: () => setMode('orig') }, 'Originals only')),
      h('div', { class: 'card' }, h('p', { class: 'muted' }, `${paper ? `Paper ${paper} · ` : ''}Question ${i + 1} of ${qs.length} `, paper ? '' : q.parent ? h('span', { class: 'tag var' }, `Variant ${q.variant} of 10 · numbers changed from original ${q.parent}`) : h('span', { class: 'tag orig' }, `Original question ${q.id}`), ' ', h('span', { class: 'tag pts' }, `${pointsOf(q)} points`)), h('h3', {}, q.q), ...opts,
        answered ? h('p', { class: p[q.id] === q.answer ? 'ok' : 'err' }, (p[q.id] === q.answer ? 'Correct. ' : 'Not quite. ') + q.explain) : ''),
      h('div', { class: 'row' }, h('button', { class: 's', disabled: i === 0 ? '' : null, onclick: () => { i--; paint(); } }, 'Previous'),
        h('button', { class: 's', onclick: () => { if (confirm('Reset your answers for this level?')) { qs.forEach(x => delete p[x.id]); save(s.id, p); i = 0; paint(); } } }, 'Reset level'),
        h('button', { class: 'p', disabled: i === qs.length - 1 ? '' : null, onclick: () => { i++; paint(); } }, 'Next')));
  }
  paint();
}

async function route() {
  let s = session();
  if (s && window.USERS[s.id] !== s.hash) { localStorage.removeItem(KEY); s = null; } // revoked or removed
  setNav(s);
  if (!s) return lockedView();
  const [page, arg] = location.hash.slice(1).split('/');
  if (page === 'papers' && PQ.some(q => q.level === Number(arg))) return papersView(s, Number(arg));
  if (page === 'paper') { const [, lv, k] = location.hash.slice(1).split('/'); if (paperQs(Number(lv), Number(k)).length) return levelView(s, Number(lv), Number(k)); }
  if (page === 'level' && BANK.some(q => q.level === Number(arg))) return levelView(s, Number(arg));
  dashView(s);
}
window.addEventListener('hashchange', route);
route();
