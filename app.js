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
const nPapers = lv => lv === 0 ? 12 : 17;

function papersView(s, lv) {
  const p = load(s.id), L = window.LEVELS.find(l => l.id === lv);
  show(h('div', { class: 'row' }, h('a', { href: '#' }, '← Levels')), h('h2', {}, `${L.name} · Grades ${L.grades.replace('Grades ', '')} · Papers`),
    h('p', { class: 'muted' }, 'Each paper has 24 original questions in the style of a maths contest: easy at the start, harder at the end.'),
    ...Array.from({ length: nPapers(lv) }, (_, i) => i + 1).map(k => { const qs = paperQs(lv, k), done = qs.filter(q => q.id in p), ok = done.filter(q => p[q.id] === q.answer);
      return h('div', { class: 'card' }, h('div', { class: 'row' }, h('b', {}, `Paper ${k}`), h('a', { href: `#paper/${lv}/${k}` }, done.length ? (done.length === qs.length ? 'Review' : 'Continue') : 'Start')),
        h('p', { class: 'muted' }, `${done.length}/${qs.length} answered, ${ok.length} correct`), h('div', { class: 'bar' }, h('div', { style: `width:${100 * done.length / qs.length}%` }))); }));
}

function dashView(s) {
  const p = load(s.id), nsaved = Object.keys(loadBm(s.id)).length;
  show(h('div', { class: 'row' }, h('p', { class: 'muted' }, `Signed in as ${s.id}. Progress is saved in this browser.`), h('a', { href: '#saved' }, `★ Saved questions (${nsaved})`)), h('h2', {}, 'Choose a level'),
    ...window.LEVELS.map(l => { const qs = BANK.filter(q => q.level === l.id), pq = PQ.filter(q => q.level === l.id), all = qs.concat(pq), done = all.filter(q => q.id in p), ok = done.filter(q => p[q.id] === q.answer);
      return h('div', { class: 'card' }, h('div', { class: 'row' }, h('div', {}, h('b', {}, l.name), ' ', h('span', { class: 'tag' }, l.grades)), h('span', {}, pq.length ? h('a', { href: `#papers/${l.id}` }, `Papers (${nPapers(l.id)})`) : '', pq.length && qs.length ? '  ·  ' : '', qs.length ? h('a', { href: `#level/${l.id}` }, 'Practice') : '')),
        h('p', { class: 'muted' }, `${done.length}/${all.length} answered, ${ok.length} correct`), h('div', { class: 'bar' }, h('div', { style: `width:${all.length ? 100 * done.length / all.length : 0}%` }))); }));
}

// Contest-style points: papers use Q1-8 = 3, Q9-16 = 4, Q17-24 = 5. Practice questions L?-01..08: 1-3 = 3, 4-6 = 4, 7-8 = 5.
const pointsOf = q => q.paper ? (q.n <= 8 ? 3 : q.n <= 16 ? 4 : 5) : (n => n <= 3 ? 3 : n <= 6 ? 4 : 5)(Number((q.parent || q.id).slice(-2)));
const bmKey = e => 'mp.bm.' + e, wkKey = (e, q) => `mp.work.${e}.${q}`;
const loadBm = e => { try { return JSON.parse(localStorage.getItem(bmKey(e))) || {}; } catch { return {}; } };
const saveBm = (e, b) => localStorage.setItem(bmKey(e), JSON.stringify(b));
const findQ = id => PQ.find(q => q.id === id) || BANK.find(q => q.id === id);

