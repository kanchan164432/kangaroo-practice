/* Coding Corner page logic. Learner code runs inside a Web Worker (no page access, network functions removed)
   that is terminated after 2 seconds. Progress is saved in localStorage under keys starting kc.code. */
(function () {
  'use strict';
  var D = window.KC_CODING, M = D.ml;
  function $(id) { return document.getElementById(id); }
  var store = {
    get: function (k, def) { try { var v = localStorage.getItem(k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: ignore */ } }
  };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function track(n) { if (window.track) window.track(n); }

  /* ------------------------------------------------------------------ sandbox runner */
  var workerUrl = null, TIMEOUT_MS = 2000;
  function runCode(msg, cb) {
    if (!window.Worker || !window.Blob || !window.URL || !URL.createObjectURL) {
      cb({ logs: [], error: 'This browser cannot run code safely here. Please try an up-to-date browser.', tests: [], pass: false });
      return;
    }
    var w, finished = false, timer;
    try {
      if (!workerUrl) workerUrl = URL.createObjectURL(new Blob([D.workerSource], { type: 'text/javascript' }));
      w = new Worker(workerUrl);
    } catch (e) {
      cb({ logs: [], error: 'This browser blocked the code runner.', tests: [], pass: false });
      return;
    }
    function done(r) {
      if (finished) return;
      finished = true; clearTimeout(timer); w.terminate(); cb(r);
    }
    timer = setTimeout(function () {
      done({ timeout: true, logs: [], tests: [], pass: false, error: 'Your code ran for more than 2 seconds, so it was stopped. Is there a loop that never ends?' });
    }, TIMEOUT_MS);
    w.onmessage = function (e) { done(e.data); };
    w.onerror = function (e) { if (e.preventDefault) e.preventDefault(); done({ logs: [], tests: [], pass: false, error: 'The code runner stopped: ' + (e.message || 'unknown problem') }); };
    w.postMessage(msg);
  }

  function showLogs(pre, res) {
    pre.textContent = '';
    var lines = res.logs || [];
    if (lines.length) pre.appendChild(document.createTextNode(lines.join('\n')));
    if (res.error) {
      var sp = document.createElement('div');
      sp.className = 'er';
      sp.textContent = (res.timeout ? '⏱ ' : 'Oops: ') + res.error;
      pre.appendChild(sp);
    }
    if (!lines.length && !res.error) pre.appendChild(document.createTextNode('(Your code ran and printed nothing.)'));
  }

  /* ------------------------------------------------------------------ editor */
  function makeEditor(value, label, rows) {
    var t = document.createElement('textarea');
    t.className = 'ed'; t.value = value; t.rows = rows || 8; t.spellcheck = false;
    t.setAttribute('aria-label', label); t.setAttribute('autocapitalize', 'off');
    t.setAttribute('autocomplete', 'off'); t.setAttribute('autocorrect', 'off'); t.setAttribute('wrap', 'off');
    var escaped = false;
    t.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { escaped = true; return; }
      if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (escaped) { escaped = false; return; }
        e.preventDefault();
        t.setRangeText('  ', t.selectionStart, t.selectionEnd, 'end');
        return;
      }
      escaped = false;
      if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.shiftKey && t.selectionStart === t.selectionEnd) {
        var pos = t.selectionStart, before = t.value.slice(0, pos);
        var line = before.slice(before.lastIndexOf('\n') + 1);
        var indent = (line.match(/^[ \t]*/) || [''])[0];
        if (/[{\[(]\s*$/.test(line)) indent += '  ';
        e.preventDefault();
        t.setRangeText('\n' + indent, pos, pos, 'end');
      }
    });
    return t;
  }

  /* ------------------------------------------------------------------ progress */
  var K_DONE = 'kc.code.done';
  function doneMap() { return store.get(K_DONE, {}) || {}; }
  function markDone(id) { var m = doneMap(); m[id] = 1; store.set(K_DONE, m); }

  /* ------------------------------------------------------------------ tabs */
  var TABS = ['learn', 'turtle', 'ai', 'gloss'];
  function showTab(name, noHash) {
    TABS.forEach(function (t) {
      $('p-' + t).hidden = t !== name;
      var b = $('tab-' + t);
      b.classList.toggle('on', t === name);
      b.setAttribute('aria-selected', t === name ? 'true' : 'false');
    });
    if (!noHash && history.replaceState) history.replaceState(null, '', '#' + name);
    track('coding-' + name);
  }
  function fromHash() {
    var h = (location.hash || '').slice(1);
    if (TABS.indexOf(h) >= 0) { showTab(h, true); return; }
    if (/^ai-[a-f]$/.test(h)) { showTab('ai', true); var s = $(h); if (s) setTimeout(function () { s.scrollIntoView(); }, 50); return; }
    showTab('learn', true);
  }

  /* ------------------------------------------------------------------ lessons */
  function renderList(kind) {
    var list = kind === 'turtle' ? D.turtle : D.lessons, host = $(kind + '-list'), dm = doneMap();
    var n = 0;
    list.forEach(function (l) { if (dm[l.id]) n++; });
    host.textContent = '';
    var info = document.createElement('p');
    info.innerHTML = '<b>' + n + ' of ' + list.length + '</b> done';
    var bar = document.createElement('div'); bar.className = 'bar';
    bar.innerHTML = '<i style="width:' + Math.round(100 * n / list.length) + '%"></i>';
    host.appendChild(info); host.appendChild(bar);
    var grid = document.createElement('div'); grid.className = 'lgrid';
    list.forEach(function (l, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'lbtn' + (dm[l.id] ? ' done' : '');
      b.innerHTML = '<span class="n">' + (dm[l.id] ? '✓' : (i + 1)) + '</span><span><b>' + esc(l.title) + '</b><span class="d">' + esc(l.blurb) + '</span></span>';
      b.addEventListener('click', function () { openLesson(kind, i); });
      grid.appendChild(b);
    });
    host.appendChild(grid);
  }

  function givenText(g) {
    var p = [];
    for (var k in g) p.push(k + ' = ' + JSON.stringify(g[k]));
    return p.join(', ');
  }

  function drawSegs(cv, user, ref) {
    var ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    var all = (user || []).concat(ref || []), minx = 0, maxx = 0, miny = 0, maxy = 0;
    all.forEach(function (s) {
      minx = Math.min(minx, s[0], s[2]); maxx = Math.max(maxx, s[0], s[2]);
      miny = Math.min(miny, s[1], s[3]); maxy = Math.max(maxy, s[1], s[3]);
    });
    var bw = Math.max(maxx - minx, 60), bh = Math.max(maxy - miny, 60);
    var sc = Math.min((W - 40) / bw, (H - 40) / bh);
    var ox = W / 2 - ((minx + maxx) / 2) * sc, oy = H / 2 - ((miny + maxy) / 2) * sc;
    ctx.lineCap = 'round';
    (ref || []).forEach(function (s) {
      ctx.strokeStyle = '#c9ccd6'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(ox + s[0] * sc, oy + s[1] * sc); ctx.lineTo(ox + s[2] * sc, oy + s[3] * sc); ctx.stroke();
    });
    (user || []).forEach(function (s) {
      ctx.strokeStyle = '#000'; ctx.strokeStyle = String(s[4]); ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(ox + s[0] * sc, oy + s[1] * sc); ctx.lineTo(ox + s[2] * sc, oy + s[3] * sc); ctx.stroke();
    });
    ctx.fillStyle = '#e03131';
    ctx.beginPath(); ctx.arc(ox, oy, 4, 0, 6.2832); ctx.fill();
  }

  function openLesson(kind, i) {
    var list = kind === 'turtle' ? D.turtle : D.lessons, L = list[i];
    var lv = $(kind + '-view'), ll = $(kind + '-list');
    function q(id) { return lv.querySelector('#' + id); }
    ll.hidden = true; lv.hidden = false;
    track('coding-open-' + L.id);
    var g0 = L.check && L.check.runs ? L.check.runs[0].given : null;
    var html = '<p><button type="button" class="btn alt" id="bk">← All lessons</button></p>' +
      '<h3>' + (kind === 'turtle' ? 'Turtle challenge ' : 'Lesson ') + (i + 1) + ' of ' + list.length + ': ' + esc(L.title) + '</h3>' +
      '<div class="box">' + L.body + '</div>';
    if (L.example) html += '<div class="box"><h4>Try it: change the code and press Run</h4><div id="ex-host"></div>' +
      '<div class="row"><button type="button" class="btn" id="ex-run">▶ Run</button></div><pre class="out" id="ex-out" aria-live="polite"></pre></div>';
    html += '<div class="box"><h4>Your challenge</h4><p>' + L.task + '</p>' +
      (g0 ? '<p class="muted">Ready-made values for the Run button: <code>' + esc(givenText(g0)) + '</code>. When you press Check, other values are tried too, so your code must work for any of them. Do not create these variables yourself.</p>' : '') +
      '<div id="ch-host"></div>' +
      (L.turtle ? '<p class="muted">Grey = target, coloured = your drawing, red dot = where the turtle starts.</p><canvas class="cv" id="tcv" width="360" height="360" role="img" aria-label="Turtle drawing canvas"></canvas>' : '') +
      '<div class="row"><button type="button" class="btn" id="ch-run">▶ Run</button><button type="button" class="btn ok" id="ch-check">✔ Check my answer</button>' +
      '<button type="button" class="btn alt" id="ch-hint">💡 Hint</button><button type="button" class="btn alt" id="ch-sol">Show solution</button><button type="button" class="btn alt" id="ch-reset">Start again</button></div>' +
      '<div id="ch-hints"></div><pre class="out" id="ch-out" aria-live="polite"></pre><ul class="tests" id="ch-tests"></ul><div id="ch-win"></div><div id="ch-solbox"></div></div>' +
      '<div class="row noprint"><button type="button" class="btn alt" id="prev"' + (i === 0 ? ' disabled' : '') + '>← Previous</button><button type="button" class="btn" id="next"' + (i === list.length - 1 ? ' disabled' : '') + '>Next →</button></div>';
    lv.innerHTML = html;
    lv.scrollIntoView();

    var draftKey = 'kc.code.draft.' + L.id;
    var chEd = makeEditor(store.get(draftKey, L.starter), 'Your code for the challenge', Math.max(8, L.starter.split('\n').length + 2));
    q('ch-host').appendChild(chEd);
    var saveT;
    chEd.addEventListener('input', function () { clearTimeout(saveT); saveT = setTimeout(function () { store.set(draftKey, chEd.value); }, 400); });
    var exEd = null;
    if (L.example) {
      exEd = makeEditor(L.example, 'Example code you can change', Math.max(5, L.example.split('\n').length + 1));
      q('ex-host').appendChild(exEd);
      q('ex-run').addEventListener('click', function () {
        runCode({ mode: 'run', code: exEd.value, turtle: !!L.turtle }, function (r) {
          showLogs(q('ex-out'), r);
          if (L.turtle) drawSegs(q('tcv'), r.segs || [], refSegs);
        });
      });
    }
    var refSegs = [];
    if (L.turtle) {
      runCode({ mode: 'run', code: L.solution, turtle: true }, function (r) { refSegs = r.segs || []; drawSegs(q('tcv'), [], refSegs); });
    }
    q('bk').addEventListener('click', function () { lv.hidden = true; ll.hidden = false; renderList(kind); ll.scrollIntoView(); });
    q('prev').addEventListener('click', function () { openLesson(kind, i - 1); });
    q('next').addEventListener('click', function () { openLesson(kind, i + 1); });
    q('ch-run').addEventListener('click', function () {
      store.set(draftKey, chEd.value);
      runCode({ mode: 'run', code: chEd.value, given: g0 || undefined, turtle: !!L.turtle }, function (r) {
        showLogs(q('ch-out'), r); q('ch-tests').textContent = ''; q('ch-win').textContent = '';
        if (L.turtle) drawSegs(q('tcv'), r.segs || [], refSegs);
      });
    });
    q('ch-check').addEventListener('click', function () {
      store.set(draftKey, chEd.value);
      runCode({ mode: 'check', code: chEd.value, check: L.check, ref: L.solution }, function (r) {
        var ul = q('ch-tests'); ul.textContent = '';
        if (r.timeout) { showLogs(q('ch-out'), r); q('ch-win').textContent = ''; return; }
        showLogs(q('ch-out'), { logs: r.logs, error: r.error });
        (r.tests || []).forEach(function (t, n) {
          var li = document.createElement('li');
          li.className = t.ok ? 'ok-t' : 'bad-t';
          li.textContent = (t.ok ? '✓ ' : '✗ ') + 'Test ' + (n + 1) + ': ' + t.msg;
          ul.appendChild(li);
        });
        if (L.turtle && r.segs) drawSegs(q('tcv'), r.segs, r.refSegs || refSegs);
        var win = q('ch-win'); win.textContent = '';
        if (r.pass) {
          markDone(L.id);
          var d = document.createElement('div'); d.className = 'win';
          d.textContent = '🎉 Correct! All tests passed.' + (i < list.length - 1 ? ' Press Next to continue.' : ' That was the last one in this set. Well done!');
          win.appendChild(d);
        } else {
          var p = document.createElement('p'); p.className = 'muted';
          p.textContent = 'Not quite yet. Read the red lines, fix your code and press Check again. A hint can help.';
          win.appendChild(p);
        }
      });
    });
    var hintN = 0;
    q('ch-hint').addEventListener('click', function () {
      var hs = L.hints;
      if (hintN >= hs.length) { q('ch-hint').disabled = true; return; }
      var d = document.createElement('div'); d.className = 'hint'; d.innerHTML = '<b>Hint ' + (hintN + 1) + ':</b> ' + esc(hs[hintN]);
      q('ch-hints').appendChild(d); hintN++;
      if (hintN >= hs.length) q('ch-hint').disabled = true;
    });
    q('ch-sol').addEventListener('click', function () {
      var box = q('ch-solbox');
      if (box.textContent) { box.textContent = ''; q('ch-sol').textContent = 'Show solution'; return; }
      var pre = document.createElement('pre'); pre.className = 'sol'; pre.textContent = L.solution;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn alt'; b.textContent = 'Copy it into my editor';
      b.addEventListener('click', function () { chEd.value = L.solution; store.set(draftKey, L.solution); });
      var p = document.createElement('p'); p.className = 'muted'; p.textContent = 'Try to understand each line, then type it yourself from memory later. That is how you learn.';
      box.appendChild(pre); box.appendChild(p); box.appendChild(b);
      q('ch-sol').textContent = 'Hide solution';
    });
    q('ch-reset').addEventListener('click', function () { chEd.value = L.starter; store.set(draftKey, L.starter); });
  }

  /* ------------------------------------------------------------------ AI demo (a): rules vs learning */
  function initA() {
    var data = [1, 1.5, 2, 3, 3.5, 4, 5.5].map(function (x) { return { x: x, c: 0 }; })
      .concat([4.5, 6, 6.5, 7, 8, 8.5, 9.5].map(function (x) { return { x: x, c: 1 }; }));
    var line = $('a-line'), sl = $('a-sl');
    data.forEach(function (d) {
      var s = document.createElement('span');
      s.className = 'dot ' + (d.c ? 'o' : 'a'); s.style.left = (4 + d.x * 9.2) + '%';
      s.style.top = d.c ? '32px' : '6px';
      s.title = (d.c ? 'orange' : 'apple') + ', bumpiness ' + d.x;
      line.appendChild(s);
    });
    var thr = document.createElement('span'); thr.className = 'thr'; line.appendChild(thr);
    function update() {
      var t = parseFloat(sl.value);
      $('a-t').textContent = t; thr.style.left = (4 + t * 9.2) + '%';
      var acc = M.thresholdAccuracy(data, t);
      $('a-acc').textContent = Math.round(acc * data.length) + ' of ' + data.length + ' (' + Math.round(acc * 100) + '%)';
    }
    sl.addEventListener('input', function () { update(); $('a-msg').textContent = ''; });
    $('a-learn').addEventListener('click', function () {
      var b = M.bestThreshold(data);
      sl.value = Math.round(b.t * 10) / 10; update();
      $('a-msg').textContent = 'The machine checked every possible line and found that "above ' + (Math.round(b.t * 100) / 100) + ' means orange" gets the most right: ' +
        Math.round(b.acc * data.length) + ' of ' + data.length + '. Try moving the slider: no single line does better on these examples.';
    });
    update();
  }

  /* ------------------------------------------------------------------ AI demo (b): teach the machine */
  function initB() {
    var cv = $('b-cv'), ctx = cv.getContext('2d'), pts = [], st = { w1: 0, w2: 0, b: 0 }, cls = 0, r = M.rng(11);
    function setCls(c) {
      cls = c;
      $('b-red').classList.toggle('on', c === 0); $('b-blue').classList.toggle('on', c === 1);
      $('b-red').setAttribute('aria-pressed', c === 0); $('b-blue').setAttribute('aria-pressed', c === 1);
    }
    function hasBoth() { var a = 0, b = 0; pts.forEach(function (p) { if (p.c) b++; else a++; }); return a > 0 && b > 0; }
    function draw() {
      var W = cv.width, H = cv.height, cell = 12, both = hasBoth();
      ctx.clearRect(0, 0, W, H);
      for (var px = 0; px < W; px += cell) for (var py = 0; py < H; py += cell) {
        var x = (px + cell / 2) / W * 2 - 1, y = 1 - (py + cell / 2) / H * 2;
        if (both) {
          var p = M.logisticP(st, x, y);
          var rr = Math.round(255 + (80 - 255) * p), gg = Math.round(120 + (130 - 120) * p), bb = Math.round(120 + (255 - 120) * p);
          ctx.fillStyle = 'rgba(' + rr + ',' + gg + ',' + bb + ',0.5)';
        } else ctx.fillStyle = '#f1f3f5';
        ctx.fillRect(px, py, cell, cell);
      }
      pts.forEach(function (p) {
        ctx.beginPath(); ctx.arc((p.x + 1) / 2 * W, (1 - p.y) / 2 * H, 8, 0, 6.2832);
        ctx.fillStyle = p.c ? '#1c4fd8' : '#d6281b'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
      });
      $('b-n').textContent = pts.length;
      if (both) {
        var s = M.logisticStats(pts, st);
        $('b-acc').textContent = Math.round(s.acc * pts.length) + ' of ' + pts.length; $('b-loss').textContent = s.loss.toFixed(3);
      } else { $('b-acc').textContent = '-'; $('b-loss').textContent = pts.length ? 'add the other colour too' : '-'; }
    }
    function add(x, y, c) {
      pts.push({ x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)), c: c });
      if (hasBoth()) M.trainLogistic(pts, st, 400, 1.5);
      draw();
    }
    cv.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      var rc = cv.getBoundingClientRect();
      add((e.clientX - rc.left) / rc.width * 2 - 1, 1 - (e.clientY - rc.top) / rc.height * 2, cls);
    });
    $('b-red').addEventListener('click', function () { setCls(0); });
    $('b-blue').addEventListener('click', function () { setCls(1); });
    $('b-clear').addEventListener('click', function () { pts = []; st = { w1: 0, w2: 0, b: 0 }; draw(); });
    $('b-rr').addEventListener('click', function () { add(-0.9 + r() * 0.8, -0.9 + r() * 1.8, 0); });
    $('b-rb').addEventListener('click', function () { add(0.1 + r() * 0.8, -0.9 + r() * 1.8, 1); });
    $('b-ex').addEventListener('click', function () {
      pts = []; st = { w1: 0, w2: 0, b: 0 };
      for (var i = 0; i < 8; i++) {
        pts.push({ x: -0.55 + (r() - 0.5) * 0.5, y: 0.3 + (r() - 0.5) * 0.9, c: 0 });
        pts.push({ x: 0.55 + (r() - 0.5) * 0.5, y: -0.2 + (r() - 0.5) * 0.9, c: 1 });
      }
      M.trainLogistic(pts, st, 600, 1.5); draw();
    });
    draw();
  }

  /* ------------------------------------------------------------------ AI demo (c): next word */
  function initC() {
    var n = 2, inp = $('c-in');
    $('c-text').textContent = D.ngramText;
    function setN(v) {
      n = v;
      $('c-n2').classList.toggle('on', v === 2); $('c-n3').classList.toggle('on', v === 3);
      $('c-n2').setAttribute('aria-pressed', v === 2); $('c-n3').setAttribute('aria-pressed', v === 3);
      update();
    }
    function update() {
      var pr = M.predict(inp.value, n), host = $('c-bars');
      host.textContent = '';
      $('c-ctx').textContent = 'It has not seen this word before, so it just uses how common each word is overall.';
      if (pr.used) $('c-ctx').textContent = 'It looked at the last ' + (pr.n - 1) + (pr.n === 2 ? ' word' : ' words') + ': "' + pr.used + '". These words followed it in the text:';
      pr.list.slice(0, 6).forEach(function (it) {
        var row = document.createElement('div'); row.className = 'pbar';
        var b = document.createElement('button'); b.type = 'button'; b.className = 'chip k'; b.textContent = it.word;
        b.setAttribute('aria-label', 'Add ' + it.word + ', probability ' + Math.round(it.p * 100) + ' percent');
        b.addEventListener('click', function () {
          inp.value = (inp.value.replace(/\s+$/, '') + (/^[.!?]$/.test(it.word) ? '' : ' ') + it.word).replace(/^\s+/, '');
          update();
        });
        var bar = document.createElement('div'); bar.className = 'b'; bar.innerHTML = '<i style="width:' + Math.round(it.p * 100) + '%"></i>';
        var v = document.createElement('div'); v.className = 'v'; v.textContent = Math.round(it.p * 100) + '%';
        row.appendChild(b); row.appendChild(bar); row.appendChild(v); host.appendChild(row);
      });
    }
    $('c-n2').addEventListener('click', function () { setN(2); });
    $('c-n3').addEventListener('click', function () { setN(3); });
    inp.addEventListener('input', update);
    $('c-gen').addEventListener('click', function () { $('c-out').textContent = '✏️ ' + M.generate(n, inp.value, 14, Math.random); });
    update();
  }

  /* ------------------------------------------------------------------ AI demo (d): tiny neural network */
  function initD() {
    var net, data, steps, hist, seed = 3, running = false;
    function fresh() {
      data = M.DATASETS[$('d-data').value];
      net = M.makeNet(parseInt($('d-h').value, 10), seed);
      steps = 0; hist = [M.netLoss(net, data)]; running = false; $('d-train').disabled = false;
      render();
    }
    function render() {
      $('d-steps').textContent = steps; $('d-loss').textContent = M.netLoss(net, data).toFixed(4);
      var t = $('d-tbl'); t.textContent = '';
      var head = '<tr><th>input 1</th><th>input 2</th><th>target</th><th>network says</th></tr>';
      var rows = data.map(function (d) {
        var p = M.netForward(net, d[0], d[1]).p, good = (p >= 0.5 ? 1 : 0) === d[2];
        return '<tr><td>' + d[0] + '</td><td>' + d[1] + '</td><td>' + d[2] + '</td><td class="' + (good ? 'ok-t' : 'bad-t') + '">' + Math.round(p * 100) + '% for 1 ' + (good ? '✓' : '✗') + '</td></tr>';
      }).join('');
      t.innerHTML = head + rows;
      var cv = $('d-graph'), ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = '#cfd8ff'; ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
      var mx = Math.max.apply(null, hist.concat([0.8]));
      ctx.strokeStyle = '#5f7dff'; ctx.lineWidth = 2; ctx.beginPath();
      hist.forEach(function (l, i) {
        var x = 8 + (W - 16) * (hist.length > 1 ? i / (hist.length - 1) : 0), y = H - 8 - (H - 16) * (l / mx);
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      });
      ctx.stroke();
      ctx.fillStyle = '#555'; ctx.font = '12px sans-serif'; ctx.fillText('loss', 12, 16);
    }
    function train() {
      if (running) return;
      running = true; $('d-train').disabled = true;
      var frames = 0;
      (function step() {
        M.netTrain(net, data, 20, 0.5); steps += 20; hist.push(M.netLoss(net, data)); render();
        if (++frames < 25) requestAnimationFrame(step); else { running = false; $('d-train').disabled = false; }
      })();
    }
    $('d-train').addEventListener('click', train);
    $('d-reset').addEventListener('click', function () { seed++; fresh(); });
    $('d-data').addEventListener('change', fresh);
    $('d-h').addEventListener('change', fresh);
    fresh();
  }

  /* ------------------------------------------------------------------ AI demo (e): quiz */
  function initE() {
    var box = $('e-box'), order, idx, score;
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function start() {
      order = shuffle(D.quiz.map(function (_, i) { return i; })); idx = 0; score = 0; ask();
    }
    function ask() {
      var q = D.quiz[order[idx]];
      box.textContent = '';
      var p = document.createElement('p'); p.innerHTML = '<b>Question ' + (idx + 1) + ' of ' + D.quiz.length + '</b>';
      var h = document.createElement('p'); h.textContent = q.q; h.style.fontSize = '1.1em';
      box.appendChild(p); box.appendChild(h);
      var fb = document.createElement('div'); fb.setAttribute('aria-live', 'polite');
      var btns = [];
      shuffle(q.o.map(function (t, i) { return { t: t, ok: i === q.a }; })).forEach(function (o) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'btn alt opt'; b.textContent = o.t;
        b.addEventListener('click', function () {
          btns.forEach(function (x) { x.b.disabled = true; if (x.ok) { x.b.classList.remove('alt'); x.b.classList.add('ok'); } });
          if (o.ok) score++; else { b.classList.remove('alt'); b.classList.add('bad'); }
          var d = document.createElement('div'); d.className = o.ok ? 'win' : 'hint';
          d.textContent = (o.ok ? '✅ Correct. ' : '❌ Not quite. ') + q.why;
          fb.appendChild(d);
          var nx = document.createElement('button'); nx.type = 'button'; nx.className = 'btn';
          nx.textContent = idx === D.quiz.length - 1 ? 'See my score' : 'Next question →';
          nx.addEventListener('click', function () { idx++; if (idx < D.quiz.length) ask(); else finish(); });
          fb.appendChild(nx); nx.focus();
        });
        btns.push({ b: b, ok: o.ok }); box.appendChild(b);
      });
      box.appendChild(fb);
    }
    function finish() {
      var best = store.get('kc.code.quizBest', 0);
      if (score > best) { best = score; store.set('kc.code.quizBest', best); }
      box.innerHTML = '<div class="win">You got ' + score + ' out of ' + D.quiz.length + '. Your best score: ' + best + '.</div>' +
        '<p>' + (score === D.quiz.length ? 'Perfect! You think like a careful AI user.' : 'Good effort. Read the explanations again and try once more.') + '</p>';
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'Play again';
      b.addEventListener('click', start); box.appendChild(b);
      markDone('ai-quiz');
    }
    var intro = document.createElement('button'); intro.type = 'button'; intro.className = 'btn'; intro.textContent = 'Start the quiz (' + D.quiz.length + ' questions)';
    intro.addEventListener('click', start); box.appendChild(intro);
  }

  /* ------------------------------------------------------------------ AI demo (f): tokens + temperature */
  function initF() {
    function tok() {
      var t = M.simpleTokens($('f-in').value), host = $('f-tok');
      host.textContent = '';
      t.forEach(function (x) { var s = document.createElement('span'); s.className = 'chip'; s.textContent = x; host.appendChild(s); });
      var c = document.createElement('div'); c.className = 'muted'; c.textContent = t.length + ' tokens, ' + $('f-in').value.length + ' characters';
      host.appendChild(c);
    }
    $('f-in').addEventListener('input', tok); tok();
    var words = ['mat', 'sofa', 'roof', 'moon', 'banana'], probs = [0.5, 0.2, 0.15, 0.1, 0.05], cur = probs;
    function bars() {
      var T = parseFloat($('f-t').value); $('f-tv').textContent = T.toFixed(1);
      cur = M.applyTemperature(probs, T);
      var host = $('f-bars'); host.textContent = '';
      cur.forEach(function (p, i) {
        var row = document.createElement('div'); row.className = 'pbar';
        row.innerHTML = '<div class="t">' + words[i] + '</div><div class="b"><i style="width:' + Math.round(p * 100) + '%"></i></div><div class="v">' + (p * 100).toFixed(0) + '%</div>';
        host.appendChild(row);
      });
    }
    $('f-t').addEventListener('input', bars); bars();
    $('f-pick').addEventListener('click', function () {
      $('f-res').textContent = 'The cat sat on the ' + M.pickWord(words.map(function (w, i) { return { word: w, p: cur[i] }; }), Math.random()) + '.';
    });
  }

  /* ------------------------------------------------------------------ start */
  TABS.forEach(function (t) { $('tab-' + t).addEventListener('click', function () { showTab(t); }); });
  window.addEventListener('hashchange', fromHash);
  renderList('learn'); renderList('turtle');
  initA(); initB(); initC(); initD(); initE(); initF();
  fromHash();
})();
