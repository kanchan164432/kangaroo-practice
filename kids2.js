// Kids Fun Zone: age picker, games for ages 6-8 and 9-12.
// Uses helpers from kids.html: app, $, rnd, pick, shuffle, win, speak, beep, COLORS, choices, clearTimers, timers, menu.
let band = null;   // 1 = ages 3-5, 2 = ages 6-8, 3 = ages 9-12, null = age picker
{ const st = document.createElement('style');
  st.textContent = `.pill{font:inherit;font-size:22px;border:0;border-radius:20px;padding:8px 16px;margin:3px;background:#fff;box-shadow:0 4px 0 #0002;cursor:pointer}
.pill.on{background:#5f7dff;color:#fff}
.sg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:380px;margin:14px auto}
.sl{font:inherit;font-size:clamp(34px,10vw,56px);font-weight:700;border:0;border-radius:18px;aspect-ratio:1;color:#fff;box-shadow:0 5px 0 #0003;cursor:pointer}
.sl.blank{visibility:hidden}
.hist{font-size:clamp(22px,5vw,32px);text-align:left;max-width:420px;margin:0 auto}
.slots{min-height:1.2em}
.txt{font-size:clamp(24px,5.5vw,36px);line-height:1.3;padding:6px 10px}`;
  document.head.appendChild(st); }

// Age bands. Games come from this file (6-8, 9-12) and from window.KG[band] (kids_a..e.js).
window.KG = window.KG || {};
const BANDS = [
  { id: 0, emoji: '👶', label: '0 to 2', sub: 'Tiny tappers', color: '#ff6fb5', title: 'Ages 0 to 2 👶', hint: 'Tap and bang the keys!' },
  { id: 1, emoji: '🧸', label: '3 to 5', sub: 'ABC, 123, animals', color: '#ff9f43', title: 'Ages 3 to 5 🧸', hint: '' },
  { id: 2, emoji: '🚀', label: '6 to 8', sub: 'Math, words, memory', color: '#1971c2', title: 'Ages 6 to 8 🚀', hint: 'Pick a game!' },
  { id: 3, emoji: '🧠', label: '9 to 12', sub: 'Brain puzzles', color: '#7048e8', title: 'Ages 9 to 12 🧠', hint: 'Brain games and puzzles!' },
  { id: 4, emoji: '🏆', label: '13 to 99', sub: 'Puzzles for anyone', color: '#e03131', title: 'Ages 13 to 99 🏆', hint: 'Tough puzzles and expert challenges. Think it through!' },
  { id: 5, hide: true, emoji: '🏆', label: '13 to 99', sub: '', color: '#e03131', title: 'Ages 13 to 99 🏆', hint: 'Tough puzzles and expert challenges. Think it through!' },
  { id: 6, emoji: '🎲', label: 'Card & board games', sub: 'Ludo, Hearts, Chess, Solitaire', color: '#0b7285', title: 'Card and board games 🎲', hint: 'For everyone, any age. Play with friends or the computer!' }];
const goHome = () => band === null ? ageMenu() : showBand(band);
$('#home').onclick = goHome;
{ const side = $('#side'); const sb = b => `<button class="age" data-b="${b.id}" style="background:${b.color}">${b.emoji} ${b.label}<small>${b.sub}</small></button>`;
  side.innerHTML = '<div class="cap">Pick your age</div>' + BANDS.slice(0, 5).map(sb).join('') + '<div class="cap" style="margin-top:12px">For everyone</div>' + sb(BANDS[6]);
  side.querySelectorAll('.age').forEach(btn => btn.onclick = () => showBand(+btn.dataset.b)); }
function markSide() { document.querySelectorAll('#side .age').forEach(b => b.classList.toggle('on', band !== null && +b.dataset.b === (band === 5 ? 4 : band))); }
// Fun Zone keeps arcade-style games out of the age menus (they live in Brain Arcade). They stay registered so old links still open them.
window.FZ_HIDDEN = ['Cricket', 'Snake', 'Whack-a-mole', 'Flappy', 'Breakout', 'Pong', 'Dino runner', 'Tetris', '2048'];
// Ages 13 to 99 is one menu: bands 4 and 5 share it (ids kept so saved stars and old links keep working).
// The grown-up card games are listed under "Card & board games". Their ids and links stay as they were (band 4), only the menu they appear in changes.
const CARD_MOVED = ['spider solitaire', 'free cells', 'hearts', 'solitaire', 'twenty-eight', 'twenty-nine'];
function bandGames(id) {
  const KGx = window.KG || {}, ids = (id === 4 || id === 5) ? [4, 5] : id === 6 ? [6, 4, 5] : [id], seen = new Set(), out = [];
  ids.forEach(i => ((BASE[i] || []).concat(KGx[i] || [])).forEach(g => { const n = String(g[1]).trim().toLowerCase(), mv = CARD_MOVED.includes(n); if ((id === 6 && i !== 6 && !mv) || ((id === 4 || id === 5) && mv)) return; if (!seen.has(n)) { seen.add(n); out.push(g); } }));
  return out;
}
function showBand(id, all) { clearTimers(); if (id === 1) return menu(); const b = BANDS[id]; bandMenu(id, b.title, b.hint, bandGames(id).filter(g => all || !window.FZ_HIDDEN.includes(String(g[1]).trim()))); }
function ageMenu() {
  clearTimers(); band = null; markSide();
  app.innerHTML = `<h1>Hi ${kidName}! 👋</h1><div class="q">How old are you? Pick on the left, or here:</div><div class="menu">${BANDS.filter(b => !b.hide).map(b => `<button class="big" style="background:${b.color}" data-a="${b.id}">${b.emoji} ${b.label}${b.id === 6 ? '' : ' years'}<small>${b.sub}</small></button>`).join('')}</div>`;
  app.querySelectorAll('[data-a]').forEach(b => b.onclick = () => showBand(+b.dataset.a));
  speak('Hi ' + kidName + '! How old are you?');
}
function bandMenu(b, title, sub, games) {
  clearTimers(); band = b; markSide();
  app.innerHTML = `<h1>${title}</h1><div class="q">${sub}</div><div class="menu">${games.map((g, i) => `<button class="big" style="background:${g[3]}" data-k="${i}">${g[0]} ${g[1]}<small>${g[2]}</small></button>`).join('')}</div>`;
  app.querySelectorAll('[data-k]').forEach(btn => btn.onclick = () => games[+btn.dataset.k][4]());
}
const BASE = { 2: [
    ['➕', 'Math Blast', 'Add and take away', '#e03131', () => { mb = 0; mathBlast(); }],
    ['✖️', 'Times tables', 'Practise your tables', '#f08c00', () => times(0)],
    ['🔤', 'Spell it', 'Build the word', '#2f9e44', () => spellIt()],
    ['🧩', 'Patterns', 'What comes next?', '#1971c2', () => patterns()],
    ['🃏', 'Memory', 'Find the pairs', '#c2255c', () => memory()],
    ['🕒', 'Clock time', 'What time is it?', '#7048e8', () => clockGame()]],
  3: [
    ['⚡', 'Mental math', '60 second sprint', '#e03131', () => sprint()],
    ['🔢', 'Number sequences', 'Find the rule', '#f08c00', () => sequences()],
    ['🕵️', 'Riddles', 'Think hard!', '#2f9e44', () => riddles()],
    ['🔐', 'Code breaker', 'Crack the secret code', '#1971c2', () => codeBreaker()],
    ['🧱', 'Slide puzzle', 'Put 1 to 8 in order', '#c2255c', () => slide()],
    ['🔡', 'Word scramble', 'Unscramble the word', '#7048e8', () => wordScramble()]] };

