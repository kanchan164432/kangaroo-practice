// Shared Auto mode helper (adult plays with a child: tap Auto and the game plays itself). Used by many games via window.KAuto.make
window.KAuto = window.KAuto || { make(o) {
  const host = typeof o.host === 'string' ? document.querySelector(o.host) : o.host; if (!host) return null;
  window.KAutoUsed = false; window.curGameAuto = false;
  const w = document.createElement('div'); w.style.cssText = 'text-align:center;margin:8px 0';
  const b = document.createElement('button'); b.type = 'button'; b.className = 'pill'; b.id = o.id || 'kauto'; b.setAttribute('aria-pressed', 'false');
  b.title = 'Let the game play for you'; b.textContent = '\u26a1 Auto: off'; b.style.minHeight = '44px'; w.appendChild(b);
  if (o.before && host.querySelector(o.before)) host.insertBefore(w, host.querySelector(o.before)); else host.appendChild(w);
  let on = false, t = 0;
  const upd = () => { b.textContent = on ? '\u26a1 Auto: ON (tap to stop)' : '\u26a1 Auto: off'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.style.background = on ? '#fff3bf' : ''; };
  const stop = () => { on = false; clearTimeout(t); upd(); };
  const tick = () => {
    clearTimeout(t); if (!on) return;
    if (!b.isConnected || (o.alive && !o.alive())) { stop(); return; }
    let r; try { r = o.step(); } catch (e) { console.error(e); r = 'stop'; }
    if (r === 'stop') { stop(); return; }
    if (r) { window.KAutoUsed = true; window.curGameAuto = true; }
    t = setTimeout(tick, o.ms || 700);
  };
  b.onclick = () => { on = !on; upd(); if (on) { clearTimeout(t); t = setTimeout(tick, 300); } else clearTimeout(t); };
  return { stop, el: b, isOn: () => on };
} };
// Kids Fun Zone: band 0 (ages 0-2, 4 games) and extra games for band 1 (ages 3-5, 5 games). Prefix: ka-
(function () {
  const CN = [['red', '#ff6b6b'], ['orange', '#ff9f43'], ['yellow', '#feca57'], ['green', '#1dd1a1'], ['blue', '#5f7dff'], ['purple', '#c56cf0'], ['pink', '#ff6fb5']];
  const NOTES = [262, 294, 330, 349, 392, 440, 494, 523];

  function css() {
    if (document.getElementById('ka-style')) return;
    const s = document.createElement('style'); s.id = 'ka-style';
    s.textContent = `
.ka-sky,.ka-stage{position:relative;height:min(62vh,480px);margin-top:10px;border-radius:30px;overflow:hidden}
.ka-sky{background:linear-gradient(#8fd3ff,#e8f8ff)}
.ka-stage{display:flex;align-items:center;justify-content:center;background:#e7f5ff;cursor:pointer;transition:background .2s}
.ka-bub{position:absolute;bottom:-140px;border-radius:50%;border:3px solid #fffa;cursor:pointer;padding:0;animation:ka-up 6s linear forwards}
.ka-sp{position:absolute;font-size:44px;pointer-events:none;animation:ka-spark .6s forwards}
.ka-sh{font-size:clamp(130px,44vw,300px);line-height:1;color:#fff;text-shadow:0 8px 0 #0003}
.ka-an{font-size:clamp(100px,34vw,240px);line-height:1}
.ka-cover{position:absolute;inset:0;border:0;font:inherit;font-size:clamp(110px,38vw,260px);cursor:pointer;transition:transform .5s,opacity .5s}
.ka-away{transform:translateY(-110%);opacity:0;pointer-events:none}
.ka-bounce{animation:ka-boing .5s}
.ka-bl{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:14px}
.ka-blob{width:clamp(90px,36vw,170px);aspect-ratio:1;border:0;border-radius:50%;box-shadow:inset -10px -10px 0 #0002,0 8px 0 #0003;cursor:pointer}
.ka-blob.bn{animation:ka-boing .4s}
.ka-shp{width:clamp(130px,38vw,200px);height:clamp(130px,38vw,200px)}
.ka-w .choices .tile{width:auto;aspect-ratio:auto;padding:16px 20px;font-size:clamp(22px,6vw,34px)}
.ka-pw{margin-top:10px}
#ka-cv{width:100%;height:min(48vh,400px);background:#fff;border-radius:24px;box-shadow:0 6px 0 #0002;touch-action:none;cursor:crosshair;display:block}
.ka-pal{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:12px}
.ka-pal button{width:clamp(44px,11vw,60px);height:clamp(44px,11vw,60px);border-radius:50%;border:4px solid #fff;box-shadow:0 4px 0 #0003;cursor:pointer;font-size:26px;padding:0;background:#fff}
.ka-pal button.on{outline:5px solid #33316b;outline-offset:2px}
.ka-keys{display:flex;gap:6px;margin-top:12px}
.ka-key{flex:1;min-width:0;height:clamp(150px,34vh,240px);border:0;border-radius:0 0 18px 18px;color:#fff;font:inherit;font-weight:700;font-size:clamp(14px,3.6vw,26px);box-shadow:0 6px 0 #0003;cursor:pointer;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding:0 0 10px}
.ka-key small{opacity:.85;font-size:.7em}
.ka-key.on{filter:brightness(1.35);transform:translateY(6px) scale(1.04);box-shadow:0 0 0 #0003}
.ka-two{display:flex;gap:12px;margin-top:12px}
.ka-grp{flex:1;min-width:0;background:#fff;border:6px solid #c56cf0;border-radius:30px;padding:10px;font:inherit;font-size:clamp(26px,7vw,44px);line-height:1.2;min-height:150px;cursor:pointer;box-shadow:0 8px 0 #0002}
.ka-grp:nth-child(2){border-color:#1dd1a1}
.ka-grp:active{transform:translateY(5px)}
@keyframes ka-up{to{transform:translateY(var(--ka-h,-600px))}}
@keyframes ka-spark{to{transform:scale(2.4) rotate(40deg);opacity:0}}
@keyframes ka-boing{0%{transform:scale(.2)}60%{transform:scale(1.25)}100%{transform:scale(1)}}`;
    document.head.appendChild(s);
  }

  // One keydown listener at a time; it removes itself when the game's root is no longer on screen.
  let curH = null;
  function onKey(rootId, fn) {
    if (curH) removeEventListener('keydown', curH);
    const h = e => {
      if (!document.getElementById(rootId)) { removeEventListener('keydown', h); if (curH === h) curH = null; return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      fn(e);
    };
    curH = h; addEventListener('keydown', h);
  }
  const isSpace = e => e.key === ' ' || e.code === 'Space';
  const digit = (e, n) => /^[1-9]$/.test(e.key) && +e.key <= n ? +e.key - 1 : -1;
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const bump = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); later(() => el.classList.remove(cls), 600); };

  // ================= BAND 0 =================
  function bubbles() {
    clearTimers(); css(); let pops = 0;
    app.innerHTML = `<h1>Bubbles 🫧</h1><div class="ka-sky" id="ka-root"></div><div class="q">Tap the bubbles! Or press any key.</div>`;
    const sky = $('#ka-root');
    const spawn = () => {
      if (!document.getElementById('ka-root')) return;
      if (sky.querySelectorAll('.ka-bub').length > 9) return;
      const b = document.createElement('button'), s = 70 + rnd(60);
      b.className = 'ka-bub'; b.setAttribute('aria-label', 'bubble');
      b.style.cssText = `width:${s}px;height:${s}px;left:${rnd(80)}%;background:radial-gradient(circle at 30% 30%,#fffc,${pick(COLORS)});animation-duration:${4 + rnd(4)}s`;
      b.style.setProperty('--ka-h', -(sky.clientHeight + 170) + 'px');
      b.onclick = () => popIt(b); b.addEventListener('animationend', () => b.remove()); sky.appendChild(b);
    };
    const popIt = b => {
      if (b.dataset.p) return; b.dataset.p = 1;
      const r = b.getBoundingClientRect(), sr = sky.getBoundingClientRect();
      for (let k = 0; k < 3; k++) { const p = document.createElement('span'); p.className = 'ka-sp'; p.textContent = pick(['✨', '💥', '⭐']);
        p.style.left = (r.left - sr.left + rnd(Math.max(1, r.width - 30))) + 'px'; p.style.top = (r.top - sr.top + rnd(Math.max(1, r.height - 30))) + 'px'; sky.appendChild(p); later(() => p.remove(), 700); }
      b.remove(); beep([400 + rnd(600)]); pops++;
      if (pops % 10 === 0) win('Pop pop pop!'); else if (pops % 3 === 0) speak('Pop!');
    };
    for (let i = 0; i < 5; i++) spawn();
    timers.push(setInterval(spawn, 900));
    onKey('ka-root', () => { const bs = [...sky.querySelectorAll('.ka-bub')].filter(x => !x.dataset.p); if (bs.length) popIt(pick(bs)); else spawn(); });
    speak('Pop the bubbles!');
  }

  function bash() {
    clearTimers(); css(); let n = 0;
    const FACES = ['🐶', '🐱', '🦁', '🐸', '🐵', '🦄', '🐙', '🦋', '🐞', '🐢', '🚗', '🚀', '⭐', '🌈', '🍎', '🍓', '🎈', '🎁', '🌻', '🍦'];
    const GLY = [['●', 'Circle'], ['■', 'Square'], ['▲', 'Triangle'], ['★', 'Star'], ['♥', 'Heart'], ['◆', 'Diamond']];
    app.innerHTML = `<h1>Bash the keys 🎹</h1><div class="ka-stage" id="ka-root"><div class="ka-sh" id="ka-sh">🎹</div></div><div class="q">Press any key! Or tap anywhere.</div>`;
    const stage = $('#ka-root'), sh = $('#ka-sh');
    const hit = () => {
      stage.style.background = `linear-gradient(${rnd(360)}deg,${pick(COLORS)},${pick(COLORS)},${pick(COLORS)})`;
      let say = '';
      if (Math.random() < 0.55) sh.textContent = pick(FACES); else { const g = pick(GLY); sh.textContent = g[0]; say = g[1]; }
      bump(sh, 'ka-bounce'); beep([NOTES[rnd(8)]]); n++;
      if (n % 15 === 0) win('Wow! You are a star!'); else if (say && Math.random() < 0.4) speak(say);
    };
    stage.onclick = hit; onKey('ka-root', hit); speak('Press any key!');
  }

  function peek() {
    clearTimers(); css(); let n = 0, open = false, a;
    const PK = [['🐮', 'Moo!'], ['🐶', 'Woof woof!'], ['🐱', 'Meow!'], ['🐷', 'Oink oink!'], ['🐑', 'Baa baa!'], ['🐸', 'Ribbit!'], ['🦆', 'Quack quack!'], ['🦁', 'Roar!'], ['🐴', 'Neigh!'], ['🐔', 'Cluck cluck!']];
    const COV = ['☁️', '🖐️', '🚪', '🧺', '🌳'];
    app.innerHTML = `<h1>Peekaboo 🙈</h1><div class="ka-stage" id="ka-root" style="cursor:default"><div class="ka-an" id="ka-an"></div><button class="ka-cover" id="ka-cov" aria-label="Peek"></button></div><div class="q">Tap to peek! Or press SPACE.</div>`;
    const an = $('#ka-an'), cov = $('#ka-cov');
    const hide = () => { a = pick(PK); an.textContent = a[0]; cov.textContent = pick(COV); cov.style.background = pick(COLORS); cov.classList.remove('ka-away'); an.classList.remove('ka-bounce'); open = false; };
    const show = () => {
      if (open) return; open = true; cov.classList.add('ka-away'); an.classList.add('ka-bounce'); beep([500, 700]); speak(a[1]);
      if (++n % 5 === 0) later(() => win('Peekaboo!'), 1500);
      later(hide, 4500);
    };
    an.onclick = () => { if (open) { beep([600]); speak(a[1]); } };
    cov.onclick = show; hide(); onKey('ka-root', show); speak('Where is the animal? Tap to peek!');
  }

  function colours0() {
    clearTimers(); css(); let taps = 0;
    const set = shuffle(CN).slice(0, 4);
    app.innerHTML = `<h1>Colours 🌈</h1><div class="ka-bl" id="ka-root">${set.map(c => `<button class="ka-blob" style="background:${c[1]}" aria-label="${c[0]}"></button>`).join('')}</div><div class="q">Tap a colour! Or press any key.</div>`;
    const bs = [...app.querySelectorAll('.ka-blob')];
    const tap = i => { bump(bs[i], 'bn'); beep([300 + i * 110]); speak(set[i][0] + '!'); if (++taps % 6 === 0) later(() => win('Lovely colours!'), 1000); };
    bs.forEach((b, i) => b.onclick = () => tap(i));
    onKey('ka-root', e => { const d = digit(e, 4); tap(d >= 0 ? d : rnd(4)); });
    speak('Tap a colour!');
  }

  // ================= BAND 1 =================
  function colours1() {
    clearTimers(); css();
    app.innerHTML = `<h1>Colours 🔴</h1><div class="say" id="ka-root"></div><div class="ka-bl" id="ka-bl"></div><div class="q">Tap the right colour! (keys 1 2 3 4)</div>`;
    let lock = false, target, bs, opts;
    const round = () => {
      lock = false; const n = 3 + rnd(2); opts = shuffle(CN).slice(0, n); target = pick(opts);
      $('#ka-root').textContent = `Tap the ${target[0]} one!`;
      $('#ka-bl').innerHTML = opts.map(c => `<button class="ka-blob" style="background:${c[1]}" aria-label="${c[0]}"></button>`).join('');
      bs = [...app.querySelectorAll('.ka-blob')]; bs.forEach((b, i) => b.onclick = () => choose(i));
      speak(`Tap the ${target[0]} one!`);
    };
    const choose = i => {
      if (lock) return;
      if (opts[i] === target) { lock = true; bump(bs[i], 'bn'); win(`Yes! ${target[0]}!`); later(round, 2500); }
      else { shakeEl(bs[i]); beep([200, 160]); speak(`That is ${opts[i][0]}. Try again!`); }
    };
    round();
    onKey('ka-root', e => { const d = digit(e, opts.length); if (d >= 0) choose(d); else if (isSpace(e)) speak(`Tap the ${target[0]} one!`); });
  }

  const SHP = {
    Circle: '<circle cx="50" cy="50" r="44"/>', Square: '<rect x="12" y="12" width="76" height="76"/>', Rectangle: '<rect x="4" y="24" width="92" height="52"/>',
    Triangle: '<polygon points="50,8 94,88 6,88"/>', Star: '<polygon points="50,5 61,38 96,38 68,58 79,92 50,71 21,92 32,58 4,38 39,38"/>',
    Heart: '<path d="M50 88 C10 56 6 30 26 20 C40 14 50 24 50 32 C50 24 60 14 74 20 C94 30 90 56 50 88Z"/>'
  };
  function shapes() {
    clearTimers(); css();
    const names = Object.keys(SHP), name = pick(names), opts = [name], qt = `Which one is the ${name.toLowerCase()}?`;
    while (opts.length < 3) { const x = pick(names); if (!opts.includes(x)) opts.push(x); }
    app.innerHTML = `<div class="ka-w"><h1>Shapes 🔷</h1><div class="card" id="ka-root"><svg class="ka-shp" viewBox="0 0 100 100" fill="${pick(COLORS)}">${SHP[name]}</svg><div class="q">${qt}</div></div><div class="choices" id="ch"></div></div>`;
    choices(name, shuffle(opts), '', shapes);
    $('#ka-root').onclick = () => speak(qt); speak(qt);
    onKey('ka-root', e => { if (isSpace(e)) speak(qt); });
  }

  function paint() {
    clearTimers(); css(); let col = COLORS[0], strokes = 0, drawing = false, last = null;
    app.innerHTML = `<h1>Paint 🎨</h1><div class="ka-pw" id="ka-root"><canvas id="ka-cv"></canvas></div><div class="ka-pal">${COLORS.map((c, i) => `<button style="background:${c}" data-c="${i}" aria-label="colour ${i + 1}"></button>`).join('')}<button id="ka-er" aria-label="Erase all">🗑️</button></div><div class="q">Draw with your finger or mouse! Keys 1-8 = colours, SPACE = next colour.</div>`;
    const cv = $('#ka-cv'); cv.width = cv.clientWidth || 600; cv.height = cv.clientHeight || 360;
    const g = cv.getContext('2d'); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 18;
    const clear = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); }; clear();
    const pal = [...app.querySelectorAll('[data-c]')];
    const setCol = i => { i = (i + 8) % 8; col = COLORS[i]; pal.forEach((b, k) => b.classList.toggle('on', k === i)); beep([300 + i * 60]); };
    pal.forEach((b, i) => b.onclick = () => setCol(i)); pal[0].classList.add('on');
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    const line = (a, b) => { g.strokeStyle = col; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
    cv.onpointerdown = e => { drawing = true; last = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (x) {} line(last, last); };
    cv.onpointermove = e => { if (!drawing) return; const p = pos(e); line(last, p); last = p; };
    const end = () => { if (!drawing) return; drawing = false; if (++strokes % 15 === 0) win('Beautiful!'); };
    cv.onpointerup = cv.onpointercancel = end;
    $('#ka-er').onclick = () => { clear(); beep([300, 200]); speak('All clean!'); };
    onKey('ka-root', e => {
      const d = /^[1-8]$/.test(e.key) ? +e.key - 1 : -1;
      if (d >= 0) setCol(d); else if (isSpace(e)) setCol(COLORS.indexOf(col) + 1); else if (e.key === 'Backspace' || e.key === 'Delete') $('#ka-er').click();
    });
    speak('Draw a picture!');
  }

  function piano() {
    clearTimers(); css(); let presses = 0, song = [];
    const NM = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'], KEYS = 'ASDFGHJK';
    const TW = [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0, 4, 4, 3, 3, 2, 2, 1, 4, 4, 3, 3, 2, 2, 1, 0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0];
    app.innerHTML = `<h1>Piano 🎹</h1><div class="ka-keys" id="ka-root">${NM.map((n, i) => `<button class="ka-key" style="background:${COLORS[i]}" aria-label="${n}">${n}<small>${KEYS[i]}</small></button>`).join('')}</div>
    <div class="choices"><button class="go" style="background:#5f7dff;font-size:clamp(22px,6vw,34px);padding:14px 30px" id="ka-song">🎵 Play a song</button></div><div class="q">Tap the keys or press A S D F G H J K</div>`;
    const ks = [...app.querySelectorAll('.ka-key')];
    const light = i => { beep([NOTES[i]]); ks[i].classList.add('on'); later(() => ks[i].classList.remove('on'), 220); };
    const play = i => { light(i); if (++presses % 20 === 0) later(() => win('You can play the piano!'), 400); };
    ks.forEach((b, i) => b.onclick = () => play(i));
    const playSong = () => { song.forEach(clearTimeout); song = TW.map((n, k) => setTimeout(() => { if (document.getElementById('ka-root')) light(n); }, 300 + k * 480)); timers.push(...song); };
    $('#ka-song').onclick = playSong;
    onKey('ka-root', e => { const i = e.key.length === 1 ? KEYS.indexOf(e.key.toUpperCase()) : -1; if (i >= 0) play(i); else if (isSpace(e)) playSong(); });
    speak('Play the piano!');
  }

  function moreless() {
    clearTimers(); css(); moreless.k = !moreless.k;
    const E = ['🍎', '⭐', '🐟', '🎈', '🍪', '🐱', '🚗', '🌸'], more = moreless.k, ea = pick(E); let eb; do { eb = pick(E); } while (eb === ea);
    const MX = [5, 9, 14][window.KLevel ? KLevel.get('More or less') : 1], a = 1 + rnd(MX); let b; do { b = 1 + rnd(MX); } while (b === a);
    const right = more ? (a > b ? 0 : 1) : (a < b ? 0 : 1), word = more ? 'MORE' : 'FEWER'; let lock = false;
    app.innerHTML = `<h1>More or less ⚖️</h1>${window.KLevel ? KLevel.html('More or less', ['Easy: up to 5', 'Medium: up to 9', 'Hard: up to 14']) : ''}<div class="say" id="ka-root">Which has ${word}?</div><div class="ka-two">
    <button class="ka-grp">${ea.repeat(a)}</button><button class="ka-grp">${eb.repeat(b)}</button></div><div class="q">Tap a group (keys ⬅️ ➡️ or 1 2)</div>`;
    const gs = [...app.querySelectorAll('.ka-grp')]; if (window.KLevel) KLevel.wire(app, 'More or less', moreless);
    const choose = i => {
      if (lock) return;
      if (i === right) { lock = true; win(`Yes! ${right === 0 ? a : b} is ${more ? 'more' : 'fewer'}!`); later(moreless, 2500); }
      else { shakeEl(gs[i]); beep([200, 160]); speak('Try again!'); }
    };
    gs.forEach((g, i) => g.onclick = () => choose(i));
    onKey('ka-root', e => { if (e.key === 'ArrowLeft' || e.key === '1') choose(0); else if (e.key === 'ArrowRight' || e.key === '2') choose(1); else if (isSpace(e)) speak(`Which has ${word.toLowerCase()}?`); });
    speak(`Which has ${word.toLowerCase()}?`);
  }

  const reg = (band, list) => { (window.KG = window.KG || {})[band] = ((window.KG || {})[band] || []).concat(list); };
  reg(0, [
    ['🫧', 'Bubbles', 'Pop the bubbles', '#48a9e6', bubbles],
    ['🎹', 'Bash the keys', 'Press any key!', '#e8590c', bash],
    ['🙈', 'Peekaboo', 'Who is hiding?', '#12b886', peek],
    ['🌈', 'Colours', 'Tap a colour', '#c56cf0', colours0],
  ]);
  reg(1, [
    ['🔴', 'Colours', 'Tap the red one!', '#e03131', colours1],
    ['🔷', 'Shapes', 'Which is the circle?', '#1971c2', shapes],
    ['🎨', 'Paint', 'Draw and colour', '#f08c00', paint],
    ['🎹', 'Piano', 'Play the keys', '#9c36b5', piano],
    ['⚖️', 'More or less', 'Which has more?', '#2f9e44', moreless],
  ]);
})();
