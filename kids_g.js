// Kids Fun Zone: 3 games for band 0 (ages 0-2) and 5 for band 1 (ages 3-5). Prefix: kg-
(function () {
  function css() {
    if (document.getElementById('kg-style')) return;
    const s = document.createElement('style'); s.id = 'kg-style';
    s.textContent = `
.kg-row{display:flex;flex-wrap:wrap;gap:14px;justify-content:center;margin-top:14px}
.kg-row .tile{width:clamp(120px,40vw,230px);font-size:clamp(50px,16vw,110px)}
.kg-hit{animation:kg-boom .25s}
@keyframes kg-boom{50%{transform:scale(1.22) rotate(-4deg)}}
.kg-tank{position:relative;height:min(62vh,480px);margin-top:10px;border-radius:30px;overflow:hidden;background:linear-gradient(#7fdcff,#1c7ed6)}
.kg-fish{position:absolute;left:-25%;border:0;background:none;cursor:pointer;font-size:clamp(70px,18vw,130px);line-height:1;padding:0;animation:kg-swim 12s linear infinite}
@keyframes kg-swim{to{left:105%}}
.kg-b{position:absolute;border-radius:50%;border:3px solid #fff;background:#fff5;pointer-events:none;animation:kg-rise 2s ease-out forwards}
@keyframes kg-rise{to{transform:translateY(-300px);opacity:0}}
.kg-lamp{font-size:clamp(60px,20vw,120px)}
.kg-off{filter:grayscale(1) brightness(.5)}
.kg-card{background:#5f7dff;font-size:clamp(50px,14vw,90px)}
.kg-card.kg-up{background:#fff;color:#000;box-shadow:0 6px 0 #0003,inset 0 0 0 6px #5f7dff}
.kg-card.kg-ok{background:#d3f9d8;box-shadow:0 6px 0 #0003,inset 0 0 0 6px #1dd1a1}
.kg-mem{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;max-width:520px;margin:14px auto}
.kg-mem .tile{width:100%}
.kg-shadow{font-size:clamp(100px,30vw,200px);line-height:1;filter:brightness(0) opacity(.8)}
.kg-sky{position:relative;height:min(62vh,480px);margin-top:10px;border-radius:30px;overflow:hidden;background:linear-gradient(#0b1d51,#3b2a7a);cursor:pointer;touch-action:manipulation}
.kg-p{position:absolute;width:12px;height:12px;border-radius:50%;pointer-events:none;animation:kg-burst 1.1s ease-out forwards}
@keyframes kg-burst{to{transform:translate(var(--dx),var(--dy));opacity:0}}
.kg-lg{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;max-width:520px;margin:14px auto}
.kg-l{font:inherit;font-size:clamp(34px,10vw,64px);font-weight:700;border:0;border-radius:20px;padding:10px 0;color:#fff;box-shadow:0 6px 0 #0003;cursor:pointer}
.kg-l.kg-ok{background:#1dd1a1!important;opacity:.6}`;
    document.head.appendChild(s);
  }
  // One window keydown listener per game; removes itself when the game's root is gone.
  function onKey(rootId, fn) {
    const h = e => { if (!document.getElementById(rootId)) return removeEventListener('keydown', h); if (e.ctrlKey || e.metaKey || e.altKey) return; fn(e); };
    addEventListener('keydown', h);
  }
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const NOTE = [262, 330, 392, 523, 587, 659, 784];

  // ---------- band 0 ----------
  function drum() {
    clearTimers(); css(); let hits = 0;
    const D = [['🥁', '#ff6b6b', 160], ['🪘', '#ff9f43', 220], ['🔔', '#feca57', 880], ['🎵', '#1dd1a1', 440]];
    app.innerHTML = `<h1>Baby drum 🥁</h1><div class="kg-row" id="kg-d">${D.map((d, i) => `<button class="tile" data-k="${i}" style="background:${d[1]}">${d[0]}</button>`).join('')}</div>`;
    const hit = i => { const b = $('#kg-d').children[i]; b.classList.remove('kg-hit'); void b.offsetWidth; b.classList.add('kg-hit'); beep([D[i][2]]); if (++hits % 12 === 0) win(); };
    [...$('#kg-d').children].forEach((b, i) => b.onclick = () => hit(i));
    onKey('kg-d', e => { if (e.key.length === 1) hit(e.key.charCodeAt(0) % 4); });
  }
  function fish() {
    clearTimers(); css();
    const F = ['🐠', '🐟', '🐡', '🐬', '🦈', '🐙'];
    app.innerHTML = `<h1>Fish tank 🐠</h1><div class="kg-tank" id="kg-t">${F.map((f, i) => `<button class="kg-fish" style="top:${6 + i * 14}%;animation-duration:${9 + i * 2}s;animation-delay:-${i * 3}s">${f}</button>`).join('')}</div>`;
    const blow = f => { const r = f.getBoundingClientRect(), t = $('#kg-t').getBoundingClientRect(); beep([NOTE[rnd(7)]]);
      for (let k = 0; k < 4; k++) { const b = document.createElement('span'), z = 14 + rnd(26); b.className = 'kg-b'; b.style.cssText = `width:${z}px;height:${z}px;left:${r.left - t.left + r.width / 2 + rnd(30) - 15}px;top:${r.top - t.top + rnd(30)}px;animation-delay:${k * .12}s`; $('#kg-t').appendChild(b); setTimeout(() => b.remove(), 2400); } };
    $('#kg-t').querySelectorAll('.kg-fish').forEach(f => f.onclick = () => blow(f));
    onKey('kg-t', e => { if (e.key.length === 1) blow(pick([...$('#kg-t').querySelectorAll('.kg-fish')])); });
  }
  function lights() {
    clearTimers(); css(); const on = [0, 0, 0, 0, 0, 0].map(() => false); let lock = false;
    app.innerHTML = `<h1>Lights 💡</h1><div class="kg-row" id="kg-li">${on.map((l, i) => `<button class="tile kg-lamp kg-off" data-k="${i}" style="background:${COLORS[i]}">💡</button>`).join('')}</div>`;
    const set = i => { if (lock) return; on[i] = !on[i]; $('#kg-li').children[i].classList.toggle('kg-off', !on[i]); beep([NOTE[i]]);
      if (on.every(Boolean)) { lock = true; win(); later(() => { on.fill(false); [...$('#kg-li').children].forEach(x => x.classList.add('kg-off')); lock = false; }, 2500); } };
    [...$('#kg-li').children].forEach((b, i) => b.onclick = () => set(i));
    onKey('kg-li', e => { if (e.key.length !== 1) return; if (/^[1-6]$/.test(e.key)) return set(+e.key - 1);
      const off = on.map((v, i) => v ? -1 : i).filter(i => i >= 0); set(off.length ? pick(off) : rnd(6)); });
  }

  // ---------- band 1 ----------
  function memory() {
    clearTimers(); css();
    const LV = window.KLevel ? KLevel.get('Memory') : 0, NP = [3, 4, 6][LV];
    const A = ['🐶', '🐱', '🐮', '🐷', '🐸', '🦁', '🐵', '🐰', '🐼', '🦆'], deck = shuffle(shuffle(A).slice(0, NP).flatMap(a => [a, a]));
    let open = [], done = 0, lock = false;
    app.innerHTML = `<h1>Memory 🧠</h1>${window.KLevel ? KLevel.html('Memory', ['Easy: 3 pairs', 'Medium: 4 pairs', 'Hard: 6 pairs']) : ''}<div class="q">Find the matching pairs! Tap a card or press 1 to 9.</div><div class="kg-mem" id="kg-m" style="grid-template-columns:repeat(${NP === 3 ? 3 : 4},1fr)">${deck.map((a, i) => `<button class="tile kg-card" data-k="${i}">❓</button>`).join('')}</div>`;
    const bs = [...$('#kg-m').children];
    const flip = i => { if (lock || open.includes(i) || bs[i].classList.contains('kg-ok')) return;
      bs[i].textContent = deck[i]; bs[i].classList.add('kg-up'); beep([400 + i * 50]); open.push(i);
      if (open.length < 2) return; const [x, y] = open;
      if (deck[x] === deck[y]) { [x, y].forEach(j => { bs[j].classList.add('kg-ok'); bs[j].classList.remove('kg-up'); }); open = []; if (++done === NP) { win('You found them all!'); later(memory, 2500); } else beep([523, 784]); }
      else { lock = true; later(() => { [x, y].forEach(j => { bs[j].textContent = '❓'; bs[j].classList.remove('kg-up'); }); open = []; lock = false; }, 1000); } };
    bs.forEach((b, i) => b.onclick = () => flip(i));
    if (window.KLevel) KLevel.wire(app, 'Memory', memory);
    onKey('kg-m', e => { if (/^[1-9]$/.test(e.key) && +e.key <= deck.length) flip(+e.key - 1); });
  }
  function feed() {
    clearTimers(); css();
    const P = [['monkey', '🐵', '🍌'], ['rabbit', '🐰', '🥕'], ['dog', '🐶', '🦴'], ['cat', '🐱', '🐟'], ['bee', '🐝', '🌸'], ['mouse', '🐭', '🧀'], ['bear', '🐻', '🍯'], ['cow', '🐮', '🌽']];
    const [name, em, food] = pick(P), opts = shuffle([food].concat(shuffle(P.map(p => p[2]).filter(f => f !== food)).slice(0, 3)));
    app.innerHTML = `<h1>Feed me! 😋</h1><div class="card" id="kg-f"><div class="huge">${em}</div><div class="q">The ${name} is hungry! What does it eat?</div></div><div class="choices" id="ch"></div>`;
    choices(food, opts, '', feed); speak('The ' + name + ' is hungry! Feed it!');
  }
  function shadow() {
    clearTimers(); css();
    const E = ['🐘', '🦒', '🐢', '🦋', '🐟', '🐸', '🐧', '🦆', '🚗', '🚀', '🍎', '⭐', '🐌', '🦀', '🐙'], a = pick(E), opts = shuffle([a].concat(shuffle(E.filter(x => x !== a)).slice(0, 3)));
    app.innerHTML = `<h1>Match the shadow 🌑</h1><div class="card" id="kg-s"><div class="kg-shadow">${a}</div><div class="q">Whose shadow is this?</div></div><div class="choices" id="ch"></div>`;
    choices(a, opts, '', shadow); speak('Whose shadow is this?');
  }
  function fireworks() {
    clearTimers(); css(); let n = 0;
    app.innerHTML = `<h1>Fireworks 🎆</h1><div class="q" id="kg-n">Tap the sky or press any key! 0 / 8</div><div class="kg-sky" id="kg-fw"></div>`;
    const sky = $('#kg-fw');
    const boom = (fx, fy) => { const w = sky.clientWidth, h = sky.clientHeight, x = fx * w, y = fy * h, col = pick(COLORS); beep([NOTE[rnd(7)], NOTE[rnd(7)] * 2]);
      for (let k = 0; k < 16; k++) { const p = document.createElement('span'), a = k / 16 * 6.283, d = 50 + rnd(50); p.className = 'kg-p'; p.style.cssText = `left:${x}px;top:${y}px;background:${k % 3 ? col : '#fff'};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`; sky.appendChild(p); setTimeout(() => p.remove(), 1200); }
      n++; $('#kg-n').textContent = `Tap the sky or press any key! ${n % 8} / 8`; if (n % 8 === 0) win('Beautiful fireworks!'); };
    sky.onclick = e => { const r = sky.getBoundingClientRect(); boom((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
    onKey('kg-fw', e => { if (e.key.length === 1) boom(.1 + Math.random() * .8, .15 + Math.random() * .5); });
  }
  function hunt() {
    clearTimers(); css();
    const LV = window.KLevel ? KLevel.get('Letter hunt') : 1, NT = [2, 3, 5][LV], TOT = [8, 12, 16][LV];
    const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), T = pick(AZ), cells = shuffle(Array(NT).fill(T).concat(shuffle(AZ.filter(x => x !== T)).slice(0, TOT - NT))); let found = 0;
    app.innerHTML = `<h1>Letter hunt 🔎</h1>${window.KLevel ? KLevel.html('Letter hunt', ['Easy: 2 to find', 'Medium: 3 to find', 'Hard: 5 to find']) : ''}<div class="q">Find all ${NT} letters <b style="color:#e03131;font-size:1.4em">${T}</b>. Tap them or press ${T} on the keyboard.</div><div class="kg-lg" id="kg-h">${cells.map((c, i) => `<button class="kg-l" data-k="${i}" style="background:${COLORS[i % 8]}">${c}</button>`).join('')}</div>`;
    const bs = [...$('#kg-h').children]; if (window.KLevel) KLevel.wire(app, 'Letter hunt', hunt);
    const got = b => { if (b.classList.contains('kg-ok')) return; b.classList.add('kg-ok'); beep([500 + found * 120]); if (++found === NT) { win('You found them all!'); later(hunt, 2500); } };
    bs.forEach(b => b.onclick = () => b.textContent === T ? got(b) : (shakeEl(b), beep([200, 160])));
    onKey('kg-h', e => { if (e.key.length === 1 && e.key.toUpperCase() === T) { const b = bs.find(x => x.textContent === T && !x.classList.contains('kg-ok')); if (b) got(b); } });
    speak('Find the letter ' + T);
  }

  (window.KG = window.KG || {})[0] = ((window.KG || {})[0] || []).concat([
    ['🥁', 'Baby drum', 'Bang bang bang!', '#e8590c', drum],
    ['🐠', 'Fish tank', 'Tap a fish, get bubbles', '#1c7ed6', fish],
    ['💡', 'Lights', 'Turn on all the lamps', '#f59f00', lights],
  ]);
  (window.KG = window.KG || {})[1] = ((window.KG || {})[1] || []).concat([
    ['🧠', 'Memory', 'Find the matching pairs', '#7048e8', memory],
    ['😋', 'Feed me', 'Who eats what?', '#2f9e44', feed],
    ['🌑', 'Match the shadow', 'Whose shadow is it?', '#495057', shadow],
    ['🎆', 'Fireworks', 'Tap or press any key', '#364fc7', fireworks],
    ['🔎', 'Letter hunt', 'Find the hidden letters', '#d6336c', hunt],
  ]);
})();