// ---------- helpers ----------
const numOpts = (ans, spread = 6, n = 4) => { const s = new Set([ans]); let g = 0; while (s.size < n && g++ < 400) { const x = ans + rnd(2 * spread + 1) - spread; if (x >= 0 || ans < 0) s.add(x); } for (let x = 0; s.size < n; x++) s.add(ans + 1 + x); return shuffle([...s]); };
const shakeEl = b => { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450); };

// ---------- ages 6-8 ----------
let mb = 0;
function mathBlast() {
  clearTimers(); const max = Math.min(10 + mb * 3, 60); let a = 1 + rnd(max), b = 1 + rnd(max); const plus = Math.random() < 0.5;
  if (!plus && b > a) [a, b] = [b, a]; const ans = plus ? a + b : a - b;
  app.innerHTML = `<h1>Math Blast ➕</h1><div class="say">Level ${mb + 1}</div><div class="card"><div class="huge" style="font-size:clamp(46px,13vw,100px)">${a} ${plus ? '+' : '−'} ${b} = ?</div></div><div class="choices" id="ch"></div>`;
  choices(ans, numOpts(ans, 6), '', () => { mb++; mathBlast(); });
}
function times(t) {
  clearTimers(); const a = t || 2 + rnd(9), b = 1 + rnd(10), ans = a * b;
  app.innerHTML = `<h1>Times tables ✖️</h1><div>${[2, 3, 4, 5, 6, 7, 8, 9, 10].map(x => `<button class="pill ${x === t ? 'on' : ''}" data-t="${x}">${x}</button>`).join('')}<button class="pill ${t ? '' : 'on'}" data-t="0">Mix</button></div>
  <div class="card"><div class="huge" style="font-size:clamp(46px,13vw,100px)">${a} × ${b} = ?</div></div><div class="choices" id="ch"></div>`;
  app.querySelectorAll('.pill').forEach(p => p.onclick = () => times(+p.dataset.t));
  const c = new Set([ans]); [ans + a, ans - a, ans + b, ans - b, ans + 1, ans - 1, ans + 10].forEach(x => { if (x > 0 && c.size < 4) c.add(x); });
  numOpts(ans, 8).forEach(x => { if (c.size < 4) c.add(x); });
  choices(ans, shuffle([...c]), '', () => times(t));
}
// word builder shared by "Spell it" (strict) and "Word scramble"
function buildWord(word, hintHtml, strict, again, title) {
  clearTimers(); let typed = '';
  let letters = word.split(''); do { letters = shuffle(letters); } while (letters.join('') === word);
  app.innerHTML = `<h1>${title}</h1><div class="card" id="wb">${hintHtml}<div class="huge slots" id="slots" style="font-size:clamp(36px,10vw,76px);letter-spacing:.12em"></div></div>
  <div class="grid" id="lt" style="max-width:560px;margin:12px auto"></div><div class="choices"><button class="go" style="background:#868e96;font-size:26px;padding:8px 26px" id="clr">⌫ Clear</button></div>`;
  const slots = $('#slots'), upd = () => { slots.textContent = typed.split('').concat(Array(word.length - typed.length).fill('_')).join(' '); };
  upd(); const tiles = [];
  letters.forEach((L, i) => { const t = document.createElement('button'); t.className = 'tile'; t.textContent = L; t.style.background = COLORS[i % 8]; tiles.push(t); $('#lt').appendChild(t);
    t.onclick = () => { if (t.disabled) return;
      if (strict && L !== word[typed.length]) { shakeEl(t); beep([200, 160]); return; }
      typed += L; t.disabled = true; t.style.opacity = .25; beep([400 + typed.length * 60]); upd();
      if (typed.length === word.length) { if (typed === word) { win(); setTimeout(again, 1800); } else { shakeEl(slots); beep([200, 160]); speak('Try again!'); typed = ''; tiles.forEach(x => { x.disabled = false; x.style.opacity = 1; }); upd(); } } }; });
  $('#clr').onclick = () => { typed = ''; tiles.forEach(x => { x.disabled = false; x.style.opacity = 1; }); upd(); };
}
const SPELL = [['CAT', '🐱'], ['DOG', '🐶'], ['SUN', '☀️'], ['BEE', '🐝'], ['PIG', '🐷'], ['HAT', '🎩'], ['FISH', '🐟'], ['MOON', '🌙'], ['STAR', '⭐'], ['FROG', '🐸'], ['DUCK', '🦆'], ['CAKE', '🎂'], ['TREE', '🌳'], ['BOOK', '📖'], ['BEAR', '🐻'], ['BOAT', '⛵'], ['APPLE', '🍎'], ['HORSE', '🐴'], ['TRAIN', '🚂'], ['HOUSE', '🏠'], ['PIZZA', '🍕'], ['TIGER', '🐯'], ['ROBOT', '🤖'], ['SNAKE', '🐍']];
function spellIt() { const [w, e] = fresh('spell', SPELL); buildWord(w, `<div class="pic" style="animation:none">${e}</div>`, true, spellIt, 'Spell it 🔤'); }
function patterns() {
  clearTimers(); let shown, ans, opts;
  if (Math.random() < 0.5) {
    const E = shuffle(['🔴', '🔵', '🟢', '🟡', '⭐', '🌙', '🍎', '🍌', '🐟', '🌸']), U = E.slice(0, 3), f = pick([[0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2], [0, 0, 1, 1]]);
    const seq = Array.from({ length: 8 }, (_, i) => U[f[i % f.length]]); shown = seq.slice(0, 7).join(' '); ans = seq[7]; opts = shuffle([...U, E[3]]);
  } else {
    const kind = rnd(5), s = 1 + rnd(10), d = pick([2, 3, 5, 10]); let t;
    if (kind === 0) t = Array.from({ length: 6 }, (_, i) => s + d * i);
    else if (kind === 1) t = Array.from({ length: 6 }, (_, i) => s * 2 ** i);
    else if (kind === 2) t = Array.from({ length: 6 }, (_, i) => 60 + s - d * i);
    else if (kind === 3) t = Array.from({ length: 6 }, (_, i) => (i + 1) * d);
    else t = Array.from({ length: 6 }, (_, i) => s + i * (i + 1));
    shown = t.slice(0, 5).join(', '); ans = t[5]; opts = numOpts(ans, 5);
  }
  app.innerHTML = `<h1>Patterns 🧩</h1><div class="card"><div class="items" style="min-height:0">${shown} <b>❓</b></div><div class="q">What comes next?</div></div><div class="choices" id="ch"></div>`;
  choices(ans, opts, '', patterns);
}
function memory() {
  clearTimers(); const E = shuffle(['🐶', '🐱', '🐸', '🦁', '🐼', '🐵', '🦊', '🐯', '🐷', '🐰']).slice(0, 6), cards = shuffle([...E, ...E]);
  let open = [], matched = 0, moves = 0, lock = false;
  app.innerHTML = `<h1>Memory 🃏</h1><div class="say" id="sy">Moves: 0</div><div class="grid" id="mg" style="max-width:520px;margin:12px auto"></div>`;
  cards.forEach((e, i) => { const b = document.createElement('button'); b.className = 'tile'; b.textContent = '❓'; b.style.background = COLORS[i % 8]; b.dataset.bg = COLORS[i % 8]; $('#mg').appendChild(b);
    b.onclick = () => { if (lock || open.includes(b) || b.dataset.done) return; b.textContent = e; b.style.background = '#fff'; beep([500]); open.push(b);
      if (open.length === 2) { moves++; $('#sy').textContent = 'Moves: ' + moves; const [x, y] = open;
        if (x.textContent === y.textContent) { x.dataset.done = y.dataset.done = 1; open = []; matched += 2; beep([600, 800]); if (matched === 12) { win('You found them all!'); timers.push(setTimeout(memory, 2400)); } }
        else { lock = true; timers.push(setTimeout(() => { open.forEach((z, k) => { z.textContent = '❓'; z.style.background = z.dataset.bg; }); open = []; lock = false; }, 900)); } } }; });
}
function clockSvg(h, m) {
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
  const nums = Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * Math.PI / 6; return `<text x="${100 + 76 * Math.sin(a)}" y="${105 - 76 * Math.cos(a)}" text-anchor="middle" font-size="18" font-weight="700" fill="#33316b">${i + 1}</text>`; }).join('');
  return `<svg viewBox="0 0 200 200" width="250" height="250"><circle cx="100" cy="100" r="96" fill="#fff" stroke="#33316b" stroke-width="6"/>${nums}
  <line x1="100" y1="100" x2="100" y2="55" stroke="#e03131" stroke-width="8" stroke-linecap="round" transform="rotate(${ha} 100 100)"/>
  <line x1="100" y1="100" x2="100" y2="28" stroke="#1971c2" stroke-width="5" stroke-linecap="round" transform="rotate(${ma} 100 100)"/><circle cx="100" cy="100" r="6" fill="#33316b"/></svg>`;
}
function clockGame() {
  clearTimers(); const h = 1 + rnd(12), m = pick([0, 0, 30, 15, 45]), f = (a, b) => `${a}:${String(b).padStart(2, '0')}`, ans = f(h, m), s = new Set([ans]);
  s.add(f(h, pick([0, 15, 30, 45].filter(x => x !== m)))); s.add(f((h % 12) + 1, m)); s.add(f(m / 5 || 12, (h % 12) * 5 % 60));
  while (s.size < 4) s.add(f(1 + rnd(12), pick([0, 15, 30, 45])));
  app.innerHTML = `<h1>Clock time 🕒</h1><div class="card">${clockSvg(h, m)}<div class="q">What time is it?</div></div><div class="choices" id="ch"></div>`;
  choices(ans, shuffle([ans, ...[...s].filter(x => x !== ans).slice(0, 3)]), '', clockGame);
}