// Rough-work pad: typed notes, a drawing canvas, and a small grid. Saved per question in this browser.
function workPad(uid, qid, tabState) {
  let w; try { w = JSON.parse(localStorage.getItem(wkKey(uid, qid))) || {}; } catch { w = {}; }
  w.g = w.g || Array.from({ length: 10 }, () => Array(6).fill(''));
  const persist = () => { try { localStorage.setItem(wkKey(uid, qid), JSON.stringify(w)); } catch { alert('This browser is out of storage space for rough work.'); } };
  const body = h('div'), tabs = h('div', { class: 'row tabs' });
  function notes() { const t = h('textarea', { rows: 9, placeholder: 'Type your rough work here...' }); t.value = w.t || ''; t.oninput = () => { w.t = t.value; persist(); }; return t; }
  function draw() {
    const cv = h('canvas', { width: 640, height: 360, class: 'cv' }), ctx = cv.getContext('2d'); let color = '#222', size = 3, down = false;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 640, 360); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (w.d) { const im = new Image(); im.onload = () => ctx.drawImage(im, 0, 0); im.src = w.d; }
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 640 / r.width, (e.clientY - r.top) * 360 / r.height]; };
    cv.onpointerdown = e => { down = true; cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); ctx.strokeStyle = color; ctx.lineWidth = size; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + .1, y + .1); ctx.stroke(); };
    cv.onpointermove = e => { if (!down) return; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); };
    const end = () => { if (!down) return; down = false; w.d = cv.toDataURL('image/png'); persist(); }; cv.onpointerup = end; cv.onpointercancel = end;
    const sw = (c, label) => h('button', { class: 's sw', style: `background:${c};color:${c === '#fff' ? '#222' : '#fff'}`, title: label, onclick: () => { color = c; size = c === '#fff' ? 16 : 3; } }, c === '#fff' ? 'Eraser' : '');
    return h('div', {}, h('div', { class: 'row tools' }, h('span', {}, sw('#222', 'Black'), sw('#d9480f', 'Orange'), sw('#1c7ed6', 'Blue'), sw('#2b8a3e', 'Green'), sw('#fff', 'Eraser')),
      h('button', { class: 's', onclick: () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 640, 360); delete w.d; persist(); } }, 'Clear drawing')), cv);
  }
  function grid() {
    const t = h('table', { class: 'grid' }), cols = 'ABCDEF';
    t.append(h('tr', {}, h('th', {}), ...[...cols].map(c => h('th', {}, c))));
    w.g.forEach((row, r) => t.append(h('tr', {}, h('th', {}, String(r + 1)), ...row.map((v, c) => { const i = h('input', { value: v }); i.oninput = () => { w.g[r][c] = i.value; persist(); }; return h('td', {}, i); }))));
    return h('div', { class: 'gridwrap' }, t);
  }
  const views = { Notes: notes, Draw: draw, Grid: grid };
  function pick(name) { tabState.tab = name; body.replaceChildren(views[name]()); [...tabs.children].forEach(b => b.classList.toggle('p', b.textContent === name)); [...tabs.children].forEach(b => b.classList.toggle('s', b.textContent !== name)); }
  Object.keys(views).forEach(n => tabs.append(h('button', { class: 's', onclick: () => pick(n) }, n)));
  pick(tabState.tab || 'Notes');
  return h('div', { class: 'card pad' }, h('b', {}, 'Rough work'), h('p', { class: 'muted' }, 'Saved on this device for this question. It is not marked.'), tabs, body);
}

