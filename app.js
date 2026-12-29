const app = document.getElementById('app'), nav = document.getElementById('nav');
const KEY = 'mp.session', progKey = e => 'mp.progress.' + e;
const GRADES = null;
function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else e.setAttribute(k, v); }
  for (const k of kids.flat()) if (k != null && k !== '') e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
}
// One login code per student. codes.js stores only a slow hash of each code, so reading the public file does not reveal any code.
const normCode = x => x.toUpperCase().replace(/[^A-Z0-9]/g, '');
const deriveCode = code => window.KDF.pbkdf2Code(code);   // kdf.js: works without crypto.subtle (plain HTTP)

// Deterministic shuffle so the correct answer is not always first.
function seeded(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
const VAR = window.VARIANTS || [];
const BANK = window.QUESTIONS.flatMap(q => [q, ...VAR.filter(v => v.parent === q.id)]).map(q => { const o = [q.correct, ...q.wrong], r = seeded(q.id); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { ...q, options: o, answer: o.indexOf(q.correct) }; });

const session = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const load = e => { try { return JSON.parse(localStorage.getItem(progKey(e))) || {}; } catch { return {}; } };
const save = (e, p) => localStorage.setItem(progKey(e), JSON.stringify(p));
function show(...n) { app.replaceChildren(...n); }
function setNav(s) { nav.replaceChildren(); if (s) nav.append(h('button', { onclick: () => { localStorage.removeItem(KEY); route(); } }, 'Log out')); }

function demoCard(q) {
  let picked = null; const box = h('div', { class: 'card' });
  function paint() {
    box.replaceChildren(h('p', { class: 'muted' }, h('span', { class: 'tag pts' }, `${pointsOf(q)} points`), ` Sample question ${q.n}`), h('h3', {}, q.q),
      ...q.options.map((o, k) => { const b = h('button', { class: 'opt', onclick: () => { picked = k; paint(); } }, `${'ABCDE'[k]}. ${o}`);
        if (picked !== null) { b.disabled = true; if (k === q.answer) b.classList.add('right'); else if (k === picked) b.classList.add('wrong'); } return b; }),
      picked !== null ? h('p', { class: picked === q.answer ? 'ok' : 'err' }, (picked === q.answer ? 'Correct. ' : 'Not quite. ') + q.explain) : '');
  }
  paint(); return box;
}

function lockedView(level = 1) {
  const c = window.CONFIG, msg = h('p', { class: 'err' });
  const code = h('input', { placeholder: 'Your login code (like ABCD-EFGH-JKLM)', autocomplete: 'off', autocapitalize: 'characters' });
  async function login(ev) {
    ev.preventDefault(); msg.textContent = ''; const n = normCode(code.value);
    const hs = n.length === 12 ? await deriveCode(n) : null;
    if (!hs || !(hs in window.USERS)) { msg.textContent = 'That code was not recognised, or it has been disabled.'; return; }
    localStorage.setItem(KEY, JSON.stringify({ id: hs.slice(0, 16), hash: hs })); route();
  }
  const demo = [4, 12, 20, 23].map(n => paperQs(level, 1).find(q => q.n === n)).filter(Boolean);
  show(
    h('div', { class: 'card' }, h('h2', {}, 'Kangaroo-style maths practice'),
      h('p', {}, 'Contest-style papers for school grades 1 to 12: 17 papers per level, with 24 questions each, and 4 practice sets for every paper so each idea is practised again with new numbers. Try a few questions free below.')),
    h('div', { class: 'card' }, h('h3', {}, 'Try some questions free'),
      h('div', { class: 'row tabs' }, ...window.LEVELS.map(l => h('button', { class: l.id === level ? 'p' : 's', onclick: () => lockedView(l.id) }, `${l.name} · ${l.grades.replace('Grades ', 'Gr ')}`)))),
    ...demo.map(demoCard),
    h('div', { class: 'card' }, h('h3', {}, 'Want the full set? Get a login code'),
      h('ol', {}, h('li', {}, `Pay ${c.price} by Zelle or Venmo to `, h('b', {}, c.zelle), '.'),
        h('li', {}, 'After paying, text ', h('b', {}, c.textNumber), ' with your first name and, if you want the code by email, your email address.'),
        h('li', {}, 'You will receive your login code by text (or email). Type it below. That is all you need to log in.')),
      h('p', { class: 'muted' }, 'One code is for one student only. If a code is shared and used by more than one person, it may be disabled.')),
    h('div', { class: 'card' }, h('h3', {}, 'Already have a code?'), h('form', { onsubmit: login }, code, msg, h('button', { class: 'p' }, 'Log in'))));
}

const prepQ = q => { const o = [q.correct, ...q.wrong], r = seeded(q.id); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { ...q, options: o, answer: o.indexOf(q.correct) }; };
const PQ = (window.PAPERS || []).map(prepQ), PR = (window.PRACTICE || []).map(prepQ);
const IDX = new Map(), BYID = new Map(); // IDX: paper group -> questions; BYID: any paper/practice-set question by id
for (const q of PQ.concat(PR)) { const k = `${q.level}|${q.paper}|${q.set || 0}`; (IDX.get(k) || IDX.set(k, []).get(k)).push(q); BYID.set(q.id, q); }
const paperQs = (lv, k, set = 0) => IDX.get(`${lv}|${k}|${set}`) || [];
const nPapers = lv => lv === 0 ? 12 : 17, NSETS = 4;

function papersView(s, lv) {
  const p = load(s.id), L = window.LEVELS.find(l => l.id === lv);
  const stat = qs => { const done = qs.filter(q => q.id in p), ok = done.filter(q => p[q.id] === q.answer); return { n: qs.length, done: done.length, ok: ok.length }; };
  show(h('div', { class: 'row' }, h('a', { href: '#maths' }, '← Levels')), h('h2', {}, `${L.name} · Grades ${L.grades.replace('Grades ', '')} · Papers`),
    h('p', { class: 'muted' }, `Each paper has 24 original questions in the style of a maths contest: easy at the start, harder at the end. After the paper, ${NSETS} practice sets repeat the same questions with changed numbers, so each idea is practised ${NSETS} more times.`),
    ...Array.from({ length: nPapers(lv) }, (_, i) => i + 1).map(k => { const o = stat(paperQs(lv, k));
      const sets = Array.from({ length: NSETS }, (_, j) => j + 1).map(j => { const t = stat(paperQs(lv, k, j)); return h('a', { href: `#paper/${lv}/${k}/${j}`, class: 'chip' + (t.done === t.n && t.n ? ' fin' : '') }, `Practice ${j}`, h('small', {}, ` ${t.done}/${t.n}`)); });
      return h('div', { class: 'card' }, h('div', { class: 'row' }, h('b', {}, `Paper ${k}`), h('a', { href: `#paper/${lv}/${k}` }, o.done ? (o.done === o.n ? 'Review' : 'Continue') : 'Start')),
        h('p', { class: 'muted' }, `${o.done}/${o.n} answered, ${o.ok} correct`), h('div', { class: 'bar' }, h('div', { style: `width:${100 * o.done / o.n}%` })),
        h('div', { class: 'sets' }, h('span', { class: 'muted' }, 'Practise with new numbers: '), ...sets)); }));
}

function dashView(s) {
  const p = load(s.id), nsaved = Object.keys(loadBm(s.id)).length;
  show(h('div', { class: 'row' }, h('p', { class: 'muted' }, `Signed in as ${s.id}. Progress is saved in this browser.`), h('a', { href: '#saved' }, `★ Saved questions (${nsaved})`)), h('h2', {}, 'Choose a level'),
    ...window.LEVELS.map(l => { const qs = BANK.filter(q => q.level === l.id), pq = PQ.filter(q => q.level === l.id), all = qs.concat(pq), done = all.filter(q => q.id in p), ok = done.filter(q => p[q.id] === q.answer);
      return h('div', { class: 'card' }, h('div', { class: 'row' }, h('div', {}, h('b', {}, l.name), ' ', h('span', { class: 'tag' }, l.grades)), h('span', {}, pq.length ? h('a', { href: `#papers/${l.id}` }, `Papers (${nPapers(l.id)})`) : '', pq.length && qs.length ? '  ·  ' : '', qs.length ? h('a', { href: `#level/${l.id}` }, 'Practice') : '')),
        h('p', { class: 'muted' }, `${done.length}/${all.length} answered, ${ok.length} correct` + (PR.length ? ` · practice sets: ${PR.filter(q => q.level === l.id && q.id in p).length}/${PR.filter(q => q.level === l.id).length}` : '')), h('div', { class: 'bar' }, h('div', { style: `width:${all.length ? 100 * done.length / all.length : 0}%` }))); }));
}

// Contest-style points: papers use Q1-8 = 3, Q9-16 = 4, Q17-24 = 5. Practice questions L?-01..08: 1-3 = 3, 4-6 = 4, 7-8 = 5.
const pointsOf = q => q.paper ? (q.n <= 8 ? 3 : q.n <= 16 ? 4 : 5) : (n => n <= 3 ? 3 : n <= 6 ? 4 : 5)(Number((q.parent || q.id).slice(-2)));
const bmKey = e => 'mp.bm.' + e, wkKey = (e, q) => `mp.work.${e}.${q}`;
const loadBm = e => { try { return JSON.parse(localStorage.getItem(bmKey(e))) || {}; } catch { return {}; } };
const saveBm = (e, b) => localStorage.setItem(bmKey(e), JSON.stringify(b));
const findQ = id => BYID.get(id) || BANK.find(q => q.id === id);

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

function levelView(s, id, paper, startId, set = 0) {
  const all = paper ? paperQs(id, paper, set) : BANK.filter(q => q.level === id), p = load(s.id), bm = loadBm(s.id), tabState = {};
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
    const card = h('div', { class: 'card' }, h('div', { class: 'row' }, h('p', { class: 'muted' }, `${paper ? `Paper ${paper} · ${set ? `Practice ${set} of ${NSETS} · ` : ''}` : ''}Question ${i + 1} of ${qs.length} `, paper ? (set ? h('span', { class: 'tag var' }, `Practice ${set} of ${NSETS} · same question, new numbers`) : h('span', { class: 'tag orig' }, 'Original')) : q.parent ? h('span', { class: 'tag var' }, `Variant ${q.variant} of 10 · numbers changed from original ${q.parent}`) : h('span', { class: 'tag orig' }, `Original question ${q.id}`), ' ', h('span', { class: 'tag pts' }, `${pointsOf(q)} points`)),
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
  show(h('div', { class: 'row' }, h('a', { href: '#maths' }, '← Levels')), h('h2', {}, `Saved questions (${qs.length})`),
    qs.length ? '' : h('p', { class: 'muted' }, 'Nothing saved yet. Tap "☆ Save for later" on any question to find it here.'),
    ...qs.map(q => h('div', { class: 'card' }, h('div', { class: 'row' }, h('span', { class: 'muted' }, `${L(q.level)} · ${q.paper ? `Paper ${q.paper}${q.set ? `, practice ${q.set}` : ''}, Q${q.n}` : `Practice ${q.parent ? `variant of ${q.parent}` : q.id}`} · `, q.id in p ? (p[q.id] === q.answer ? 'answered correctly' : 'answered wrongly') : 'not answered'),
        h('span', {}, h('a', { href: `#q/${q.id}` }, 'Open'), '  ', h('a', { href: '#saved', onclick: () => { delete bm[q.id]; saveBm(s.id, bm); setTimeout(route, 0); } }, 'Remove'))), h('p', {}, q.q))));
}

// ---- Site hub: the home page. Add a section by adding one line to SECTIONS. ----
const SECTIONS = [
  { icon: '🦘', title: 'Kangaroo Maths Challenge', text: 'Contest-style maths practice for grades 1 to 12: 17 papers per level, practice sets, rough-work pad. Try free questions.', href: '#maths', cta: 'Start practising', bg: 'linear-gradient(135deg,#1c7ed6,#5f3dc4)' },
  { icon: '🎮', title: 'Fun Zone', text: 'Over 100 free games for every age, 0 to 99: puzzles, rockets, Ludo, Chess, Tetris and more. No login.', href: 'kids.html', cta: 'Play now', bg: 'linear-gradient(135deg,#ff6b6b,#ff9f43 50%,#e8590c)' },
  { icon: '📚', title: 'Study corner', text: 'Quick lessons, flash cards and quizzes to learn something new each day.', soon: true, bg: 'linear-gradient(135deg,#12b886,#0b7285)' },
  { icon: '🧩', title: 'Brain challenges', text: 'A new puzzle every day to test your thinking.', soon: true, bg: 'linear-gradient(135deg,#f08c00,#c2255c)' },
];
function hubView(s) {
  const card = x => h(x.soon ? 'div' : 'a', { href: x.soon ? null : x.href, style: `display:block;text-decoration:none;color:#fff;background:${x.bg};border-radius:22px;padding:22px 18px;text-align:center;box-shadow:0 6px 0 #0003;${x.soon ? 'opacity:.8' : ''}` },
    h('div', { style: 'font-size:clamp(40px,10vw,60px);line-height:1' }, x.icon), h('div', { style: 'font-size:clamp(22px,5.5vw,30px);font-weight:800;margin:6px 0' }, x.title),
    h('div', { style: 'font-size:clamp(15px,3.8vw,18px);margin-bottom:12px' }, x.text),
    h('span', { style: 'display:inline-block;background:#fff;color:#333;font-weight:800;border-radius:30px;padding:9px 24px' }, x.soon ? 'Coming soon' : x.cta + ' ▶'));
  show(h('div', { style: 'text-align:center;margin:6px 0 18px' }, h('h1', { style: 'margin:0;font-size:clamp(28px,7vw,44px)' }, 'Learn, play and have fun 🦘'),
      h('p', { class: 'muted', style: 'font-size:clamp(16px,4vw,20px);margin:6px 0' }, 'Maths challenges, study help and free games for every age.')),
    s ? h('p', { style: 'text-align:center' }, h('a', { href: '#maths', style: 'font-weight:800' }, '👋 Welcome back! Continue your practice →')) : '',
    h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px' }, ...SECTIONS.map(card)));
}

async function route() {
  let s = session();
  if (s && !(s.hash in window.USERS)) { localStorage.removeItem(KEY); s = null; } // revoked or removed
  setNav(s);
  const [page, arg] = location.hash.slice(1).split('/');
  if (!page) { app.classList.remove('wide'); return hubView(s); }
  if (!s) return lockedView();
  app.classList.remove('wide');
  if (page === 'saved') return savedView(s);
  if (page === 'q') { const q = findQ(location.hash.slice(3)); if (q) return levelView(s, q.level, q.paper || undefined, q.id, q.set || 0); }
  if (page === 'papers' && PQ.some(q => q.level === Number(arg))) return papersView(s, Number(arg));
  if (page === 'paper') { const [, lv, k, st] = location.hash.slice(1).split('/'); if (paperQs(Number(lv), Number(k), Number(st || 0)).length) return levelView(s, Number(lv), Number(k), undefined, Number(st || 0)); }
  if (page === 'level' && BANK.some(q => q.level === Number(arg))) return levelView(s, Number(arg));
  dashView(s);
}
window.addEventListener('hashchange', route);
route();