// ---------- ages 9-12 ----------
function sprint() {
  clearTimers(); let score = 0, t = 60, ans; const best = +(localStorage.getItem('kids.best') || 0);
  app.innerHTML = `<h1>Mental math ⚡</h1><div class="say"><span id="tm">60</span>s · Score <span id="sc">0</span> · Best ${best}</div><div class="card"><div class="huge" id="qq" style="font-size:clamp(40px,11vw,88px)"></div></div><div class="choices" id="ch"></div>`;
  const next = () => { const k = rnd(5); let txt;
    if (k === 0) { const a = 10 + rnd(90), b = 10 + rnd(90); ans = a + b; txt = `${a} + ${b}`; }
    else if (k === 1) { let a = 20 + rnd(80), b = 10 + rnd(a - 10); ans = a - b; txt = `${a} − ${b}`; }
    else if (k === 2) { const a = 2 + rnd(11), b = 2 + rnd(11); ans = a * b; txt = `${a} × ${b}`; }
    else if (k === 3) { const a = 2 + rnd(11), b = 2 + rnd(11); ans = a; txt = `${a * b} ÷ ${b}`; }
    else { const a = 10 + rnd(40), b = 5 + rnd(30), c = 1 + rnd(a + b - 1); ans = a + b - c; txt = `${a} + ${b} − ${c}`; }
    $('#qq').textContent = txt + ' = ?'; const box = $('#ch'); box.innerHTML = '';
    numOpts(ans, Math.max(4, Math.round(ans * 0.12))).forEach((v, i) => { const b = document.createElement('button'); b.className = 'tile'; b.textContent = v; b.style.background = COLORS[(i * 3 + 1) % 8]; box.appendChild(b);
      b.onclick = () => { if (v === ans) { score++; $('#sc').textContent = score; beep([600]); next(); } else { shakeEl(b); beep([200, 160]); } }; }); };
  next();
  const iv = setInterval(() => { t--; $('#tm').textContent = t; if (t <= 0) { clearInterval(iv);
    const nb = score > best; if (nb) localStorage.setItem('kids.best', score);
    app.innerHTML = `<h1>Time's up! ⏰</h1><div class="card"><div class="huge">${score}</div><div class="word">${nb ? 'New best score! 🏆' : 'Your best is ' + best}</div></div><div class="choices"><button class="go" id="again">Play again</button></div>`;
    $('#again').onclick = sprint; if (nb) win('New best score!'); else { beep([400, 300]); speak('Time is up!'); } } }, 1000);
  timers.push(iv);
}
function sequences() {
  clearTimers(); const k = rnd(7), s = 2 + rnd(9); let t;
  if (k === 0) { const d = 3 + rnd(10); t = Array.from({ length: 6 }, (_, i) => s + d * i); }
  else if (k === 1) { const r = pick([2, 3]); t = Array.from({ length: 6 }, (_, i) => (1 + rnd(1)) * s * r ** i); }
  else if (k === 2) { const o = rnd(8); t = Array.from({ length: 6 }, (_, i) => (i + 1 + o) ** 2); }
  else if (k === 3) { const o = rnd(5); t = Array.from({ length: 6 }, (_, i) => (i + 1 + o) * (i + 2 + o) / 2); }
  else if (k === 4) { t = [s, s + 1 + rnd(4)]; while (t.length < 6) t.push(t[t.length - 1] + t[t.length - 2]); }
  else if (k === 5) { const a = 4 + rnd(8), b = 1 + rnd(3); t = [s * 3]; while (t.length < 6) t.push(t[t.length - 1] + (t.length % 2 ? a : -b)); }
  else { const o = rnd(4); t = Array.from({ length: 6 }, (_, i) => (i + 1 + o) ** 3); }
  const ans = t[5];
  app.innerHTML = `<h1>Number sequences 🔢</h1><div class="card"><div class="items" style="min-height:0">${t.slice(0, 5).join(', ')}, <b>❓</b></div><div class="q">Find the rule. What comes next?</div></div><div class="choices" id="ch"></div>`;
  choices(ans, numOpts(ans, Math.max(3, Math.round(ans * 0.15))), '', sequences);
}
const RIDDLES = [
  ['I have keys but no locks, and a space but no room. What am I?', 'A keyboard', ['A map', 'A clock', 'A door']],
  ['A farmer has 17 sheep. All but 9 run away. How many are left?', '9', ['8', '17', '0']],
  ['What has hands but cannot clap?', 'A clock', ['A book', 'A rock', 'A spoon']],
  ['There are 3 apples and you take away 2. How many apples do you have?', '2', ['1', '3', '5']],
  ['Monday, Wednesday, Friday, ... What comes next?', 'Sunday', ['Saturday', 'Thursday', 'Tuesday']],
  ['Which is heavier: a kilogram of feathers or a kilogram of stones?', 'They weigh the same', ['The feathers', 'The stones', 'Nobody can tell']],
  ['A clock takes 5 seconds to strike 6. How long does it take to strike 12?', '11 seconds', ['10 seconds', '12 seconds', '22 seconds']],
  ['1, 4, 9, 16, ... What number is next?', '25', ['20', '24', '36']],
  ['I am an odd number. Take away one letter and I become even. What number am I?', 'Seven', ['Nine', 'Three', 'Five']],
  ['How many months of the year have 28 days?', '12', ['1', '2', '6']],
  ['Tom is taller than Sam. Sam is taller than Lee. Who is the shortest?', 'Lee', ['Tom', 'Sam', 'Cannot tell']],
  ['You are in a race and you pass the person in 2nd place. What place are you in now?', '2nd', ['1st', '3rd', '4th']],
  ['A bat and a ball cost $1.10 in total. The bat costs $1 more than the ball. How much is the ball?', '5 cents', ['10 cents', '1 cent', '15 cents']],
  ['How many faces does a cube have?', '6', ['4', '8', '12']],
  ['5 machines make 5 toys in 5 minutes. How long do 100 machines take to make 100 toys?', '5 minutes', ['100 minutes', '20 minutes', '1 minute']],
  ['A rectangle is 8 long and 3 wide. What is its perimeter?', '22', ['24', '11', '14']],
  ['Which number is the odd one out: 2, 3, 5, 9, 11?', '9', ['2', '5', '11']],
  ['A, C, E, G, ... What letter comes next?', 'I', ['H', 'J', 'K']]];
