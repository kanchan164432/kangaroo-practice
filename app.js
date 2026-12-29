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
  show(
    h('div', { class: 'card' }, h('h2', {}, 'Maths Challenge Club'),
      h('p', {}, 'This practice area is private. It is open only to the site owner right now.'),
      h('p', { class: 'muted' }, 'Looking for something to do? Try the free games and tools on the home page.'), h('a', { href: '#' }, '← Back to home')),
    requestCard(),
    h('div', { class: 'card' }, h('h3', {}, 'Owner login'), h('form', { onsubmit: login }, code, msg, h('button', { class: 'p' }, 'Log in'))));
}

// Request access: the visitor sends name + email; it arrives in the owner's inbox through Web3Forms (config.js feedbackKey).
function requestCard() {
  const F = (window.CONFIG || {}).feedbackKey, st = h('p', { class: 'muted' });
  const name = h('input', { placeholder: 'Your name', maxlength: 80 }), mail = h('input', { type: 'email', placeholder: 'Your email address', maxlength: 120 });
  const note = h('input', { placeholder: 'Anything to tell us? (optional)', maxlength: 300 });
  async function send(ev) {
    ev.preventDefault(); st.className = 'muted';
    if (!name.value.trim() || !/^\S+@\S+\.\S+$/.test(mail.value.trim())) { st.className = 'err'; st.textContent = 'Please enter your name and a valid email address.'; return; }
    if (!F) { st.className = 'err'; st.textContent = 'Requests are not switched on yet. Please text ' + (window.CONFIG || {}).textNumber + ' instead.'; return; }
    st.textContent = 'Sending...';
    try {
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: F, subject: 'Maths Challenge Club: login request', from_name: 'Maths Challenge Club', replyto: mail.value.trim(), message: `Login request\nName: ${name.value.trim()}\nEmail: ${mail.value.trim()}\nNote: ${note.value.trim()}` }) });
      const j = await r.json(); if (!j.success) throw 0;
      st.textContent = 'Thank you! We have your request and will get back to you by email.'; name.value = mail.value = note.value = '';
    } catch { st.className = 'err'; st.textContent = 'Sorry, that did not send. Please try again later.'; }
  }
  return h('div', { class: 'card' }, h('h3', {}, 'Request a login'), h('p', { class: 'muted' }, 'Members get a personal login code. Send a request and we will email you.'),
    h('form', { onsubmit: send }, name, mail, note, st, h('button', { class: 'p' }, 'Request login')));
}

const isOwner = s => !!s && window.USERS[s.hash] === 'Owner demo';
function closedView() {
  show(h('div', { class: 'card' }, h('h2', {}, 'Maths Challenge Club'), h('p', {}, 'The practice area is closed to this login. It is not open to the public.'),
    h('a', { href: '#' }, '← Back to home')));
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
  { icon: '🎮', title: 'Fun Zone', text: 'Over 100 free games for every age, 0 to 99: puzzles, rockets, Ludo, Chess, Tetris and more. No login.', href: 'kids.html', cta: 'Play now', bg: 'linear-gradient(135deg,#ff6b6b,#ff9f43 50%,#e8590c)' },
  { icon: '👫', title: 'Play with Friends', text: 'Play board games with a friend on another device. Share a short code. No sign-up, no chat.', href: 'friends.html', cta: 'Play together', bg: 'linear-gradient(135deg,#fab005,#f76707 60%,#d9480f)' },
  { icon: '🧮', title: 'Tools & Calculators', text: 'Free calculators that show their working, printable worksheets and typing practice.', href: 'tools.html', cta: 'Open tools', bg: 'linear-gradient(135deg,#228be6,#1864ab)' },
  { icon: '📚', title: 'Study & Learning', text: 'Flash cards, quizzes for grades 1 to 8 and printable certificates.', href: 'study.html', cta: 'Start learning', bg: 'linear-gradient(135deg,#12b886,#0b7285)' },
  { icon: '💻', title: 'Coding Corner', text: 'Learn basic coding and AI with short lessons you can run right here.', href: 'coding.html', cta: 'Start coding', bg: 'linear-gradient(135deg,#7048e8,#3b5bdb)' },
  { icon: '🎨', title: 'Create', text: 'Draw, make music and build pixel art. Save your creations.', href: 'create.html', cta: 'Start creating', bg: 'linear-gradient(135deg,#f06595,#c2255c)' },
  { icon: '🏆', title: 'Maths Challenge Club', text: 'Private maths practice area. Members only.', href: '#maths', cta: 'Member login', bg: 'linear-gradient(135deg,#1c7ed6,#5f3dc4)' },
];
function hubView(s) {
  const card = x => h(x.soon ? 'div' : 'a', { href: x.soon ? null : x.href, style: `display:block;text-decoration:none;color:#fff;background:${x.bg};border-radius:22px;padding:22px 18px;text-align:center;box-shadow:0 6px 0 #0003;${x.soon ? 'opacity:.8' : ''}` },
    h('div', { style: 'font-size:clamp(40px,10vw,60px);line-height:1' }, x.icon), h('div', { style: 'font-size:clamp(22px,5.5vw,30px);font-weight:800;margin:6px 0' }, x.title),
    h('div', { style: 'font-size:clamp(15px,3.8vw,18px);margin-bottom:12px' }, x.text),
    h('span', { style: 'display:inline-block;background:#fff;color:#333;font-weight:800;border-radius:30px;padding:9px 24px' }, x.soon ? 'Coming soon' : x.cta + ' ▶'));
  show(h('div', { style: 'text-align:center;margin:6px 0 18px' }, h('h1', { style: 'margin:0;font-size:clamp(28px,7vw,44px)' }, 'Learn, play and have fun 🦘'),
      h('p', { class: 'muted', style: 'font-size:clamp(16px,4vw,20px);margin:6px 0' }, 'Maths challenges, study help and free games for every age.')),
    h('p', { style: 'text-align:center;margin:0 0 14px' }, h('a', { href: 'daily-puzzle.html', style: 'display:inline-block;background:#fff;color:#5f3dc4;font-weight:800;border-radius:30px;padding:10px 22px;text-decoration:none;box-shadow:0 3px 0 #0002' }, '🧩 Today\'s puzzles: Word Guess, Target Number and Number Grid ▶')),
    isOwner(s) ? h('p', { style: 'text-align:center' }, h('a', { href: '#maths', style: 'font-weight:800' }, '👋 Welcome back! Continue your practice →')) : '',
    h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px' }, ...SECTIONS.map(card)),
    todayBox());
}