function levelView(s, id, paper, startId) {
  const all = paper ? paperQs(id, paper) : BANK.filter(q => q.level === id), p = load(s.id), bm = loadBm(s.id), tabState = {};
  let mode = paper ? 'all' : (localStorage.getItem('mp.mode') || 'all'), workOpen = false;
  if (startId && !paper && !all.find(x => x.id === startId)) mode = 'all';
  let qs = all;
  const setMode = m => { mode = m; if (!paper) localStorage.setItem('mp.mode', m); qs = m === 'orig' ? all.filter(x => !x.parent) : all; i = Math.max(0, qs.findIndex(x => !(x.id in p))); paint(); };
  qs = mode === 'orig' ? all.filter(x => !x.parent) : all;
  let i = Math.max(0, qs.findIndex(q => !(q.id in p)));
  if (startId) { const k = qs.findIndex(x => x.id === startId); if (k >= 0) i = k; }
  function paint() {
    const q = qs[i], done = qs.filter(x => x.id in p).length, score = qs.filter(x => p[x.id] === x.answer).length, answered = q.id in p;
    app.classList.toggle('wide', workOpen);
    const opts = q.options.map((o, k) => {
      const b = h('button', { class: 'opt', onclick: () => { p[q.id] = k; save(s.id, p); paint(); } }, `${'ABCDE'[k]}. ${o}`);
      if (answered) { b.disabled = true; if (k === q.answer) b.classList.add('right'); else if (k === p[q.id]) b.classList.add('wrong'); }
      return b; });
    const strip = h('div', { class: 'strip' }, ...qs.map((x, k) => h('button', { class: 'n' + (k === i ? ' cur' : '') + (x.id in p ? (p[x.id] === x.answer ? ' good' : ' bad') : '') + (bm[x.id] ? ' flag' : ''), title: bm[x.id] ? 'Saved' : '', onclick: () => { i = k; paint(); } }, String(k + 1))));
    const card = h('div', { class: 'card' }, h('div', { class: 'row' }, h('p', { class: 'muted' }, `${paper ? `Paper ${paper} · ` : ''}Question ${i + 1} of ${qs.length} `, paper ? '' : q.parent ? h('span', { class: 'tag var' }, `Variant ${q.variant} of 10 · numbers changed from original ${q.parent}`) : h('span', { class: 'tag orig' }, `Original question ${q.id}`), ' ', h('span', { class: 'tag pts' }, `${pointsOf(q)} points`)),
        h('button', { class: 's', onclick: () => { if (bm[q.id]) delete bm[q.id]; else bm[q.id] = 1; saveBm(s.id, bm); paint(); } }, bm[q.id] ? '★ Saved' : '☆ Save for later')),
      h('h3', {}, q.q), ...opts,
      answered ? h('p', { class: p[q.id] === q.answer ? 'ok' : 'err' }, (p[q.id] === q.answer ? 'Correct. ' : 'Not quite. ') + q.explain) : '');
    show(h('div', { class: 'row' }, h('a', { href: paper ? `#papers/${id}` : '#' }, paper ? `← Papers` : '← Levels'), h('span', { class: 'muted' }, `${done}/${qs.length} answered, ${score} correct`)),
      paper ? '' : h('div', { class: 'row' }, h('span', { class: 'muted' }, 'Show:'), h('button', { class: mode === 'all' ? 'p' : 's', onclick: () => setMode('all') }, 'All questions'), h('button', { class: mode === 'orig' ? 'p' : 's', onclick: () => setMode('orig') }, 'Originals only')),
      strip,
      h('div', { class: workOpen ? 'split' : '' }, card, workOpen ? workPad(s.id, q.id, tabState) : ''),
      h('div', { class: 'row' }, h('button', { class: 's', disabled: i === 0 ? '' : null, onclick: () => { i--; paint(); } }, 'Previous'),
        h('button', { class: workOpen ? 'p' : 's', onclick: () => { workOpen = !workOpen; paint(); } }, workOpen ? 'Hide rough work' : '✏ Rough work'),
        h('button', { class: 's', onclick: () => { if (confirm('Reset your answers for these questions?')) { qs.forEach(x => delete p[x.id]); save(s.id, p); i = 0; paint(); } } }, 'Reset answers'),
        h('button', { class: 'p', disabled: i === qs.length - 1 ? '' : null, onclick: () => { i++; paint(); } }, 'Next')));
  }
  paint();
}

function savedView(s) {
  const bm = loadBm(s.id), p = load(s.id), qs = Object.keys(bm).map(findQ).filter(Boolean);
  const L = id => (window.LEVELS.find(l => l.id === id) || {}).name;
  show(h('div', { class: 'row' }, h('a', { href: '#' }, '← Levels')), h('h2', {}, `Saved questions (${qs.length})`),
    qs.length ? '' : h('p', { class: 'muted' }, 'Nothing saved yet. Tap "☆ Save for later" on any question to find it here.'),
    ...qs.map(q => h('div', { class: 'card' }, h('div', { class: 'row' }, h('span', { class: 'muted' }, `${L(q.level)} · ${q.paper ? `Paper ${q.paper}, Q${q.n}` : `Practice ${q.parent ? `variant of ${q.parent}` : q.id}`} · `, q.id in p ? (p[q.id] === q.answer ? 'answered correctly' : 'answered wrongly') : 'not answered'),
        h('span', {}, h('a', { href: `#q/${q.id}` }, 'Open'), '  ', h('a', { href: '#saved', onclick: () => { delete bm[q.id]; saveBm(s.id, bm); setTimeout(route, 0); } }, 'Remove'))), h('p', {}, q.q))));
}

async function route() {
  let s = session();
  if (s && window.USERS[s.id] !== s.hash) { localStorage.removeItem(KEY); s = null; } // revoked or removed
  setNav(s);
  if (!s) return lockedView();
  const [page, arg] = location.hash.slice(1).split('/');
  app.classList.remove('wide');
  if (page === 'saved') return savedView(s);
  if (page === 'q') { const q = findQ(location.hash.slice(3)); if (q) return levelView(s, q.level, q.paper || undefined, q.id); }
  if (page === 'papers' && PQ.some(q => q.level === Number(arg))) return papersView(s, Number(arg));
  if (page === 'paper') { const [, lv, k] = location.hash.slice(1).split('/'); if (paperQs(Number(lv), Number(k)).length) return levelView(s, Number(lv), Number(k)); }
  if (page === 'level' && BANK.some(q => q.level === Number(arg))) return levelView(s, Number(arg));
  dashView(s);
}
window.addEventListener('hashchange', route);
route();