let rOrder = [], rI = 0;
function riddles() {
  clearTimers(); if (rI >= rOrder.length) { rOrder = shuffle(RIDDLES.map((_, i) => i)); rI = 0; }
  const [q, a, w] = RIDDLES[rOrder[rI++]];
  app.innerHTML = `<h1>Riddles 🕵️</h1><div class="card"><div class="txt">${q}</div></div><div class="choices" id="ch"></div>`;
  choices(a, shuffle([a, ...w]), '', riddles);
  $('#ch').querySelectorAll('.tile').forEach(b => { b.style.width = 'auto'; b.style.aspectRatio = 'auto'; b.style.padding = '14px 20px'; b.style.fontSize = 'clamp(20px,4.5vw,30px)'; });
}
function codeBreaker() {
  clearTimers(); const secret = shuffle([1, 2, 3, 4, 5, 6]).slice(0, 3); let cur = [], hist = [], over = false;
  app.innerHTML = `<h1>Code breaker 🔐</h1><div class="q" style="font-size:clamp(18px,4vw,26px)">Crack the secret 3-digit code. Digits are 1 to 6 and none repeat.<br>🟢 right digit, right place · 🟡 right digit, wrong place</div>
  <div class="card"><div class="hist" id="hist"></div><div class="say" id="cur"></div></div><div class="grid" id="cb" style="max-width:520px;margin:12px auto"></div>`;
  const draw = () => { $('#cur').textContent = over ? '' : cur.concat(Array(3 - cur.length).fill('_')).join(' ');
    $('#hist').innerHTML = hist.map((h, i) => `<div>${i + 1}. <b>${h.g.join(' ')}</b> &nbsp; ${'🟢'.repeat(h.gr)}${'🟡'.repeat(h.ye)}${h.gr + h.ye === 0 ? '⚪' : ''}</div>`).join('') || '<div>Try a guess!</div>'; };
  const add = d => { if (over || cur.includes(d) || cur.length >= 3) return; cur.push(d); beep([400 + d * 40]); draw();
    if (cur.length === 3) { const gr = cur.filter((x, i) => x === secret[i]).length, ye = cur.filter((x, i) => x !== secret[i] && secret.includes(x)).length; hist.push({ g: cur, gr, ye }); cur = [];
      if (gr === 3) { over = true; draw(); win('You cracked the code!'); timers.push(setTimeout(codeBreaker, 2600)); } else if (hist.length >= 8) { over = true; draw(); $('#cur').textContent = 'The code was ' + secret.join(' '); beep([300, 200]); speak('Good try!'); timers.push(setTimeout(codeBreaker, 3500)); } else draw(); } };
  [1, 2, 3, 4, 5, 6].forEach((d, i) => { const b = document.createElement('button'); b.className = 'tile'; b.textContent = d; b.style.background = COLORS[i % 8]; b.onclick = () => add(d); $('#cb').appendChild(b); });
  const bk = document.createElement('button'); bk.className = 'tile'; bk.textContent = '⌫'; bk.style.background = '#868e96'; bk.onclick = () => { if (!over) { cur.pop(); draw(); } }; $('#cb').appendChild(bk);
  draw();
}
function slide() {
  clearTimers(); let t = [1, 2, 3, 4, 5, 6, 7, 8, 0], z = 8, moves = 0;
  const nb = i => { const r = Math.floor(i / 3), c = i % 3, o = []; if (r > 0) o.push(i - 3); if (r < 2) o.push(i + 3); if (c > 0) o.push(i - 1); if (c < 2) o.push(i + 1); return o; };
  const solved = () => t.every((v, i) => v === (i + 1) % 9);
  do { for (let k = 0; k < 90; k++) { const n = pick(nb(z)); [t[z], t[n]] = [t[n], t[z]]; z = n; } } while (solved());
  app.innerHTML = `<h1>Slide puzzle 🧱</h1><div class="say" id="sy">Moves: 0</div><div class="q" style="font-size:clamp(18px,4vw,26px)">Put the tiles in order 1 to 8. Click a tile or use the arrow keys.</div><div class="sg" id="sg"></div>`;
  const draw = () => { $('#sg').innerHTML = ''; t.forEach((v, i) => { const b = document.createElement('button'); b.className = 'sl' + (v ? '' : ' blank'); b.textContent = v || ''; if (v) b.style.background = COLORS[v % 8]; b.onclick = () => move(i); $('#sg').appendChild(b); }); $('#sy').textContent = 'Moves: ' + moves; };
  const move = i => { if (!nb(z).includes(i)) return; [t[z], t[i]] = [t[i], t[z]]; z = i; moves++; beep([300 + moves % 8 * 40]); draw(); if (solved()) { win('You solved it!'); timers.push(setTimeout(slide, 2800)); } };
  draw();
  const key = e => { if (!$('#sg')) return removeEventListener('keydown', key);
    const r = Math.floor(z / 3), c = z % 3, d = { ArrowLeft: c < 2 ? z + 1 : -1, ArrowRight: c > 0 ? z - 1 : -1, ArrowUp: r < 2 ? z + 3 : -1, ArrowDown: r > 0 ? z - 3 : -1 }[e.key];
    if (d !== undefined) { e.preventDefault(); if (d >= 0) move(d); } };
  addEventListener('keydown', key);
}
const WORDS9 = [['ELEPHANT', '🐘 A very big animal with a trunk'], ['PLANET', '🪐 Earth and Mars are these'], ['JUNGLE', '🌴 A thick, hot forest'], ['BICYCLE', '🚲 It has two wheels and pedals'], ['RAINBOW', '🌈 Seen in the sky after rain'], ['DINOSAUR', '🦖 Lived millions of years ago'], ['VOLCANO', '🌋 A mountain that erupts'], ['PYRAMID', '🔺 Ancient tomb in Egypt'], ['ROCKET', '🚀 It flies into space'], ['PENGUIN', '🐧 A bird that cannot fly and loves ice'], ['CASTLE', '🏰 Where a king and queen live'], ['DOLPHIN', '🐬 A clever animal in the sea'], ['MAGNET', '🧲 It pulls iron towards it'], ['GALAXY', '🌌 Billions of stars together'], ['PIRATE', '🏴‍☠️ A sailor who looks for treasure'], ['CAMERA', '📷 It takes photos'], ['TELESCOPE', '🔭 It lets you see faraway stars'], ['KANGAROO', '🦘 It hops and has a pouch'], ['MOUNTAIN', '⛰️ Very high land, snow on top'], ['LIBRARY', '📚 A place full of books'], ['BUTTERFLY', '🦋 Starts as a caterpillar'], ['SUBMARINE', '🛟 A boat that goes under water'], ['HELICOPTER', '🚁 It flies with spinning blades'], ['CROCODILE', '🐊 A green reptile with big teeth'], ['SANDWICH', '🥪 Two slices of bread with filling'], ['UMBRELLA', '☂️ It keeps you dry in the rain'], ['TREASURE', '💰 Pirates bury it'], ['SKELETON', '💀 All the bones in a body'], ['LIGHTHOUSE', '🗼 It guides ships at night'], ['TORNADO', '🌪️ A spinning storm'], ['SCORPION', '🦂 It has a sting in its tail'], ['CHOCOLATE', '🍫 A sweet brown treat'], ['ASTRONAUT', '👩‍🚀 A person who travels to space'], ['GIRAFFE', '🦒 The tallest animal'], ['OCTOPUS', '🐙 Eight arms in the sea'], ['TRACTOR', '🚜 A farm vehicle'], ['ISLAND', '🏝️ Land with water all around'], ['WATERFALL', '💦 Water falling from a cliff'], ['COMPUTER', '💻 You type on it'], ['MICROSCOPE', '🔬 It makes tiny things look big'], ['SNOWMAN', '⛄ Built from snow in winter'], ['HAMBURGER', '🍔 A bun with a patty'], ['FIREFIGHTER', '🚒 Puts out fires'], ['SCOOTER', '🛴 Ride it with one foot pushing'], ['ELEVATOR', '🛗 It takes you up and down in a building'], ['STRAWBERRY', '🍓 A red fruit with seeds outside'], ['PARACHUTE', '🪂 It slows you when you jump from a plane'], ['TRUMPET', '🎺 A brass instrument you blow'], ['CACTUS', '🌵 A prickly desert plant'], ['FLAMINGO', '🦩 A pink bird on one leg'], ['TELEPHONE', '☎️ You talk to far-away friends on it'], ['SCISSORS', '✂️ You cut paper with them'], ['MERMAID', '🧜 Half girl, half fish'], ['DRAGON', '🐉 A fire-breathing creature in stories'], ['BALLOON', '🎈 Filled with air, it floats'], ['PINEAPPLE', '🍍 A spiky tropical fruit'], ['WINDMILL', '🌬️ Its blades turn in the wind'], ['SPACESHIP', '🛸 Travels between planets'], ['HEDGEHOG', '🦔 A small animal covered in spines']];
// Never repeat a question until every one has been used (the order is remembered on this device).
function fresh(key, arr) { let d; try { d = JSON.parse(localStorage.getItem('kids.deck.' + key)); } catch (e) { d = null; }
  if (!Array.isArray(d) || d.some(i => !(i < arr.length))) d = []; if (!d.length) { d = shuffle(arr.map((_, i) => i)); const last = +localStorage.getItem('kids.last.' + key); if (d[d.length - 1] === last && d.length > 1) d.unshift(d.pop()); }
  const i = d.pop(); localStorage.setItem('kids.deck.' + key, JSON.stringify(d)); localStorage.setItem('kids.last.' + key, i); return arr[i]; }