// Daily extras from daily.json (filled each day by fetch-daily.js: Wikipedia, NASA, The Met Open Access, Open Trivia DB).
function todayBox() {
  const box = h('div', { style: 'margin-top:22px' });
  fetch('daily.json', { cache: 'no-cache' }).then(r => r.json()).then(d => {
    const link = (u, t) => u ? h('a', { href: u, target: '_blank', rel: 'noopener' }, t) : t;
    const card = (...k) => h('div', { class: 'card' }, ...k);
    const parts = [h('h2', { style: 'text-align:center;margin:0 0 10px' }, '✨ Today')];
    if (d.history && d.history.length) parts.push(card(h('h3', {}, '📜 Today in history'), ...d.history.slice(0, 3).map(x => h('p', {}, h('b', {}, x.year + ': '), link(x.url, x.text)))));
    if (d.apod) parts.push(card(h('h3', {}, '🔭 NASA picture of the day'), h('img', { src: d.apod.url, alt: d.apod.title, loading: 'lazy', style: 'width:100%;border-radius:12px' }), h('p', {}, h('b', {}, d.apod.title)), h('p', { class: 'muted' }, d.apod.text + ' Credit: ' + d.apod.credit)));
    if (d.art) parts.push(card(h('h3', {}, '🖼️ Art of the day'), h('img', { src: d.art.img, alt: d.art.title, loading: 'lazy', style: 'width:100%;border-radius:12px' }), h('p', {}, h('b', {}, link(d.art.url, d.art.title)), ' by ' + d.art.artist + (d.art.date ? ', ' + d.art.date : '')), h('p', { class: 'muted' }, 'The Metropolitan Museum of Art, Open Access (public domain).')));
    if (d.trivia && d.trivia.length) { const q = d.trivia[(new Date().getDate()) % d.trivia.length]; const opts = [q.a, ...q.w].map((a, i) => ({ a, k: (i * 7 + q.q.length) % 5 })).sort((x, y) => x.k - y.k || x.a.localeCompare(y.a)); const fb = h('p', {});
      parts.push(card(h('h3', {}, '❓ Question of the day'), h('p', {}, q.q), ...opts.map(o => h('button', { class: 's', style: 'display:block;width:100%;margin:6px 0;text-align:left', onclick: () => { fb.textContent = o.a === q.a ? '✅ Correct!' : '❌ Not quite. The answer is ' + q.a + '.'; } }, o.a)), fb)); }
    if (parts.length > 1) { parts.push(h('p', { style: 'text-align:center' }, h('a', { href: 'today/index.html' }, 'See past days ▶'))); parts.push(h('p', { class: 'muted', style: 'text-align:center;font-size:13px' }, 'Updated daily from free sources: Wikipedia (CC BY-SA), NASA, Open Trivia Database (CC BY-SA).')); box.append(...parts); }
  }).catch(() => {});
  return box;
}


async function route() {
  let s = session();
  if (s && !(s.hash in window.USERS)) { localStorage.removeItem(KEY); s = null; } // revoked or removed
  setNav(s);
  const [page, arg] = location.hash.slice(1).split('/');
  if (!page) { app.classList.remove('wide'); return hubView(s); }
  if (!s) return lockedView();
  if (!isOwner(s)) return closedView();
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
