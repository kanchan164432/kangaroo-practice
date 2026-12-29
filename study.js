/* Study & Learning: flash cards (Leitner) and graded quizzes. Progress only in localStorage kc.study.* */
(function () {
  'use strict';
  var D = window.KC_STUDY;
  var SUBJ = [['maths', '🔢 Maths'], ['science', '🔬 Science'], ['geography', '🌍 Geography'], ['english', '📖 English']];
  var $ = function (id) { return document.getElementById(id); };
  var LS = {
    get: function (k) { try { return JSON.parse(localStorage.getItem('kc.study.' + k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('kc.study.' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function show(id) { ['home', 'deckview', 'quizview', 'cert'].forEach(function (s) { $(s).classList.toggle('hid', s !== id); }); document.body.classList.remove('pc'); window.scrollTo(0, 0); }

  /* ---------- landing ---------- */
  function renderHome() {
    var dh = $('decks'); dh.textContent = '';
    var groups = [], by = {};
    D.decks.forEach(function (d) { if (!by[d.group]) { by[d.group] = []; groups.push(d.group); } by[d.group].push(d); });
    groups.forEach(function (g) {
      dh.appendChild(el('h3', 'grp', g));
      var box = el('div', g === 'Times tables' ? 'row' : 'stk');
      by[g].forEach(function (d) {
        var a = el('a', g === 'Times tables' ? 'pill' : 'btn alt', g === 'Times tables' ? (d.short === 'Mixed' ? 'Mixed' : '× ' + d.short) : d.emoji + ' ' + d.name);
        a.href = '#deck/' + d.id;
        
        var pr = progress(d); if (pr.m > 0 && g !== 'Times tables') a.textContent += ' (' + pr.m + '/' + d.cards.length + ')';
        box.appendChild(a);
      });
      dh.appendChild(box);
    });
    var gp = $('gradepick'); gp.textContent = '';
    for (var g = 1; g <= 8; g++) {
      var b = el('button', 'pill' + (g === grade ? ' on' : ''), 'Grade ' + g); b.type = 'button'; b.setAttribute('aria-pressed', g === grade);
      b.onclick = (function (n) { return function () { grade = n; LS.set('grade', n); renderHome(); }; })(g);
      gp.appendChild(b);
    }
    var sp = $('subjpick'); sp.textContent = '';
    SUBJ.forEach(function (s) {
      var a = el('a', 'btn', s[1] + ', grade ' + grade); a.href = '#quiz/' + s[0] + '/' + grade;
      var best = LS.get('best.' + s[0] + '.' + grade); if (best != null) a.textContent += ' (best ' + best + '/10)';
      sp.appendChild(a);
    });
  }

  /* ---------- flash cards ---------- */
  var deck, state, cur, flipped, last, shuffleOn = LS.get('shuffle') !== false, grade = LS.get('grade') || 3;
  function loadState(d) {
    var s = LS.get('leitner.' + d.id) || {}, o = {};
    d.cards.forEach(function (c, i) { var b = s[i]; o[i] = (b === 2 || b === 3) ? b : 1; });
    return o;
  }
  function progress(d) {
    var s = LS.get('leitner.' + d.id) || {}, c = [0, 0, 0, 0];
    d.cards.forEach(function (x, i) { var b = (s[i] === 2 || s[i] === 3) ? s[i] : 1; c[b]++; });
    return { b1: c[1], b2: c[2], b3: c[3], m: c[3] };
  }
  function openDeck(id) {
    deck = D.decks.filter(function (d) { return d.id === id; })[0];
    if (!deck) { location.hash = ''; return; }
    state = loadState(deck); last = -1; seq = -1;
    show('deckview');
    $('dtitle').textContent = deck.emoji + ' ' + deck.name;
    $('dhint').textContent = deck.frontHint || 'Tap the card to flip it.';
    $('bspeak').classList.toggle('hid', !(deck.speak && 'speechSynthesis' in window));
    next();
    document.title = deck.name + ' flash cards | Kangaroo Corner';
  }

  /* ---------- stars, clap and "Good job" for right answers (stars shared with the Fun Zone, this device only) ---------- */
  var clapCtx;
  function clap() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC || LS.get('mute') === true) return;
      clapCtx = clapCtx || new AC(); var ac = clapCtx;
      [0, 0.13, 0.26].forEach(function (dt) {
        var len = Math.floor(ac.sampleRate * 0.08), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
        var src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
        f.type = 'bandpass'; f.frequency.value = 1800; g.gain.value = 0.7; src.buffer = buf;
        src.connect(f); f.connect(g); g.connect(ac.destination); src.start(ac.currentTime + dt);
      });
    } catch (e) { /* ignore */ }
  }
  function reward() {
    try {
      var KEY = 'kids.starlog', L = { all: {}, days: {} };
      try { var v = JSON.parse(localStorage.getItem(KEY)); if (v && v.days) L = v; } catch (e) { /* new */ }
      var n = new Date(), p = function (x) { return String(x).padStart(2, '0'); }, d = n.getFullYear() + '-' + p(n.getMonth() + 1) + '-' + p(n.getDate());
      L.days[d] = L.days[d] || {}; L.days[d].study = (+L.days[d].study || 0) + 1; L.all.study = (+L.all.study || 0) + 1;
      localStorage.setItem(KEY, JSON.stringify(L));
      var tot = 0; for (var k in L.all) tot += +L.all[k] || 0;
      var t = document.getElementById('goodjob');
      if (!t) { t = el('div'); t.id = 'goodjob'; t.setAttribute('role', 'status'); t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#fff3bf;border:3px solid #f59f00;border-radius:30px;padding:10px 20px;font-weight:800;font-size:1.2rem;box-shadow:0 6px 18px #0004;z-index:50;pointer-events:none;transition:opacity .4s'; document.body.appendChild(t); }
      var msgs = ['Good job!', 'Well done!', 'Great work!', 'Super!', 'Brilliant!'];
      t.textContent = '👏 ' + msgs[Math.floor(Math.random() * msgs.length)] + '  ⭐ +1  (🌟 ' + tot + ')'; t.style.opacity = 1;
      clearTimeout(t._h); t._h = setTimeout(function () { t.style.opacity = 0; }, 1400);
    } catch (e) { /* ignore */ }
    clap();
  }
  var seq = -1, optMode = LS.get('opts');
  function useOpts() { return deck && deck.group !== 'Times tables' && deck.cards.length >= 4 && optMode !== false; }
  function drawOpts() {
    var box = $('opts'), on = useOpts(), c = deck.cards[cur];
    box.textContent = ''; box.classList.toggle('hid', !on); $('fcb').classList.toggle('hid', on);
    $('bmode').textContent = on ? '✋ Switch to flip cards' : '🔘 Switch to choosing answers';
    $('bmode').classList.toggle('hid', deck.group === 'Times tables' || deck.cards.length < 4);
    if (!on) return;
    var pool = [], seen = {}, i; seen[c[1]] = 1;
    var idx = deck.cards.map(function (x, k) { return k; }).sort(function () { return Math.random() - 0.5; });
    for (i = 0; i < idx.length && pool.length < 3; i++) { var a = deck.cards[idx[i]][1]; if (!seen[a]) { seen[a] = 1; pool.push(a); } }
    pool.push(c[1]); pool.sort(function () { return Math.random() - 0.5; });
    var done = false;
    pool.forEach(function (t) {
      var b = el('button', null, t); b.type = 'button';
      b.addEventListener('click', function () {
        if (done) return; done = true;
        var ok = t === c[1]; b.className = ok ? 'right' : 'wrong';
        if (!ok) [].forEach.call(box.children, function (x) { if (x.textContent === c[1]) x.className = 'right'; });
        setTimeout(function () { answer(ok); }, ok ? 700 : 1500);
      });
      box.appendChild(b);
    });
  }
  function pickNext() {
    var n = deck.cards.length, i;
    if (!shuffleOn) { seq = (seq + 1) % n; return seq; }
    var w = [], tot = 0;
    for (i = 0; i < n; i++) { var x = i === last && n > 1 ? 0 : ({ 1: 6, 2: 3, 3: 1 })[state[i]]; w.push(x); tot += x; }
    var r = Math.random() * tot;
    for (i = 0; i < n; i++) { r -= w[i]; if (r < 0) return i; }
    return n - 1;
  }
  function next() {
    cur = pickNext();
    flipped = false; draw(); drawOpts(); stats();
  }
  function draw() {
    var c = deck.cards[cur], b = $('card');
    b.textContent = '';
    b.className = 'fc' + (flipped ? ' back' : '');
    b.appendChild(document.createTextNode(flipped ? c[1] : c[0]));
    b.appendChild(el('small', null, flipped ? 'Tap to see the front' : 'Tap to flip'));
    b.setAttribute('aria-label', (flipped ? 'Answer: ' : 'Question: ') + (flipped ? c[1] : c[0]) + '. Press space to flip.');
  }
  function stats() {
    var p = progress(deck), n = deck.cards.length;
    var bar = $('dbar'); bar.textContent = '';
    [['b3', p.b3], ['b2', p.b2], ['b1', p.b1]].forEach(function (x) { var i = el('i', x[0]); i.style.width = (100 * x[1] / n) + '%'; bar.appendChild(i); });
    $('dstats').textContent = 'Mastered (box 3): ' + p.b3 + '   Learning (box 2): ' + p.b2 + '   New or missed (box 1): ' + p.b1 + '   Total: ' + n;
    bar.setAttribute('aria-label', p.b3 + ' of ' + n + ' mastered');
    $('bshuf').textContent = '🔀 Shuffle: ' + (shuffleOn ? 'on' : 'off');
  }
  function answer(knew) {
    if (!deck) return;
    if (knew) reward();
    state[cur] = knew ? Math.min(3, state[cur] + 1) : 1;
    var s = {}; for (var k in state) s[k] = state[k]; LS.set('leitner.' + deck.id, s);
    last = cur; next();
    $('card').focus();
  }
  function flip() { flipped = !flipped; draw(); }
  function speak() {
    if (!('speechSynthesis' in window)) return;
    var c = deck.cards[cur], t = c[deck.speakField != null ? deck.speakField : 1];
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(String(t).replace(/\s*\([^)]*\)\s*$/, '')); u.lang = deck.speak; u.rate = 0.85; speechSynthesis.speak(u); } catch (e) { /* ignore */ }
  }

  /* ---------- quiz ---------- */
  var qs, qi, score, qsubj, qgrade;
  /* No-repeat memory: short hashes of questions already shown are kept per subject and grade (kc.study.seen.<subj>.<grade>).
     Unseen questions come first. When fewer than 10 unseen remain, the memory restarts from this quiz. Capped in size. */
  var SEEN_CAP = 600;
  function hq(t) { var h = 5381, i; for (i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(36); }
  function pickFresh(subj, g) {
    var pool = D.quiz[subj][g] || [], key = 'seen.' + subj + '.' + g, mem = LS.get(key), seen = {}, i;
    if (!Array.isArray(mem)) mem = [];
    mem.forEach(function (h) { seen[h] = 1; });
    var fresh = [], old = [];
    shuf(pool).forEach(function (q) { (seen[hq(q.q)] ? old : fresh).push(q); });
    var reset = fresh.length < 10, order = fresh.concat(old), out = [], used = {}, ans = {};
    /* pass 0 skips repeated correct answers; pass 1 only skips repeated question text (used when a pool has too few distinct answers) */
    for (var pass = 0; pass < 2 && out.length < 10; pass++) {
      for (i = 0; i < order.length && out.length < 10; i++) {
        var q = order[i], ak = String(q.a).toLowerCase();
        if (used[q.q] || (pass === 0 && ans[ak])) continue;
        used[q.q] = 1; ans[ak] = 1; out.push(q);
      }
    }
    var add = out.map(function (q) { return hq(q.q); });
    mem = reset ? add : mem.concat(add);
    if (mem.length > SEEN_CAP) mem = mem.slice(mem.length - SEEN_CAP);
    LS.set(key, mem);
    return shuf(out);
  }
  function buildQuiz(subj, g) {
    var out = [], i;
    if (subj === 'maths') {
      var gens = shuf(D.mathGens[g]), seen = {}, tries = 0;
      while (out.length < 10 && tries < 200) {
        var f = gens[tries % gens.length]; tries++;
        var q = f(); if (seen[q.q]) continue; seen[q.q] = 1; out.push(q);
      }
    } else out = pickFresh(subj, g);
    return out.map(function (q) { return { q: q.q, e: q.e, a: q.a, o: shuf([q.a].concat(q.w)) }; });
  }
  function openQuiz(subj, g) {
    if (!D.quiz[subj] || g < 1 || g > 8) { location.hash = ''; return; }
    qsubj = subj; qgrade = g; qs = buildQuiz(subj, g); qi = 0; score = 0;
    show('quizview');
    var label = SUBJ.filter(function (s) { return s[0] === subj; })[0][1];
    $('qtitle').textContent = label + ' quiz, grade ' + g;
    document.title = 'Grade ' + g + ' ' + subj + ' quiz | Kangaroo Corner';
    drawQ();
  }
  function drawQ() {
    var b = $('qbody'); b.textContent = '';
    var q = qs[qi];
    b.appendChild(el('p', 'muted', 'Question ' + (qi + 1) + ' of ' + qs.length + '   Score: ' + score));
    var qq = el('div', 'qq', q.q); qq.setAttribute('role', 'heading'); qq.setAttribute('aria-level', '2'); b.appendChild(qq);
    var fb = el('div'); fb.setAttribute('aria-live', 'polite');
    q.o.forEach(function (o) {
      var bt = el('button', 'btn opt', o); bt.type = 'button';
      bt.onclick = function () {
        var ok = o === q.a; if (ok) { score++; reward(); }
        Array.prototype.forEach.call(b.querySelectorAll('.opt'), function (x) { x.disabled = true; if (x.textContent === q.a) x.classList.add('right'); });
        if (!ok) bt.classList.add('wrong');
        fb.appendChild(el('p', ok ? 'ok-t' : 'bad-t', ok ? '✓ Correct!' : '✗ Not quite. The answer is ' + q.a + '.'));
        fb.appendChild(el('div', 'expl', q.e));
        var nx = el('button', 'btn', qi + 1 < qs.length ? 'Next question →' : 'See my score'); nx.type = 'button';
        nx.onclick = function () { qi++; if (qi < qs.length) drawQ(); else finish(); };
        fb.appendChild(nx); nx.focus();
      };
      b.appendChild(bt);
    });
    b.appendChild(fb);
  }
  function finish() {
    var key = 'best.' + qsubj + '.' + qgrade, best = LS.get(key);
    if (best == null || score > best) LS.set(key, score);
    var b = $('qbody'); b.textContent = '';
    b.appendChild(el('div', 'scr', score + ' / ' + qs.length));
    var msg = score === qs.length ? 'Perfect score! Amazing!' : score >= 8 ? 'Excellent work!' : score >= 6 ? 'Good job. A little more practice and you will ace it.' : 'Keep practicing. Every try helps you learn.';
    b.appendChild(el('p', 'lead', msg));
    var row = el('div', 'row');
    var again = el('button', 'btn', 'Try again with new questions'); again.type = 'button'; again.onclick = function () { openQuiz(qsubj, qgrade); };
    var other = el('a', 'btn alt', 'Pick another quiz'); other.href = '#';
    row.appendChild(again); row.appendChild(other); b.appendChild(row);
    var h = el('h2', null, '🏆 Your certificate'); b.appendChild(h);
    var lab = el('label', null, 'Type a name for the certificate: '); lab.setAttribute('for', 'cname');
    var inp = el('input'); inp.id = 'cname'; inp.maxLength = 40; inp.placeholder = 'Your name';
    inp.setAttribute('autocomplete', 'off');
    b.appendChild(lab); b.appendChild(inp);
    b.appendChild(el('p', 'muted', 'The name is only shown on this page. It is never saved or sent anywhere.'));
    var cb = $('certbox'); cb.textContent = '';
    var nm = el('div', 'nm', '');
    cb.appendChild(el('h2', null, '🦘 Certificate of Achievement'));
    cb.appendChild(el('p', null, 'This certificate is proudly given to'));
    cb.appendChild(nm);
    var label = SUBJ.filter(function (s) { return s[0] === qsubj; })[0][1].replace(/^\S+\s/, '');
    cb.appendChild(el('p', null, 'for completing the Grade ' + qgrade + ' ' + label + ' quiz with a score of'));
    cb.appendChild(el('div', 'scr', score + ' out of ' + qs.length));
    cb.appendChild(el('p', 'muted', new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) + '   Kangaroo Corner'));
    inp.oninput = function () { nm.textContent = inp.value.trim() || '(your name here)'; };
    nm.textContent = '(your name here)';
    var pb = el('button', 'btn', '🖨️ Print certificate'); pb.type = 'button';
    pb.onclick = function () { document.body.classList.add('pc'); window.print(); document.body.classList.remove('pc'); };
    b.appendChild(pb);
    $('cert').classList.remove('hid');
  }

  /* ---------- routing ---------- */
  function route() {
    document.title = 'Free Study Games: Flash Cards and Quizzes for Grades 1-8 | Kangaroo Corner';
    var h = location.hash.replace(/^#/, '').split('/');
    if (h[0] === 'deck' && h[1]) openDeck(h[1]);
    else if (h[0] === 'quiz' && h[1] && h[2]) openQuiz(h[1], parseInt(h[2], 10));
    else { deck = null; show('home'); renderHome(); }
  }
  window.addEventListener('hashchange', route);
  $('dback').onclick = function () { location.hash = ''; };
  $('qback').onclick = function () { location.hash = ''; };
  $('card').onclick = flip;
  $('byes').onclick = function () { answer(true); };
  $('bno').onclick = function () { answer(false); };
  $('bspeak').onclick = speak;
  $('bmode').onclick = function () { optMode = !useOpts(); LS.set('opts', optMode); drawOpts(); };
  $('bshuf').onclick = function () { shuffleOn = !shuffleOn; LS.set('shuffle', shuffleOn); last = -1; seq = -1; next(); };
  $('breset').onclick = function () { if (confirm('Reset your progress on this deck?')) { LS.set('leitner.' + deck.id, null); state = loadState(deck); last = -1; next(); } };
  document.addEventListener('keydown', function (e) {
    if (!deck || $('deckview').classList.contains('hid')) return;
    var t = e.target.tagName;
    if (t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); answer(true); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); answer(false); }
    else if (e.key === ' ' && t !== 'BUTTON' && t !== 'A') { e.preventDefault(); flip(); }
  });
  route();
})();
