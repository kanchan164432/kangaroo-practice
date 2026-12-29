// Roller coaster for ages 3-5 (band 1). Registers into window.KG[1].
(function () {
  const ANIMALS = ['🐶', '🐱', '🐮', '🐷', '🐸', '🦁', '🐵', '🐼'];
  function coaster() {
    clearTimers(); let riders = shuffle(ANIMALS).slice(0, 2), running = false, boost = 0;
    app.innerHTML = `<h1>Roller coaster 🎢</h1><div class="say" id="kf-sy">Pick your riders, then press GO!</div>
    <div class="card" style="cursor:default"><svg id="kf-svg" viewBox="0 0 700 260" style="width:100%;height:auto">
      <rect width="700" height="260" fill="#cdeeff" rx="20"/><circle cx="640" cy="40" r="26" fill="#ffd43b"/>
      <path id="kf-p" d="M10,215 C80,215 100,40 180,40 S270,225 340,225 S440,70 510,70 S600,205 690,190" fill="none" stroke="#8b5a2b" stroke-width="10" stroke-linecap="round"/>
      <path d="M10,215 C80,215 100,40 180,40 S270,225 340,225 S440,70 510,70 S600,205 690,190" fill="none" stroke="#e03131" stroke-width="3" stroke-dasharray="2 14"/>
      <g id="kf-c"><text id="kf-r" text-anchor="middle" font-size="30" y="-26"></text><text text-anchor="middle" font-size="46">🚃</text></g></svg></div>
    <div class="grid" id="kf-g" style="max-width:520px;margin:10px auto"></div><button class="go" id="kf-go">GO! 🎢 (SPACE)</button>`;
    const path = $('#kf-p'), L = path.getTotalLength(), cart = $('#kf-c'), sy = $('#kf-sy'), top = 40;
    const place = s => { const a = path.getPointAtLength(s), b = path.getPointAtLength(Math.min(L, s + 2)); cart.setAttribute('transform', `translate(${a.x},${a.y - 14}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI})`); return a; };
    const showR = () => { $('#kf-r').textContent = riders.join(''); }; place(0); showR();
    const g = $('#kf-g'); ANIMALS.forEach((a, i) => { const b = document.createElement('button'); b.className = 'tile'; b.textContent = a; b.style.background = COLORS[i % 8]; b.style.fontSize = '36px';
      b.onclick = () => { if (running) return; riders = riders.includes(a) ? riders.filter(x => x !== a) : riders.concat(a).slice(-3); showR(); beep([500 + i * 40]); }; g.appendChild(b); });
    const go = () => { if (running) { boost = 1; beep([900]); return; } running = true; let s = 0, down = false, tick = 0; sy.textContent = 'Here we go! Press SPACE for extra speed!'; speak('Here we go!');
      const iv = setInterval(() => { const p = place(s), sp = (50 + 1.05 * (p.y - top)) * (1 + boost * 0.7); boost = Math.max(0, boost - 0.04); s += sp * 0.03; tick++;
        if (tick % 5 === 0) beep([300 + (p.y - top) * 2.5]);
        if (sp > 190 && !down) { down = true; speak('Wheee!'); sy.textContent = 'Wheeeee! 🎉'; } if (sp < 120) down = false;
        if (s >= L) { clearInterval(iv); running = false; place(L); win('Wheee! What a ride!'); sy.textContent = 'Again? Press GO!'; $('#kf-go').textContent = 'AGAIN! 🎢 (SPACE)'; timers.push(setTimeout(() => place(0), 1500)); } }, 30);
      timers.push(iv); };
    $('#kf-go').onclick = go;
    const key = e => { if (!$('#kf-go')) return removeEventListener('keydown', key); if (e.key === ' ' || e.code === 'Space') go(); };
    addEventListener('keydown', key);
    speak('Pick your riders, then press go!');
  }

  // Rocket launch for ages 3-5.
  function rocket() {
    clearTimers(); let pilot = '🐱', phase = 0, alt = 0, vel = 0, stars = [];
    const PILOTS = ['🐶', '🐱', '🐸', '🐼', '🦁'], SKY = ['#1c2d5a', '#2b3a8a', '#4c2a85', '#0b1033'];
    app.innerHTML = `<h1>Rocket 🚀</h1><div class="say" id="kr-sy">Pick a pilot, then press SPACE to launch!</div>
    <div class="card" style="cursor:default;padding:0;overflow:hidden"><div id="kr-sky" style="position:relative;height:340px;background:linear-gradient(#0b1033,#2b3a8a);overflow:hidden">
      <div id="kr-moon" style="position:absolute;top:8px;left:50%;transform:translateX(-50%);font-size:60px">🌕</div>
      <div id="kr-st"></div>
      <div id="kr-r" style="position:absolute;bottom:0;left:50%;transform:translateX(-50%);font-size:64px;text-align:center;line-height:1">🚀<div id="kr-f" style="font-size:30px;height:0;overflow:hidden">🔥</div></div>
      <div id="kr-n" style="position:absolute;top:40%;width:100%;text-align:center;font-size:90px;color:#fff;font-weight:bold"></div>
    </div></div>
    <div class="grid" id="kr-g" style="max-width:520px;margin:10px auto"></div><button class="go" id="kr-go">LAUNCH! 🚀 (SPACE)</button>`;
    const sy = $('#kr-sy'), R = $('#kr-r'), F = $('#kr-f'), N = $('#kr-n'), ST = $('#kr-st');
    const draw = () => { R.style.bottom = (alt * 2.1) + 'px'; F.style.height = vel > 0.2 ? '30px' : '0'; R.firstChild.textContent = '🚀'; $('#kr-sky').style.background = `linear-gradient(${SKY[3]},${SKY[Math.min(2, Math.floor(alt / 34))]})`; };
    for (let i = 0; i < 14; i++) { const s = document.createElement('span'); s.textContent = pick(['⭐', '✨', '🪐', '☄️', '🛰️']); s.style.cssText = `position:absolute;left:${rnd(5, 90)}%;top:${rnd(0, 300)}px;font-size:${rnd(14, 28)}px;opacity:.9`; s.dataset.y = parseFloat(s.style.top); ST.appendChild(s); stars.push(s); }
    const g = $('#kr-g'); PILOTS.forEach((a, i) => { const b = document.createElement('button'); b.className = 'tile'; b.textContent = a; b.style.background = COLORS[i % 8]; b.style.fontSize = '34px';
      b.onclick = () => { if (phase) return; pilot = a; sy.textContent = a + ' is the pilot! Press SPACE to launch!'; beep([500 + i * 60]); }; g.appendChild(b); });
    const start = () => { phase = 1; let n = 3; N.textContent = n; speak('3'); beep([400]);
      const cd = setInterval(() => { n--; if (n > 0) { N.textContent = n; speak(String(n)); beep([400 + (3 - n) * 100]); } else { clearInterval(cd); N.textContent = '🚀'; speak('Blast off!'); beep([800, 1000]); phase = 2; vel = 1; sy.textContent = pilot + ' Keep pressing SPACE to fly higher!'; setTimeout(() => N.textContent = '', 700); fly(); } }, 900);
      timers.push(cd); };
    const fly = () => { const iv = setInterval(() => { vel = Math.max(0, vel - 0.05); alt += vel * 1.2; if (alt > 0) vel = Math.max(0, vel); if (vel < 0.05 && alt > 0) { alt = Math.max(0, alt - 0.7); }
        stars.forEach(s => { const y = (parseFloat(s.dataset.y) + alt * 1.6) % 330; s.style.top = y + 'px'; });
        draw(); if (alt > 0 && alt % 7 < 0.3) beep([300 + alt * 4]);
        if (alt >= 152) { clearInterval(iv); phase = 3; alt = 152; vel = 0; draw(); win('You reached the moon! 🌕'); sy.textContent = 'You are on the Moon! Again? Press SPACE!'; $('#kr-go').textContent = 'AGAIN! 🚀 (SPACE)'; timers.push(setTimeout(() => { phase = 0; alt = 0; draw(); }, 2500)); } else if (alt <= 0 && phase === 2) { clearInterval(iv); phase = 0; alt = 0; draw(); sy.textContent = 'Back home! Press SPACE to launch again!'; } }, 30);
      timers.push(iv); };
    const go = () => { if (phase === 0) start(); else if (phase === 2) { vel = Math.min(2.2, vel + 0.9); beep([700 + alt * 3]); } };
    $('#kr-go').onclick = go;
    const key = e => { if (!$('#kr-go')) return removeEventListener('keydown', key); if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); go(); } };
    addEventListener('keydown', key);
    draw(); speak('Pick a pilot, then press space to launch!');
  }
  (window.KG = window.KG || {})[1] = ((window.KG || {})[1] || []).concat([['🎢', 'Roller coaster', 'Pick riders and whoosh!', '#e8590c', coaster], ['🚀', 'Rocket', 'Blast off to the moon!', '#364fc7', rocket]]);
})();
