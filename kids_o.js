// Kids Fun Zone: band 0 (ages 0-2), 7 more games. Prefix: ko-
(function () {
  const BAND = 0;
  const NOTES = [262, 294, 330, 392, 440, 523, 587, 659];
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  function css() {
    if (document.getElementById('ko-style')) return;
    const s = document.createElement('style'); s.id = 'ko-style';
    s.textContent = `
.ko-st{position:relative;height:min(62vh,480px);margin-top:10px;border-radius:30px;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.ko-bal{position:absolute;bottom:-30%;border:0;padding:0;border-radius:50% 50% 46% 46%;box-shadow:inset -10px -10px 0 #0002;cursor:pointer;animation:ko-up 7s linear forwards}
.ko-bal:after{content:'';position:absolute;left:50%;top:100%;width:3px;height:40px;background:#fff9}
.ko-sp{position:absolute;font-size:48px;pointer-events:none;animation:ko-pop .7s forwards}
.ko-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:12px}
.ko-an{border:0;border-radius:28px;font:inherit;font-size:clamp(60px,20vw,130px);line-height:1;padding:14px 0;cursor:pointer;box-shadow:0 8px 0 #0003}
.ko-an small{display:block;font-size:clamp(16px,4vw,26px);font-weight:700;color:#fff;margin-top:4px}
.ko-wig{animation:ko-wig .6s}
.ko-chuff{animation:ko-chuff .4s}
.ko-shp{position:absolute;left:50%;top:50%;width:min(60vw,300px);height:min(60vw,300px);margin:calc(min(60vw,300px) / -2) 0 0 calc(min(60vw,300px) / -2);border:0;padding:0;cursor:pointer;transition:background .3s}
.ko-dance{animation:ko-dance .9s}
.ko-cl{position:absolute;top:6%;border:0;background:none;font-size:clamp(80px,26vw,170px);line-height:1;padding:0;cursor:pointer}
.ko-dr{position:absolute;font-size:30px;pointer-events:none;animation:ko-fall 1.3s ease-in forwards}
.ko-rb{position:absolute;left:50%;bottom:4%;font-size:clamp(150px,60vw,380px);line-height:1;transform:translateX(-50%);animation:ko-pop2 .8s;pointer-events:none}
.ko-tr{position:absolute;bottom:14%;font-size:clamp(80px,26vw,170px);line-height:1;transition:left .5s ease-out;transform:scaleX(-1)}
.ko-rail{position:absolute;left:0;right:0;bottom:8%;height:10px;background:#7a5230;border-radius:6px}
.ko-fl{position:absolute;font-size:clamp(50px,14vw,90px);line-height:1;transform:translate(-50%,-50%);pointer-events:none;animation:ko-grow .6s}
.ko-star{position:absolute;font-size:clamp(34px,10vw,64px);line-height:1;transform:translate(-50%,-50%);pointer-events:none;animation:ko-tw 1.2s infinite alternate}
@keyframes ko-chuff{0%,100%{transform:scaleX(-1) translateY(0)}30%{transform:scaleX(-1) translateY(-14px) rotate(4deg)}60%{transform:scaleX(-1) translateY(0) rotate(-3deg)}}
@keyframes ko-up{to{transform:translateY(var(--ko-h,-600px))}}
@keyframes ko-pop{from{transform:scale(.3);opacity:1}to{transform:scale(1.8);opacity:0}}
@keyframes ko-wig{0%,100%{transform:rotate(0)}20%{transform:rotate(-14deg) scale(1.1)}40%{transform:rotate(12deg) scale(1.1)}60%{transform:rotate(-9deg)}80%{transform:rotate(6deg)}}
@keyframes ko-dance{0%{transform:rotate(0) scale(1)}25%{transform:rotate(-25deg) scale(1.2)}50%{transform:rotate(25deg) scale(.85)}75%{transform:rotate(-12deg) scale(1.15)}100%{transform:rotate(0) scale(1)}}
@keyframes ko-fall{from{transform:translateY(0);opacity:1}to{transform:translateY(var(--ko-h,300px));opacity:.2}}
@keyframes ko-pop2{from{transform:translateX(-50%) scale(.2);opacity:0}to{transform:translateX(-50%) scale(1);opacity:1}}
@keyframes ko-grow{from{transform:translate(-50%,-50%) scale(0) rotate(-40deg)}to{transform:translate(-50%,-50%) scale(1) rotate(0)}}
@keyframes ko-tw{from{opacity:.45;transform:translate(-50%,-50%) scale(.8)}to{opacity:1;transform:translate(-50%,-50%) scale(1.15)}}`;
    document.head.appendChild(s);
  }
  // Any key (not arrows/Tab/Escape/modifiers) calls fn. Removes itself when the game root is gone.
  function anyKey(root, fn) {
    const h = e => {
      if (!root.isConnected) return removeEventListener('keydown', h);
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.key.length > 1 && e.key !== 'Enter') return;
      const A = document.activeElement;
      if ((e.key === 'Enter' || e.key === ' ') && A && A !== document.body && app.contains(A) && A.tagName === 'BUTTON') return;
      fn(e);
    };
    addEventListener('keydown', h);
  }
  // Calls win(msg) once every n taps.
  const counter = (n, msg) => { let c = 0; return () => { if (++c >= n) { c = 0; later(() => win(msg), 400); return true; } return false; }; };
  const shell = (title, hint, bg, extra) => { clearTimers(); css(); app.innerHTML = `<h1>${title}</h1><div class="ko-st" id="ko-root" style="background:${bg}">${extra || ''}</div><div class="q">${hint}</div>`; return $('#ko-root'); };
  const bump = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const spark = (st, e, x, y) => { const s = document.createElement('span'); s.className = 'ko-sp'; s.textContent = e; s.style.left = x + 'px'; s.style.top = y + 'px'; st.appendChild(s); later(() => s.remove(), 800); };

  // 1. Balloon float
  function balloons() {
    const st = shell('Balloon float 🎈', 'Tap the balloons! Or press any key.', 'linear-gradient(#a5d8ff,#e7f5ff)');
    const goal = counter(8, 'Pop pop pop!');
    const pop = b => {
      if (b.dataset.p) return; b.dataset.p = 1;
      spark(st, '💥', b.offsetLeft + b.offsetWidth / 2 - 24, b.getBoundingClientRect().top - st.getBoundingClientRect().top);
      beep([300 + rnd(500)]); b.remove(); goal();
    };
    const spawn = () => {
      if (!st.isConnected || st.querySelectorAll('.ko-bal').length > 6) return;
      const b = document.createElement('button'), w = 80 + rnd(40);
      b.className = 'ko-bal'; b.setAttribute('aria-label', 'balloon');
      b.style.cssText = `width:${w}px;height:${w * 1.2}px;left:${rnd(78)}%;background:${pick(COLORS)};animation-duration:${5 + rnd(3)}s`;
      b.style.setProperty('--ko-h', -(st.clientHeight * 1.5 + 100) + 'px');
      b.onclick = () => pop(b); b.addEventListener('animationend', () => b.remove()); st.appendChild(b);
    };
    spawn(); timers.push(setInterval(spawn, 900));
    anyKey(st, () => { const b = st.querySelector('.ko-bal'); if (b) pop(b); else spawn(); });
  }

  // 2. Farm friends
  const ANIMALS = [['🐶', 'Woof!', 200], ['🐱', 'Meow!', 700], ['🐮', 'Moo!', 150], ['🐷', 'Oink!', 260], ['🐑', 'Baa!', 330], ['🐸', 'Ribbit!', 120], ['🐥', 'Cheep!', 900], ['🦆', 'Quack!', 500], ['🐴', 'Neigh!', 600]];
  function animals() {
    clearTimers(); css();
    const six = shuffle(ANIMALS).slice(0, 6), goal = counter(6, 'What a noisy farm!'); let next = 0;
    app.innerHTML = `<h1>Farm friends 🐶</h1><div class="ko-grid" id="ko-root">${six.map((a, i) => `<button class="ko-an" data-k="${i}" style="background:${COLORS[(i * 3 + 1) % 8]}" aria-label="${a[1]}">${a[0]}<small>${a[1]}</small></button>`).join('')}</div><div class="q">Tap an animal to hear it! Or press any key.</div>`;
    const go = i => { const b = app.querySelectorAll('.ko-an')[i], a = six[i]; bump(b, 'ko-wig'); beep([a[2], a[2] * 1.2, a[2]]); speak(a[1]); goal(); };
    app.querySelectorAll('.ko-an').forEach((b, i) => b.onclick = () => go(i));
    anyKey($('#ko-root'), () => { go(next); next = (next + 1) % 6; });
  }

  // 3. Shape dance
  const SHAPES = ['circle(50%)', 'inset(5%)', 'polygon(50% 3%,98% 95%,2% 95%)', 'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)', 'polygon(50% 0,100% 50%,50% 100%,0 50%)', 'polygon(25% 5%,75% 5%,100% 50%,75% 95%,25% 95%,0 50%)'];
  function shapes() {
    const st = shell('Shape dance 🔷', 'Tap the shape to make it dance! Or press any key.', '#fff3bf', '<button class="ko-shp" id="ko-sh" aria-label="shape"></button>');
    const sh = $('#ko-sh'), goal = counter(6, 'Look at them dance!'); let i = 0;
    const set = () => { sh.style.clipPath = SHAPES[i % SHAPES.length]; sh.style.background = COLORS[(i * 3) % 8]; };
    const go = () => { i++; set(); bump(sh, 'ko-dance'); beep([NOTES[i % 8], NOTES[(i + 2) % 8]]); goal(); };
    set(); sh.onclick = go; anyKey(st, go);
  }

  // 4. Rain and rainbow
  function rain() {
    const st = shell('Rain and rainbow ☁️', 'Tap a cloud to make rain! Or press any key.', 'linear-gradient(#74c0fc,#d0ebff)', [8, 38, 68].map((l, i) => `<button class="ko-cl" data-c="${i}" style="left:${l}%" aria-label="cloud">☁️</button>`).join(''));
    let n = 0, busy = false;
    const go = c => {
      if (busy) return; n++; bump(c, 'ko-wig'); beep([NOTES[n % 8] * 2]);
      const h = st.clientHeight - c.offsetHeight - 60;
      for (let k = 0; k < 14; k++) { const d = document.createElement('span'); d.className = 'ko-dr'; d.textContent = '💧'; d.style.cssText = `left:${c.offsetLeft + rnd(c.offsetWidth - 20)}px;top:${c.offsetHeight + 20}px;animation-delay:${rnd(60) / 100}s`; d.style.setProperty('--ko-h', h + 'px'); st.appendChild(d); later(() => d.remove(), 2200); }
      if (n >= 3) { busy = true; const r = document.createElement('div'); r.className = 'ko-rb'; r.textContent = '🌈'; st.appendChild(r); win('A rainbow!'); later(() => { r.remove(); n = 0; busy = false; }, 2600); }
    };
    st.querySelectorAll('.ko-cl').forEach(c => c.onclick = () => go(c));
    anyKey(st, () => go(pick([...st.querySelectorAll('.ko-cl')])));
  }

  // 5. Little train
  function train() {
    const st = shell('Little train 🚂', 'Press any key or tap to chuff! Make the train go.', 'linear-gradient(#b2f2bb,#ebfbee)', '<div class="ko-rail"></div><div class="ko-tr" id="ko-tr">🚂</div>');
    const tr = $('#ko-tr'); let n = 0, busy = false; tr.style.left = '2%';
    const go = () => {
      if (busy) return; n++; beep([140, 110]); if (n % 2) speak('Choo choo!');
      const p = document.createElement('span'); p.className = 'ko-sp'; p.textContent = '☁️'; p.style.left = (tr.offsetLeft + tr.offsetWidth * .6) + 'px'; p.style.top = (tr.offsetTop - 20) + 'px'; st.appendChild(p); later(() => p.remove(), 800);
      bump(tr, 'ko-chuff'); tr.style.left = (2 + n * 11) + '%';
      if (n >= 6) { busy = true; win('Choo choo! Toot toot!'); later(() => { tr.style.left = '110%'; }, 700); later(() => { tr.style.transition = 'none'; tr.style.left = '-40%'; void tr.offsetWidth; tr.style.transition = ''; tr.style.left = '2%'; n = 0; busy = false; }, 2600); }
    };
    st.onclick = go; anyKey(st, go);
  }

  // 6. Flower garden
  function flowers() {
    const st = shell('Flower garden 🌸', 'Tap the garden to grow flowers! Or press any key.', 'linear-gradient(#a5d8ff 0,#d0ebff 40%,#8ce99a 40%,#51cf66)');
    let n = 0, busy = false;
    const plant = (x, y) => {
      if (busy) return; n++;
      const f = document.createElement('span'); f.className = 'ko-fl'; f.textContent = pick(['🌸', '🌼', '🌻', '🌷', '🌺', '🌹']); f.style.left = x + 'px'; f.style.top = y + 'px'; st.appendChild(f);
      beep([NOTES[n % 8] * 2]);
      if (n >= 8) { busy = true; win('So many flowers!'); later(() => { st.querySelectorAll('.ko-fl').forEach(e => e.remove()); n = 0; busy = false; }, 2600); }
    };
    st.onclick = e => { const r = st.getBoundingClientRect(); plant(e.clientX - r.left, e.clientY - r.top); };
    anyKey(st, () => plant(40 + rnd(Math.max(1, st.clientWidth - 80)), st.clientHeight * .4 + rnd(st.clientHeight * .5)));
  }

  // 7. Moon and stars
  function stars() {
    const st = shell('Moon and stars 🌙', 'Tap the sky to make stars twinkle! Or press any key.', 'linear-gradient(#1b1b4b,#3b3b8f)', '<span style="position:absolute;right:8%;top:6%;font-size:clamp(70px,20vw,130px);line-height:1;pointer-events:none">🌙</span>');
    let n = 0, busy = false;
    const add = (x, y) => {
      if (busy) return; n++;
      const s = document.createElement('span'); s.className = 'ko-star'; s.textContent = pick(['⭐', '🌟', '✨']); s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.animationDelay = rnd(50) / 100 + 's'; st.appendChild(s);
      beep([NOTES[Math.min(7, Math.floor(x / st.clientWidth * 8))] * 2]);
      if (n >= 10) { busy = true; win('Twinkle twinkle!'); later(() => { st.querySelectorAll('.ko-star').forEach(e => e.remove()); n = 0; busy = false; }, 2600); }
    };
    st.onclick = e => { const r = st.getBoundingClientRect(); add(e.clientX - r.left, e.clientY - r.top); };
    anyKey(st, () => add(30 + rnd(Math.max(1, st.clientWidth - 60)), 30 + rnd(Math.max(1, st.clientHeight - 60))));
  }

  (window.KG = window.KG || {})[BAND] = ((window.KG || {})[BAND] || []).concat([
    ['🎈', 'Balloon float', 'Pop the balloons', '#4dabf7', balloons],
    ['🐶', 'Farm friends', 'Hear the animals', '#ff922b', animals],
    ['🔷', 'Shape dance', 'Make shapes dance', '#f59f00', shapes],
    ['🌈', 'Rain and rainbow', 'Rain makes rainbows', '#339af0', rain],
    ['🚂', 'Little train', 'Choo choo!', '#40c057', train],
    ['🌸', 'Flower garden', 'Grow flowers', '#f06595', flowers],
    ['🌙', 'Moon and stars', 'Twinkle twinkle', '#4c4cb5', stars],
  ]);
})();