function wordScramble() { const [w, h] = fresh('scramble', WORDS9); buildWord(w, `<div class="q">${h}</div>`, false, wordScramble, 'Word scramble 🔡'); }

// ---------- keyboard for the new games ----------
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
  if (document.querySelector('#wb') && /^[a-z]$/i.test(k)) { const t = [...document.querySelectorAll('#lt .tile')].find(x => !x.disabled && x.textContent === k.toUpperCase()); if (t) t.click(); return; }
  if (document.querySelector('#cb')) { if (/^[1-6]$/.test(k)) { document.querySelectorAll('#cb .tile')[+k - 1].click(); } else if (k === 'Backspace') document.querySelectorAll('#cb .tile')[6].click(); return; }
  if (document.querySelector('#wb') && k === 'Backspace') { $('#clr').click(); return; }
  if (/^[1-4]$/.test(k) && document.querySelector('#ch .tile')) { const b = document.querySelectorAll('#ch .tile')[+k - 1]; if (b) b.click(); }
});
// ---------- "Find it!" with the microphone (ages 3-5): say the letter, or its colour ----------
const CNAMES = ['red', 'orange', 'yellow', 'green', 'blue', 'blue', 'purple', 'pink'];
const LNAMES = { A: ['a', 'ay', 'eh', 'hey'], B: ['b', 'be', 'bee'], C: ['c', 'see', 'sea'], D: ['d', 'dee'], E: ['e', 'ee'], F: ['f', 'ef', 'eff'], G: ['g', 'gee', 'jee'], H: ['h', 'aitch'], I: ['i', 'eye', 'aye'], J: ['j', 'jay'], K: ['k', 'kay', 'okay'], L: ['l', 'el', 'elle'], M: ['m', 'em'], N: ['n', 'en'], O: ['o', 'oh'], P: ['p', 'pea', 'pee'], Q: ['q', 'queue', 'cue'], R: ['r', 'are'], S: ['s', 'ess'], T: ['t', 'tea', 'tee'], U: ['u', 'you', 'ewe'], V: ['v', 'vee'], W: ['w', 'double you', 'double u'], X: ['x', 'ex'], Y: ['y', 'why', 'wye'], Z: ['z', 'zee', 'zed'] };
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, micOn = false;
function stopMic() { micOn = false; if (rec) { try { rec.abort(); } catch (e) {} rec = null; } const m = document.querySelector('#mic'); if (m) m.textContent = '🎤 Say it!'; }
{ const ct = clearTimers; clearTimers = () => { stopMic(); ct(); }; }
function find() {
  clearTimers(); const i = rnd(26); let opts = [i]; while (opts.length < 4) { const x = rnd(26); if (!opts.includes(x)) opts.push(x); }
  const L = WORDS[i][0], ci = rnd(8), cname = CNAMES[ci], picture = WORDS[i][1].toLowerCase();
  app.innerHTML = `<h1>Find it! 🔍</h1><div class="card" id="c"><div class="q">What letter is this? What colour is it?</div><div class="huge" style="color:${COLORS[ci]}">${L}</div></div>
  <div style="margin:12px"><button class="go" id="mic" style="background:#e03131;font-size:28px;padding:12px 30px">🎤 Say it!</button><div class="say" id="heard" style="font-size:22px;min-height:1.4em"></div></div><div class="choices" id="ch"></div>`;
  choices(L, shuffle(opts).map(x => WORDS[x][0]), '', find);
  const ok = alts => alts.some(t => { const w = t.replace(/[^a-z ]/g, ' ').split(/\s+/).filter(Boolean); return w.includes(cname) || w.includes(picture) || LNAMES[L].some(n => n.includes(' ') ? t.includes(n) : w.includes(n)); });
  const listen = () => {
    if (!SR) { $('#heard').textContent = 'The microphone needs Chrome or Safari. Tap the answer instead.'; return; }
    stopMic(); micOn = true; $('#mic').textContent = '🎤 Listening...'; rec = new SR(); rec.lang = 'en-US'; rec.maxAlternatives = 5; rec.interimResults = false;
    rec.onresult = e => { const alts = [...e.results[0]].map(a => a.transcript.toLowerCase().trim()); const h = $('#heard'); if (!h) return; h.textContent = 'I heard: ' + alts[0];
      if (ok(alts)) { stopMic(); win(); timers.push(setTimeout(find, 1800)); } else { beep([200, 160]); speak('Try again!'); timers.push(setTimeout(() => { if (document.querySelector('#mic')) listen(); }, 1500)); } };
    rec.onerror = e => { const h = $('#heard'); micOn = false; if (h) h.textContent = (e.error === 'not-allowed' || e.error === 'service-not-allowed') ? 'The microphone is blocked. Tap the answer instead.' : ''; const m = $('#mic'); if (m) m.textContent = '🎤 Say it!'; };
    rec.onend = () => { const m = $('#mic'); if (micOn && m && $('#heard') && !$('#heard').textContent.startsWith('I heard')) { try { rec.start(); } catch (x) {} } else if (m && !micOn) m.textContent = '🎤 Say it!'; };
    try { rec.start(); } catch (x) {} };
  $('#mic').onclick = () => micOn ? stopMic() : listen();
  $('#c').onclick = () => speak('What letter is this? What colour is it?');
  speak('What letter is this? What colour is it? Say it, or tap!');
  if (SR) timers.push(setTimeout(() => { if (document.querySelector('#mic') && !micOn) listen(); }, 3800));
}
addEventListener('keydown', e => { if ((e.key === 'm' || e.key === 'M') && document.querySelector('#mic') && !e.ctrlKey && !e.metaKey) $('#mic').click(); });

// ---- change name, and local play counters ----
(function () {
  const setT = () => { document.title = kidName + "'s Fun Zone"; }; setT();
  $('#nm').onclick = () => { const r = prompt('What is your name? (leave empty to play as Guest)', kidName); if (r === null) return; const v = r.trim().slice(0, 20) || 'Guest'; kidName = v; localStorage.setItem('kids.name', v); setT(); speak('Hi ' + v + '!'); ageMenu(); };
  const day = new Date().toISOString().slice(0, 10), key = 'kids.stats';
  const st = JSON.parse(localStorage.getItem(key) || '{"days":{}}'); const d = st.days[day] = st.days[day] || { visits: 0, plays: 0 };
  if (!sessionStorage.getItem('kids.v')) { d.visits++; sessionStorage.setItem('kids.v', 1); }
  const save = () => localStorage.setItem(key, JSON.stringify(st)); save();
  app.addEventListener('click', e => { const b = e.target.closest('.big'); if (b && band !== null) { d.plays++; save(); window.track && window.track('game/' + ((b.firstChild && b.firstChild.textContent) || '').replace(/[^\w ]/g, '').trim().slice(0, 30)); } });
  if (/[?&]stats/.test(location.search)) { const t = Object.entries(st.days).sort().reverse().slice(0, 14).map(([a, v]) => `${a}: ${v.visits} visits, ${v.plays} games`).join('<br>'); const p = document.createElement('div'); p.style.cssText = 'max-width:520px;margin:20px auto;padding:12px;background:#fff;border-radius:12px;font-size:16px'; p.innerHTML = '<b>This device only</b><br>' + t; document.body.appendChild(p); }
})();

// ---- score boards: one per game, saved on this device; the name is the player's own choice ----
(function () {
  const KEY = 'kids.board'; let cur = null;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  app.addEventListener('click', e => { const b = e.target.closest('.big'); if (b && band !== null) cur = window.curGame = ((b.firstChild && b.firstChild.textContent) || '').replace(/[^\p{L}\p{N} .'-]/gu, ' ').trim().replace(/\s+/g, ' ').slice(0, 30); });
  const w0 = win; win = function (m) { w0(m); if (!cur) return; const B = load(), g = B[cur] = B[cur] || {}; g[kidName] = (g[kidName] || 0) + 1; localStorage.setItem(KEY, JSON.stringify(B)); };
  const hb = document.createElement('button'); hb.id = 'bd'; hb.setAttribute('aria-label', 'Score boards'); hb.title = 'Score boards'; hb.textContent = '🏆'; $('#nm').before(hb);
  hb.onclick = () => { clearTimers(); const B = load(), names = Object.keys(B);
    app.innerHTML = '<h1>🏆 Score boards</h1><div class="q">Wins in each game, on this device</div><div id="bd-l"></div>';
    $('#bd-l').innerHTML = names.length ? names.map(n => `<div class="card" style="cursor:default;margin:10px auto;max-width:460px;text-align:left"><b>${n}</b>${Object.entries(B[n]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([p, s], i) => `<div>${['🥇', '🥈', '🥉', '4.', '5.'][i]} ${p.replace(/[<>&]/g, '')} — ${s} ⭐</div>`).join('')}</div>`).join('') : '<div class="card" style="cursor:default;max-width:460px;margin:10px auto">Play a game and win to get on the board!</div>'; };
})();

// ---- mistakes cost a point (ages 6 and up; never below zero; at most one point per second) ----
(function () {
  let last = 0;
  new MutationObserver(ms => { for (const m of ms) { const t = m.target; if (!(t.classList && t.classList.contains('shake')) || (m.oldValue || '').split(' ').includes('shake')) continue;
    if (band === null || band < 2 || band > 5 || Date.now() - last < 1000 || stars <= 0) continue; last = Date.now(); stars--; sessionStorage.setItem('kids.stars', stars);
    const s = $('#stars'); s.textContent = '⭐ ' + stars; s.style.transition = 'none'; s.style.background = '#ffc9c9'; setTimeout(() => { s.style.transition = 'background .6s'; s.style.background = ''; }, 60); beep([220]); } })
    .observe(app, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
})();

// ---- feedback: goes to the owner's inbox via a form service (config.js feedbackKey). Button hidden until that is set; ?feedback previews it. ----
(function () {
  const F = (window.CONFIG || {}).feedbackKey, preview = /[?&]feedback/.test(location.search);
  if (!F && !preview) return;
  const fb = document.createElement('button'); fb.id = 'fb'; fb.title = 'Send feedback'; fb.setAttribute('aria-label', 'Send feedback'); fb.textContent = '💬'; $('#nm').before(fb);
  const st = document.createElement('style'); st.textContent = '#fb-box{position:fixed;inset:0;background:#0007;display:flex;align-items:center;justify-content:center;z-index:50;padding:12px}#fb-box>div{background:#fff;border-radius:20px;padding:18px;max-width:440px;width:100%;font-size:18px}#fb-box textarea,#fb-box select{width:100%;font:inherit;font-size:18px;margin:6px 0;padding:8px;border-radius:10px;border:2px solid #ccc;box-sizing:border-box}#fb-box button{font:inherit;font-size:18px;border:0;border-radius:14px;padding:10px 18px;margin:4px 6px 0 0;cursor:pointer;background:#5f7dff;color:#fff}#fb-box button.x{background:#868e96}'; document.head.appendChild(st);
  fb.onclick = () => { if ($('#fb-box')) return; const game = window.curGame || 'No game open'; const bx = document.createElement('div'); bx.id = 'fb-box';
    bx.innerHTML = `<div role="dialog" aria-label="Feedback"><b>💬 Tell us what you think</b><div style="color:#555;font-size:15px">About: ${game.replace(/[<>&]/g, '')}</div>
      <textarea id="fb-m" rows="4" maxlength="500" placeholder="Write anything: a problem, an idea, or what you love. Please do not share personal information (names, emails, phone numbers)."></textarea>
      <button id="fb-s">Send</button><button class="x" id="fb-c">Close</button><div id="fb-r" style="margin-top:8px"></div></div>`;
    document.body.appendChild(bx); const close = () => bx.remove(); $('#fb-c').onclick = close; bx.onclick = e => { if (e.target === bx) close(); }; $('#fb-m').focus();
    bx.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') close(); }, true);
    $('#fb-s').onclick = async () => { const m = $('#fb-m').value.trim(); if (!m) { $('#fb-r').textContent = 'Please write a few words first.'; return; }
      const info = `${game} | section ${band === null ? '-' : band} | ${innerWidth}x${innerHeight} | ${(navigator.userAgent.match(/(Chrome|Firefox|Safari)\/[\d.]+/) || [''])[0]}`;
      if (!F) { $('#fb-r').textContent = 'Preview only: nothing was sent (feedback is not switched on yet).'; return; }
      try { const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: F, subject: 'Fun Zone feedback: ' + game + '', from_name: 'Fun Zone', message: m + '\n\n' + info }) });
        if (!r.ok) throw 0; $('#fb-r').textContent = '✅ Thank you! We got it.'; $('#fb-m').value = ''; setTimeout(close, 1800);
      } catch (e) { $('#fb-r').textContent = 'Could not send. Please try again later.'; } }; };
})();

// ---- share button: phone share sheet, or copy the link ----
(function () {
  const b = document.createElement('button'); b.id = 'sh'; b.title = 'Share with friends'; b.setAttribute('aria-label', 'Share with friends'); b.textContent = '📤'; $('#nm').before(b);
  b.onclick = async () => { const url = location.origin + '/kids/?ref=share', data = { title: 'Fun Zone', text: 'Free games for every age, 0 to 99. No login!', url };
    try { if (navigator.share) { await navigator.share(data); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); } catch (e) { prompt('Copy this link:', url); return; }
    const t = document.createElement('div'); t.textContent = '✅ Link copied! Paste it to your friends.'; t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#333;color:#fff;padding:12px 20px;border-radius:30px;z-index:70;font-size:18px'; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); };
})();
ageMenu();
