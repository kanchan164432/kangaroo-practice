/* Coding Corner data: lessons, turtle challenges, AI quiz, and the small pieces of maths used by the AI demos.
   Works in the browser (window.KC_CODING) and in Node (module.exports) so the tests can use the very same code. */
(function (root) {
  'use strict';

  /* ---------------------------------------------------------------------------------------------
     The sandbox "worker". workerMain.toString() becomes the source of a Web Worker (browser) or is
     run in a vm context (tests). It runs the learner's code, captures console.log, and checks it.
     It must not use anything from outside itself. */
  function workerMain() {
    var BLOCK = ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'importScripts', 'indexedDB', 'caches', 'BroadcastChannel', 'Worker', 'SharedWorker'];
    var MAXLOG = 500, MAXSEG = 20000;
    var IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

    function inspect(v, top, depth) {
      var t = typeof v;
      if (t === 'string') return top ? v : "'" + v + "'";
      if (t === 'number') return (v === 0 && 1 / v < 0) ? '-0' : String(v);
      if (t === 'undefined' || t === 'boolean' || v === null) return String(v);
      if (t === 'function') return '[Function' + (v.name ? ': ' + v.name : ' (anonymous)') + ']';
      if (t === 'symbol') return String(v);
      if (t === 'bigint') return v + 'n';
      if (v instanceof Error) return v.name + ': ' + v.message;
      if (depth > 3) return Array.isArray(v) ? '[Array]' : '[Object]';
      var i, a = [];
      if (Array.isArray(v)) {
        if (!v.length) return '[]';
        for (i = 0; i < v.length && i < 100; i++) a.push(inspect(v[i], false, depth + 1));
        if (v.length > 100) a.push('... ' + (v.length - 100) + ' more items');
        return '[ ' + a.join(', ') + ' ]';
      }
      var ks = Object.keys(v);
      if (!ks.length) return '{}';
      for (i = 0; i < ks.length && i < 100; i++) {
        a.push((IDENT.test(ks[i]) ? ks[i] : "'" + ks[i] + "'") + ': ' + inspect(v[ks[i]], false, depth + 1));
      }
      return '{ ' + a.join(', ') + ' }';
    }

    function makeConsole(logs) {
      var cut = false;
      function push(prefix, args) {
        var parts = [];
        for (var i = 0; i < args.length; i++) parts.push(inspect(args[i], true, 0));
        if (logs.length < MAXLOG) logs.push(prefix + parts.join(' '));
        else if (!cut) { cut = true; logs.push('... (output cut off)'); }
      }
      return {
        log: function () { push('', arguments); },
        info: function () { push('', arguments); },
        warn: function () { push('Warning: ', arguments); },
        error: function () { push('Error: ', arguments); }
      };
    }

    function makeTurtle(segs) {
      var x = 0, y = 0, h = 0, pen = true, col = 'black';
      function fwd(n) {
        n = Number(n);
        if (!isFinite(n)) throw new Error('forward() needs a number, for example forward(100)');
        var nx = x + n * Math.cos(h * Math.PI / 180), ny = y + n * Math.sin(h * Math.PI / 180);
        if (pen) {
          if (segs.length >= MAXSEG) throw new Error('Too many lines drawn');
          segs.push([x, y, nx, ny, col]);
        }
        x = nx; y = ny;
      }
      function ang(d) { d = Number(d); if (!isFinite(d)) throw new Error('turn() needs a number, for example turn(90)'); return d; }
      return {
        forward: fwd,
        back: function (n) { fwd(-Number(n)); },
        turn: function (d) { h += ang(d); },
        right: function (d) { h += ang(d); },
        left: function (d) { h -= ang(d); },
        color: function (c) { col = String(c); },
        penUp: function () { pen = false; },
        penDown: function () { pen = true; },
        repeat: function (n, f) { for (var i = 0; i < n; i++) f(i); }
      };
    }

    function errText(e) {
      if (e && e.message) return (e.name && e.name !== 'Error' ? e.name + ': ' : '') + e.message;
      return String(e);
    }

    // Runs user code once. opts: given (variables made ready), tail (code appended), turtle (bool).
    function exec(code, opts) {
      var logs = [], segs = [];
      var res = { logs: logs, segs: segs, error: null, ret: null };
      var names = ['console'], vals = [makeConsole(logs)];
      if (opts.turtle) {
        var t = makeTurtle(segs);
        for (var k in t) { names.push(k); vals.push(t[k]); }
      }
      var prelude = '';
      var g = opts.given || {};
      for (var gk in g) if (IDENT.test(gk)) prelude += 'var ' + gk + ' = ' + JSON.stringify(g[gk]) + ';\n';
      try {
        var f = Function.apply(null, names.concat([prelude + code + '\n;' + (opts.tail || '')]));
        res.ret = f.apply(undefined, vals);
      } catch (e) { res.error = errText(e); }
      return res;
    }

    function deepEq(a, b) {
      if (a === b) return true;
      if (typeof a === 'number' && typeof b === 'number') return a !== a && b !== b;
      if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
      var aa = Array.isArray(a);
      if (aa !== Array.isArray(b)) return false;
      var ka = Object.keys(a), kb = Object.keys(b);
      if (ka.length !== kb.length) return false;
      for (var i = 0; i < ka.length; i++) {
        if (!Object.prototype.hasOwnProperty.call(b, ka[i]) || !deepEq(a[ka[i]], b[ka[i]])) return false;
      }
      return true;
    }

    function lines(arr) {
      var out = [];
      for (var i = 0; i < arr.length; i++) { var p = String(arr[i]).split('\n'); for (var j = 0; j < p.length; j++) out.push(p[j].replace(/\s+$/, '')); }
      while (out.length && out[out.length - 1] === '') out.pop();
      return out;
    }
    function sameLines(a, b) { return deepEq(lines(a), lines(b)); }
    function show(arr) { var l = lines(arr); return l.length ? l.join(' / ') : '(nothing)'; }
    function givenText(g) {
      var p = [];
      for (var k in g) p.push(k + ' = ' + inspect(g[k], false, 0));
      return p.length ? 'With ' + p.join(', ') + ': ' : '';
    }

    function samples(segs) {
      var pts = [];
      for (var i = 0; i < segs.length; i++) {
        var s = segs[i], dx = s[2] - s[0], dy = s[3] - s[1];
        var n = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dy * dy) / 2));
        for (var j = 0; j <= n; j++) pts.push([s[0] + dx * j / n, s[1] + dy * j / n, String(s[4]).toLowerCase().replace(/\s+/g, '')]);
      }
      return pts;
    }
    function coverage(A, B, useCol) {
      if (!A.length || !B.length) return 0;
      var CELL = 4, grid = {}, i, j;
      for (i = 0; i < B.length; i++) {
        var key = Math.floor(B[i][0] / CELL) + ',' + Math.floor(B[i][1] / CELL);
        (grid[key] = grid[key] || []).push(B[i]);
      }
      var hit = 0;
      for (i = 0; i < A.length; i++) {
        var cx = Math.floor(A[i][0] / CELL), cy = Math.floor(A[i][1] / CELL), ok = false;
        for (var ox = -1; ox <= 1 && !ok; ox++) for (var oy = -1; oy <= 1 && !ok; oy++) {
          var cell = grid[(cx + ox) + ',' + (cy + oy)];
          if (!cell) continue;
          for (j = 0; j < cell.length; j++) {
            var dx = cell[j][0] - A[i][0], dy = cell[j][1] - A[i][1];
            if (dx * dx + dy * dy <= 6.25 && (!useCol || cell[j][2] === A[i][2])) { ok = true; break; }
          }
        }
        if (ok) hit++;
      }
      return hit / A.length;
    }
    function drawingMatches(user, ref, useCol) {
      var mirror = user.map(function (s) { return [s[0], -s[1], s[2], -s[3], s[4]]; });
      var best = 0, variants = [user, mirror];
      var R = samples(ref);
      for (var v = 0; v < variants.length; v++) {
        var U = samples(variants[v]);
        var sc = Math.min(coverage(U, R, useCol), coverage(R, U, useCol));
        if (sc > best) best = sc;
      }
      return best >= 0.97;
    }

    function check(d) {
      var c = d.check || {}, code = String(d.code), tests = [], res = { tests: tests, logs: [], error: null, pass: false, segs: null, refSegs: null };
      var clean = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
      var i, n;
      if (c.needs) for (i = 0; i < c.needs.length; i++) {
        tests.push({ ok: new RegExp(c.needs[i].re).test(clean), msg: c.needs[i].msg });
      }
      if (c.runs) for (i = 0; i < c.runs.length; i++) {
        var run = c.runs[i], r = exec(code, { given: run.given });
        if (i === 0) { res.logs = r.logs; res.error = r.error; }
        var gt = givenText(run.given || {});
        if (r.error) tests.push({ ok: false, msg: gt + 'your code stopped with an error: ' + r.error });
        else if (sameLines(r.logs, run.out)) tests.push({ ok: true, msg: gt + 'printed ' + show(run.out) });
        else tests.push({ ok: false, msg: gt + 'expected ' + show(run.out) + ' but your code printed ' + show(r.logs) });
      }
      var names = c.vars ? Object.keys(c.vars) : [];
      var fnName = c.fn && c.fn.name;
      if (names.length || fnName) {
        var tail = 'return {';
        var parts = [];
        if (fnName) parts.push('fn: (typeof ' + fnName + " === 'function') ? " + fnName + ' : undefined');
        if (names.length) {
          var vp = names.map(function (nm) { return JSON.stringify(nm) + ': (typeof ' + nm + " === 'undefined' ? undefined : " + nm + ')'; });
          parts.push('vars: {' + vp.join(', ') + '}');
        }
        tail += parts.join(', ') + '};';
        var g0 = c.runs && c.runs[0] ? c.runs[0].given : undefined;
        var r2 = exec(code, { given: g0, tail: tail });
        if (!c.runs && !res.logs.length) { res.logs = r2.logs.slice(); res.error = r2.error; }
        if (r2.error) {
          tests.push({ ok: false, msg: 'your code stopped with an error: ' + r2.error });
        } else {
          for (i = 0; i < names.length; i++) {
            var got = r2.ret.vars[names[i]], want = c.vars[names[i]];
            tests.push(deepEq(got, want)
              ? { ok: true, msg: 'The variable ' + names[i] + ' is ' + inspect(want, false, 0) }
              : { ok: false, msg: 'The variable ' + names[i] + (got === undefined ? ' was not found. Make a variable with that exact name.' : ' should end up as ' + inspect(want, false, 0) + ' but it is ' + inspect(got, false, 0)) });
          }
          if (fnName) {
            var f = r2.ret.fn;
            if (!f) tests.push({ ok: false, msg: 'I could not find a function called ' + fnName + '. Check the spelling.' });
            else for (i = 0; i < c.fn.cases.length; i++) {
              var cs = c.fn.cases[i], args = JSON.parse(JSON.stringify(cs.args)), out, ret, err = null;
              r2.logs.length = 0;
              try { ret = f.apply(undefined, args); } catch (e) { err = errText(e); }
              out = r2.logs.slice();
              var call = fnName + '(' + cs.args.map(function (a) { return inspect(a, false, 0); }).join(', ') + ')';
              if (err) { tests.push({ ok: false, msg: call + ' stopped with an error: ' + err }); continue; }
              var okRet = !('ret' in cs) || deepEq(ret, cs.ret);
              var okOut = !('out' in cs) || sameLines(out, cs.out);
              if (okRet && okOut) tests.push({ ok: true, msg: call + (('ret' in cs) ? ' gave ' + inspect(cs.ret, false, 0) : ' printed ' + show(cs.out)) });
              else if (!okRet) tests.push({ ok: false, msg: call + ' should give ' + inspect(cs.ret, false, 0) + ' but gave ' + inspect(ret, false, 0) + (ret === undefined ? ' (did you forget the word return?)' : '') });
              else tests.push({ ok: false, msg: call + ' should print ' + show(cs.out) + ' but printed ' + show(out) });
            }
            r2.logs.length = 0;
          }
        }
      }
      if (c.turtle) {
        var ru = exec(code, { turtle: true }), rr = exec(String(d.ref || ''), { turtle: true });
        res.segs = ru.segs; res.refSegs = rr.segs; res.error = ru.error;
        if (ru.error) tests.push({ ok: false, msg: 'your code stopped with an error: ' + ru.error });
        else if (!ru.segs.length) tests.push({ ok: false, msg: 'nothing was drawn yet. Try forward(100).' });
        else if (drawingMatches(ru.segs, rr.segs, !!c.turtle.colors)) tests.push({ ok: true, msg: 'Your drawing matches the target.' });
        else tests.push({ ok: false, msg: 'Your drawing does not match the target yet. Compare the grey target with your lines.' });
      }
      n = 0;
      for (i = 0; i < tests.length; i++) if (tests[i].ok) n++;
      res.pass = tests.length > 0 && n === tests.length;
      return res;
    }

    self.onmessage = function (ev) {
      var d = ev.data, out;
      for (var i = 0; i < BLOCK.length; i++) {
        try { Object.defineProperty(self, BLOCK[i], { value: undefined, configurable: true, writable: true }); } catch (e1) { /* ignore */ }
      }
      try {
        if (d.mode === 'check') out = check(d);
        else {
          var r = exec(String(d.code), { given: d.given, turtle: !!d.turtle });
          out = { logs: r.logs, error: r.error, segs: r.segs };
        }
      } catch (e) { out = { logs: [], error: 'The checker had a problem: ' + errText(e), tests: [], pass: false }; }
      self.postMessage(out);
    };
  }

  /* ---------------------------------------------------------------------------------------------
     Small maths used by the AI demos. Plain functions, tested in Node. */
  function rng(seed) { // mulberry32
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function sigmoid(z) { return 1 / (1 + Math.exp(-z)); }

  // (a) Find the best "bigger than t means class 1" rule on one number.
  function bestThreshold(data) { // data: [{x, c}] c is 0 or 1
    var xs = data.map(function (d) { return d.x; }).sort(function (a, b) { return a - b; });
    var cands = [xs[0] - 1];
    for (var i = 0; i < xs.length - 1; i++) if (xs[i] !== xs[i + 1]) cands.push((xs[i] + xs[i + 1]) / 2);
    cands.push(xs[xs.length - 1] + 1);
    var best = null;
    cands.forEach(function (t) {
      var acc = thresholdAccuracy(data, t);
      if (!best || acc > best.acc) best = { t: t, acc: acc };
    });
    return best;
  }
  function thresholdAccuracy(data, t) {
    var ok = 0;
    data.forEach(function (d) { if ((d.x > t ? 1 : 0) === d.c) ok++; });
    return ok / data.length;
  }

  // (b) Logistic classifier (one artificial neuron) on points in [-1,1]^2.
  function logisticP(st, x, y) { return sigmoid(st.w1 * x + st.w2 * y + st.b); }
  function logisticStats(pts, st) {
    var loss = 0, ok = 0;
    pts.forEach(function (p) {
      var q = Math.min(Math.max(logisticP(st, p.x, p.y), 1e-9), 1 - 1e-9);
      loss += -(p.c ? Math.log(q) : Math.log(1 - q));
      if ((q >= 0.5 ? 1 : 0) === p.c) ok++;
    });
    return { loss: loss / pts.length, acc: ok / pts.length };
  }
  function trainLogistic(pts, st, steps, lr) {
    var n = pts.length;
    if (!n) return st;
    for (var s = 0; s < steps; s++) {
      var g1 = 0, g2 = 0, gb = 0;
      for (var i = 0; i < n; i++) {
        var e = logisticP(st, pts[i].x, pts[i].y) - pts[i].c;
        g1 += e * pts[i].x; g2 += e * pts[i].y; gb += e;
      }
      st.w1 -= lr * g1 / n; st.w2 -= lr * g2 / n; st.b -= lr * gb / n;
    }
    return st;
  }

  // (c) n-gram next-word model.
  function tokenizeWords(text) { return String(text).toLowerCase().match(/[a-z']+|[.!?]/g) || []; }
  function buildNgram(text, n) { // n = 2 (look at 1 word) or 3 (look at 2 words)
    var toks = tokenizeWords(text), ctxLen = n - 1, counts = {}, uni = {};
    toks.forEach(function (w) { uni[w] = (uni[w] || 0) + 1; });
    for (var i = 0; i + ctxLen < toks.length; i++) {
      var key = toks.slice(i, i + ctxLen).join(' '), nx = toks[i + ctxLen];
      counts[key] = counts[key] || {};
      counts[key][nx] = (counts[key][nx] || 0) + 1;
    }
    return { n: n, counts: counts, uni: uni, total: toks.length };
  }
  function normalize(map) {
    var tot = 0, k, out = [];
    for (k in map) tot += map[k];
    for (k in map) out.push({ word: k, count: map[k], p: map[k] / tot });
    out.sort(function (a, b) { return b.p - a.p || (a.word < b.word ? -1 : 1); });
    return out;
  }
  // Returns {list:[{word,count,p}], used:'the cat'|''} using the longest context that was seen, else all words.
  function nextWords(model, contextText) {
    var ctx = tokenizeWords(contextText), want = model.n - 1;
    for (var len = Math.min(want, ctx.length); len >= 1; len--) {
      var key = ctx.slice(ctx.length - len).join(' ');
      // contexts are stored with exactly `want` words, so only a full-length context can match
      if (len === want && model.counts[key]) return { list: normalize(model.counts[key]), used: key };
    }
    return { list: normalize(model.uni), used: '' };
  }
  function pickWord(list, r) {
    var acc = 0;
    for (var i = 0; i < list.length; i++) { acc += list[i].p; if (r < acc) return list[i].word; }
    return list[list.length - 1].word;
  }
  var MODELS = {};
  function modelFor(n) { return MODELS[n] || (MODELS[n] = buildNgram(ngramText, n)); }
  // Predict the next word from the longest context that the text has seen (n = 2 or 3), backing off to shorter ones.
  function predict(text, n) {
    var words = tokenizeWords(text);
    for (var k = Math.min(n, 3); k >= 2; k--) {
      if (words.length < k - 1) continue;
      var r = nextWords(modelFor(k), text);
      if (r.used) return { list: r.list, used: r.used, n: k };
    }
    return { list: normalize(modelFor(2).uni), used: '', n: 1 };
  }
  function generate(n, start, maxWords, r) {
    var words = tokenizeWords(start);
    if (!words.length) words = ['the'];
    var made = 0;
    while (made < maxWords) {
      var w = pickWord(predict(words.join(' '), n).list, r());
      words.push(w); made++;
      if (/^[.!?]$/.test(w) && made >= 4) break;
    }
    return joinWords(words);
  }
  function joinWords(words) { return words.join(' ').replace(/ ([.!?])/g, '$1'); }

  // (d) Tiny neural network: 2 inputs, H hidden neurons (tanh), 1 output (sigmoid), log loss.
  var DATASETS = {
    xor: [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]],
    and: [[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 1]],
    or: [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]]
  };
  function makeNet(H, seed) {
    var r = rng(seed), net = { H: H, W1: [], b1: [], W2: [], b2: 0 };
    for (var h = 0; h < H; h++) {
      net.W1.push([(r() * 2 - 1) * 1.5, (r() * 2 - 1) * 1.5]);
      net.b1.push((r() * 2 - 1) * 0.5);
      net.W2.push((r() * 2 - 1) * 1.5);
    }
    return net;
  }
  function netForward(net, x1, x2) {
    var a = [], z = net.b2;
    for (var h = 0; h < net.H; h++) {
      var v = Math.tanh(net.W1[h][0] * (x1 * 2 - 1) + net.W1[h][1] * (x2 * 2 - 1) + net.b1[h]);
      a.push(v); z += net.W2[h] * v;
    }
    return { a: a, p: sigmoid(z) };
  }
  function netLoss(net, data) {
    var L = 0;
    data.forEach(function (d) {
      var p = Math.min(Math.max(netForward(net, d[0], d[1]).p, 1e-9), 1 - 1e-9);
      L += -(d[2] ? Math.log(p) : Math.log(1 - p));
    });
    return L / data.length;
  }
  function netTrain(net, data, steps, lr) {
    var n = data.length;
    for (var s = 0; s < steps; s++) {
      var gW1 = [], gb1 = [], gW2 = [], gb2 = 0, h;
      for (h = 0; h < net.H; h++) { gW1.push([0, 0]); gb1.push(0); gW2.push(0); }
      for (var i = 0; i < n; i++) {
        var d = data[i], f = netForward(net, d[0], d[1]), dz = f.p - d[2];
        gb2 += dz;
        for (h = 0; h < net.H; h++) {
          gW2[h] += dz * f.a[h];
          var da = dz * net.W2[h] * (1 - f.a[h] * f.a[h]);
          gW1[h][0] += da * (d[0] * 2 - 1); gW1[h][1] += da * (d[1] * 2 - 1); gb1[h] += da;
        }
      }
      for (h = 0; h < net.H; h++) {
        net.W1[h][0] -= lr * gW1[h][0] / n; net.W1[h][1] -= lr * gW1[h][1] / n;
        net.b1[h] -= lr * gb1[h] / n; net.W2[h] -= lr * gW2[h] / n;
      }
      net.b2 -= lr * gb2 / n;
    }
    return net;
  }

  // (f) "temperature": low = stick to the favourite, high = flatter, more surprising.
  function applyTemperature(probs, T) {
    var w = probs.map(function (p) { return Math.pow(p, 1 / T); });
    var s = w.reduce(function (a, b) { return a + b; }, 0);
    return w.map(function (x) { return x / s; });
  }
  var COMMON = 'a an and are as at be but by can for from had has have he her his i if in is it its me my no not of on or our she so that the their them then there they this to up us was we were what when which who will with you your'.split(' ');
  function simpleTokens(text) {
    var parts = String(text).match(/[A-Za-z]+|[0-9]+|[^\sA-Za-z0-9]/g) || [], out = [];
    parts.forEach(function (w) {
      if (!/^[A-Za-z]+$/.test(w) || w.length <= 5 || COMMON.indexOf(w.toLowerCase()) >= 0) out.push(w);
      else for (var i = 0; i < w.length; i += 4) out.push(w.slice(i, i + 4));
    });
    return out;
  }

  var ngramText = 'the cat sat on the mat. the cat saw a bird on the fence. the bird flew over the house. the dog saw the cat on the mat. the dog ran to the park. the dog likes to play in the park. the kids play in the park after school. the kids like to read a book. the teacher read a book to the kids. the cat likes to sleep on the mat. the bird likes to sing on the fence. a kangaroo can jump over the fence. the kangaroo likes to jump in the park. the kids saw a kangaroo in the park. the kangaroo saw the dog and the dog ran to the house.';

  /* ---------------------------------------------------------------------------------------------
     Lessons. body/task are trusted HTML written for this page. Code strings start at column 0. */
  var lessons = [
    {
      id: 'l01', title: 'What is code?', blurb: 'Code is a list of exact instructions for a computer.',
      body: '<p><b>Code</b> is a list of instructions that a computer follows, one after another, exactly as written. A computer is very fast, but it is not clever: it cannot guess what you meant. So we must be exact.</p><p>We write code in a <b>programming language</b>. In this course we use <b>JavaScript</b>, the language that makes web pages come alive. Every instruction ends with a semicolon <code>;</code> and the computer reads from the top line to the bottom line.</p><p>The first instruction to learn is <code>console.log(...)</code>. It shows whatever is inside the brackets in the output box. Press <b>Run</b> to try it.</p>',
      example: `console.log("Hello, world!");
console.log("I am a computer. I follow instructions.");
`,
      task: 'Change the program so that it prints exactly: <code>I am learning to code</code>',
      starter: `console.log("Hello, world!");
`,
      solution: `console.log("I am learning to code");
`,
      hints: ['The text you want to show goes inside the quote marks, between the brackets.', 'Replace Hello, world! with I am learning to code. Keep the quote marks and the semicolon.'],
      check: { runs: [{ out: ['I am learning to code'] }] }
    },
    {
      id: 'l02', title: 'Printing output', blurb: 'Show text and numbers, one line at a time.',
      body: '<p>Each <code>console.log</code> prints on a new line, in the order you wrote them. You can print <b>text</b> (inside quote marks) and <b>numbers</b> (no quote marks). You can also print several things in one go by separating them with commas.</p><p>A line that starts with <code>//</code> is a <b>comment</b>. The computer ignores it. Comments are notes for humans.</p>',
      example: `// This line is a comment
console.log("Red");
console.log(42);
console.log("Score:", 42);
`,
      task: 'Print three lines: <code>Red</code>, then <code>Green</code>, then <code>Blue</code>. Each colour goes on its own line.',
      starter: `// Print Red, Green and Blue, one per line
`,
      solution: `console.log("Red");
console.log("Green");
console.log("Blue");
`,
      hints: ['You need three console.log lines.', 'console.log("Red"); then the same for Green and for Blue.'],
      check: { runs: [{ out: ['Red', 'Green', 'Blue'] }] }
    },
    {
      id: 'l03', title: 'Variables', blurb: 'Give a value a name so you can use it and change it.',
      body: '<p>A <b>variable</b> is a labelled box that holds a value. We make one with <code>let</code>, then a name, then <code>=</code>, then the value. The <code>=</code> sign here means &ldquo;put this value in the box&rdquo;, not &ldquo;is equal to&rdquo;.</p><p>You can change what is in the box later. The new value replaces the old one. Use <code>const</code> instead of <code>let</code> for a value that must never change.</p>',
      example: `let score = 10;
console.log(score);
score = score + 5;   // take the old score, add 5, store it back
console.log(score);
const pi = 3.14;     // const: cannot be changed later
console.log(pi);
`,
      task: 'Make a variable called <code>coins</code> that starts at 3. Then add 4 to it (so it changes) and print <code>coins</code>.',
      starter: `let coins = 3;
// now add 4 to coins, then print it
`,
      solution: `let coins = 3;
coins = coins + 4;
console.log(coins);
`,
      hints: ['To add 4 to a variable, write coins = coins + 4;', 'Finish with console.log(coins);'],
      check: { runs: [{ out: ['7'] }], vars: { coins: 7 } }
    },
    {
      id: 'l04', title: 'Numbers and maths', blurb: 'Add, subtract, multiply and divide with + - * /.',
      body: '<p>JavaScript is a fast calculator. Use <code>+</code> add, <code>-</code> subtract, <code>*</code> multiply and <code>/</code> divide. Just like in maths, multiplication and division happen before addition and subtraction, and you can use brackets <code>( )</code> to choose the order.</p><p>Numbers can be stored in variables and used in sums.</p>',
      example: `console.log(2 + 3 * 4);     // 14, multiply first
console.log((2 + 3) * 4);   // 20, brackets first
let price = 7;
let count = 3;
console.log(price * count); // 21
console.log(10 / 4);        // 2.5
`,
      task: 'The computer has already made two variables for you: <code>width</code> and <code>height</code> of a rectangle. Print the <b>area</b> (width times height). Your code must work for any width and height.',
      starter: `// width and height are ready to use
// Print the area of the rectangle
`,
      solution: `console.log(width * height);
`,
      hints: ['Area of a rectangle = width times height.', 'console.log(width * height);'],
      check: { runs: [{ given: { width: 8, height: 5 }, out: ['40'] }, { given: { width: 3, height: 3 }, out: ['9'] }, { given: { width: 12, height: 7 }, out: ['84'] }] }
    },
    {
      id: 'l05', title: 'Remainders and rounding', blurb: 'Use % for what is left over, and Math for rounding.',
      body: '<p>The <b>remainder</b> operator <code>%</code> gives what is left over after dividing. <code>17 % 5</code> is <code>2</code> because 5 goes into 17 three times (15) with 2 left over. It is great for checking if a number is even: <code>n % 2</code> is <code>0</code> for even numbers.</p><p>The <code>Math</code> tools round numbers: <code>Math.floor(x)</code> rounds down, <code>Math.ceil(x)</code> rounds up, <code>Math.round(x)</code> rounds to the nearest whole number. <code>Math.max(a, b)</code> gives the bigger one.</p>',
      example: `console.log(17 % 5);            // 2
console.log(Math.floor(17 / 5)); // 3
console.log(Math.round(2.6));    // 3
console.log(Math.max(4, 9));     // 9
`,
      task: 'You share <code>total</code> sweets equally between <code>kids</code> kids (both are given). Print how many sweets each kid gets, then on the next line how many are left over.',
      starter: `// total and kids are ready to use
// Line 1: sweets each kid gets. Line 2: sweets left over.
`,
      solution: `console.log(Math.floor(total / kids));
console.log(total % kids);
`,
      hints: ['Whole sweets each: round the division down with Math.floor.', 'Left over is total % kids.'],
      check: { runs: [{ given: { total: 47, kids: 5 }, out: ['9', '2'] }, { given: { total: 20, kids: 3 }, out: ['6', '2'] }, { given: { total: 10, kids: 5 }, out: ['2', '0'] }] }
    },
    {
      id: 'l06', title: 'Strings (text)', blurb: 'Join pieces of text and count letters.',
      body: '<p>A piece of text is called a <b>string</b>. It lives inside quote marks: <code>"hello"</code> or <code>\'hello\'</code>. Joining strings with <code>+</code> is called <b>concatenation</b>. Be careful: a space is a character too, so you often need <code>" "</code> between words.</p><p>A string has a <code>.length</code>, the number of characters (letters, spaces and symbols). You can also use backticks with <code>${ }</code> to drop a variable into text, like in the example.</p>',
      example: `let first = "Sam";
let last = "Lee";
let full = first + " " + last;
console.log(full);
console.log(full.length);   // 7
console.log(\`Hello, \${first}!\`);
`,
      task: 'The variables <code>first</code> and <code>last</code> hold a first name and a last name. Print the full name (first, a space, last). On the next line print how many characters the full name has, including the space.',
      starter: `// first and last are ready to use
`,
      solution: `let full = first + " " + last;
console.log(full);
console.log(full.length);
`,
      hints: ['Join with + and put " " (a space) in the middle.', 'Store the full name in a variable, then print it and print full.length.'],
      check: { runs: [{ given: { first: 'Ada', last: 'Lovelace' }, out: ['Ada Lovelace', '12'] }, { given: { first: 'Sam', last: 'Lee' }, out: ['Sam Lee', '7'] }] }
    },
    {
      id: 'l07', title: 'Comparing values', blurb: 'Ask yes/no questions: true or false.',
      body: '<p>A comparison asks a question and the answer is always <code>true</code> or <code>false</code>. These are called <b>booleans</b>.</p><ul><li><code>a &gt; b</code> bigger than, <code>a &lt; b</code> smaller than</li><li><code>a &gt;= b</code> bigger or equal, <code>a &lt;= b</code> smaller or equal</li><li><code>a === b</code> exactly equal, <code>a !== b</code> not equal</li></ul><p>Watch out: a single <code>=</code> stores a value, but <code>===</code> compares two values.</p>',
      example: `console.log(5 > 3);       // true
console.log(5 === 5);     // true
console.log(5 === "5");   // false (number vs text)
console.log("a" !== "b"); // true
`,
      task: 'The variable <code>age</code> is given. On the first line print whether <code>age</code> is 13 or more. On the second line print whether <code>age</code> is exactly 10.',
      starter: `// age is ready to use
`,
      solution: `console.log(age >= 13);
console.log(age === 10);
`,
      hints: ['age >= 13 is already a true/false answer, so you can print it directly.', 'Use === for exactly equal.'],
      check: { runs: [{ given: { age: 10 }, out: ['false', 'true'] }, { given: { age: 13 }, out: ['true', 'false'] }, { given: { age: 7 }, out: ['false', 'false'] }] }
    },
    {
      id: 'l08', title: 'if and else', blurb: 'Make the computer choose what to do.',
      body: '<p>An <code>if</code> statement runs some code only when a comparison is <code>true</code>. Add <code>else</code> for what to do otherwise, and <code>else if</code> for extra choices. The computer checks from the top and stops at the first one that is true.</p><p>The instructions for each choice go inside curly brackets <code>{ }</code>.</p>',
      example: `let hour = 15;
if (hour < 12) {
  console.log("Good morning");
} else if (hour < 18) {
  console.log("Good afternoon");
} else {
  console.log("Good evening");
}
`,
      task: 'The variable <code>temp</code> is the temperature. Print <code>Hot</code> if it is 30 or more, <code>Warm</code> if it is 20 or more (but under 30), and <code>Cold</code> otherwise.',
      starter: `// temp is ready to use
`,
      solution: `if (temp >= 30) {
  console.log("Hot");
} else if (temp >= 20) {
  console.log("Warm");
} else {
  console.log("Cold");
}
`,
      hints: ['Check the biggest case first: if (temp >= 30) { ... }', 'Then else if (temp >= 20) { ... } and finally else { ... }'],
      check: { runs: [{ given: { temp: 35 }, out: ['Hot'] }, { given: { temp: 30 }, out: ['Hot'] }, { given: { temp: 25 }, out: ['Warm'] }, { given: { temp: 20 }, out: ['Warm'] }, { given: { temp: 19 }, out: ['Cold'] }, { given: { temp: 0 }, out: ['Cold'] }] }
    },
    {
      id: 'l09', title: 'and, or, not', blurb: 'Combine questions with && || and !',
      body: '<p>You can combine true/false questions:</p><ul><li><code>a &amp;&amp; b</code> (and): true only if <b>both</b> are true</li><li><code>a || b</code> (or): true if <b>at least one</b> is true</li><li><code>!a</code> (not): flips true to false and false to true</li></ul>',
      example: `let age = 10;
let hasTicket = true;
if (age >= 8 && hasTicket) {
  console.log("Welcome in!");
}
console.log(age < 5 || age > 60);  // false
console.log(!hasTicket);           // false
`,
      task: 'The variables <code>age</code> and <code>hasTicket</code> (true or false) are given. Print <code>Enter</code> if the person is 8 or older <b>and</b> has a ticket. Otherwise print <code>Stay out</code>.',
      starter: `// age and hasTicket are ready to use
`,
      solution: `if (age >= 8 && hasTicket) {
  console.log("Enter");
} else {
  console.log("Stay out");
}
`,
      hints: ['Both things must be true, so use &&.', 'if (age >= 8 && hasTicket) { ... } else { ... }'],
      check: { runs: [{ given: { age: 10, hasTicket: true }, out: ['Enter'] }, { given: { age: 10, hasTicket: false }, out: ['Stay out'] }, { given: { age: 5, hasTicket: true }, out: ['Stay out'] }, { given: { age: 8, hasTicket: true }, out: ['Enter'] }] }
    },
    {
      id: 'l10', title: 'for loops', blurb: 'Repeat instructions without copy and paste.',
      body: '<p>A <b>loop</b> repeats code. A <code>for</code> loop has three parts in its brackets: where to start, when to keep going, and how to step.</p><p><code>for (let i = 1; i &lt;= 5; i++)</code> means: start with <code>i</code> at 1, keep going while <code>i</code> is 5 or less, and after each round add 1 to <code>i</code> (<code>i++</code> is short for <code>i = i + 1</code>).</p>',
      example: `for (let i = 1; i <= 5; i++) {
  console.log("Round " + i);
}
`,
      task: 'The variable <code>n</code> is given. Print the numbers from 1 up to <code>n</code>, one per line.',
      starter: `// n is ready to use
`,
      solution: `for (let i = 1; i <= n; i++) {
  console.log(i);
}
`,
      hints: ['Start i at 1 and keep going while i <= n.', 'for (let i = 1; i <= n; i++) { console.log(i); }'],
      check: { runs: [{ given: { n: 3 }, out: ['1', '2', '3'] }, { given: { n: 6 }, out: ['1', '2', '3', '4', '5', '6'] }, { given: { n: 1 }, out: ['1'] }] }
    },
    {
      id: 'l11', title: 'while loops', blurb: 'Repeat for as long as something is true.',
      body: '<p>A <code>while</code> loop keeps repeating as long as its question is <code>true</code>. Use it when you do not know in advance how many rounds you need. Make sure something inside the loop changes, or it will never stop! (Do not worry: this page stops any program that runs for more than 2 seconds.)</p>',
      example: `let x = 1;
while (x < 50) {
  console.log(x);
  x = x * 3;
}
`,
      task: 'The variable <code>start</code> is given. Print <code>start</code>, then keep doubling it and printing it, but only while the number is still <b>less than 100</b>. For example, from 5 you print 5, 10, 20, 40, 80. If <code>start</code> is already 100 or more, print nothing.',
      starter: `// start is ready to use
`,
      solution: `let x = start;
while (x < 100) {
  console.log(x);
  x = x * 2;
}
`,
      hints: ['Copy start into your own variable, like let x = start;', 'while (x < 100) { print x, then x = x * 2 }'],
      check: { runs: [{ given: { start: 1 }, out: ['1', '2', '4', '8', '16', '32', '64'] }, { given: { start: 5 }, out: ['5', '10', '20', '40', '80'] }, { given: { start: 150 }, out: [] }] }
    },
    {
      id: 'l12', title: 'Arrays (lists)', blurb: 'Keep many values together in a list.',
      body: '<p>An <b>array</b> is a list of values in square brackets, separated by commas. Each item has a position number called an <b>index</b>, and counting starts at <b>0</b>, not 1. So <code>fruits[0]</code> is the first item.</p><ul><li><code>fruits.length</code> is how many items there are</li><li><code>fruits.push("kiwi")</code> adds an item at the end</li><li><code>fruits.pop()</code> removes the last item</li></ul>',
      example: `let fruits = ["apple", "banana", "cherry"];
console.log(fruits[0]);      // apple
console.log(fruits.length);  // 3
fruits.push("kiwi");
console.log(fruits);
`,
      task: 'Make an array called <code>colors</code> holding <code>"red"</code>, <code>"green"</code>, <code>"blue"</code>. Add <code>"pink"</code> to the end with <code>push</code>. Then print how many items are in the array.',
      starter: `// make the colors array here
`,
      solution: `let colors = ["red", "green", "blue"];
colors.push("pink");
console.log(colors.length);
`,
      hints: ['let colors = ["red", "green", "blue"];', 'colors.push("pink"); then console.log(colors.length);'],
      check: { runs: [{ out: ['4'] }], vars: { colors: ['red', 'green', 'blue', 'pink'] } }
    },
    {
      id: 'l13', title: 'Looping over arrays', blurb: 'Do something with every item in a list.',
      body: '<p>Loops and arrays are best friends. The easiest way to visit every item is <code>for (let item of list)</code>: each round, <code>item</code> holds the next value. A common pattern is the <b>running total</b>: start a variable at 0 and add to it inside the loop.</p>',
      example: `let scores = [4, 8, 15];
let total = 0;
for (let s of scores) {
  total = total + s;
}
console.log(total);  // 27
`,
      task: 'The array <code>nums</code> is given. Print the <b>sum</b> of all its numbers. An empty list has sum 0.',
      starter: `// nums is ready to use (a list of numbers)
`,
      solution: `let total = 0;
for (let n of nums) {
  total = total + n;
}
console.log(total);
`,
      hints: ['Start with let total = 0;', 'for (let n of nums) { total = total + n; } then print total.'],
      check: { runs: [{ given: { nums: [3, 4, 5] }, out: ['12'] }, { given: { nums: [10, 20] }, out: ['30'] }, { given: { nums: [] }, out: ['0'] }, { given: { nums: [-1, 1, 5] }, out: ['5'] }] }
    },
    {
      id: 'l14', title: 'Functions', blurb: 'Package instructions under a name and reuse them.',
      body: '<p>A <b>function</b> is a named set of instructions you can run again and again. You <b>define</b> it once with the word <code>function</code>, then <b>call</b> it by writing its name and brackets. Information goes in through <b>parameters</b> (the names inside the brackets when defining) and <b>arguments</b> (the actual values you pass when calling).</p>',
      example: `function greet(name) {
  console.log("Hello, " + name + "!");
}
greet("Mia");
greet("Leo");
`,
      task: 'Write a function called <code>sayHi</code> that takes a <code>name</code> and prints <code>Hi, </code> then the name then <code>!</code>. For example <code>sayHi("Mia")</code> prints <code>Hi, Mia!</code>',
      starter: `function sayHi(name) {
  // print Hi, name!
}
`,
      solution: `function sayHi(name) {
  console.log("Hi, " + name + "!");
}
`,
      hints: ['Inside the function, use console.log.', 'console.log("Hi, " + name + "!");'],
      check: { fn: { name: 'sayHi', cases: [{ args: ['Mia'], out: ['Hi, Mia!'] }, { args: ['Leo'], out: ['Hi, Leo!'] }, { args: ['Dr. Who'], out: ['Hi, Dr. Who!'] }] } }
    },
    {
      id: 'l15', title: 'Returning values', blurb: 'Make a function give an answer back.',
      body: '<p>Printing shows something on the screen, but the program cannot use it afterwards. A function can instead <b>return</b> a value: it hands the answer back to the place where it was called, and the function stops there.</p><p>Returned values can be stored in variables or used in sums, which makes functions like small machines: values in, answer out.</p>',
      example: `function double(n) {
  return n * 2;
}
let a = double(21);
console.log(a);                 // 42
console.log(double(5) + 1);     // 11
`,
      task: 'Write a function <code>rectArea(w, h)</code> that <b>returns</b> the area (w times h). It should return the answer, not print it.',
      starter: `function rectArea(w, h) {
  // return the area
}
`,
      solution: `function rectArea(w, h) {
  return w * h;
}
`,
      hints: ['Use the word return followed by the answer.', 'return w * h;'],
      check: { fn: { name: 'rectArea', cases: [{ args: [8, 5], ret: 40 }, { args: [3, 3], ret: 9 }, { args: [0, 4], ret: 0 }, { args: [2.5, 4], ret: 10 }] } }
    },
    {
      id: 'l16', title: 'Functions that decide', blurb: 'Combine functions and if to answer yes/no questions.',
      body: '<p>A function can return <code>true</code> or <code>false</code>. Functions like this are called <b>checks</b> and usually have names starting with <code>is</code> or <code>has</code>. You can return a comparison directly, without an <code>if</code>.</p>',
      example: `function isAdult(age) {
  return age >= 18;
}
console.log(isAdult(20));  // true
console.log(isAdult(9));   // false
`,
      task: 'Write a function <code>isEven(n)</code> that returns <code>true</code> if the whole number <code>n</code> is even and <code>false</code> if it is odd. Hint: think about the remainder when dividing by 2.',
      starter: `function isEven(n) {
  // return true or false
}
`,
      solution: `function isEven(n) {
  return n % 2 === 0;
}
`,
      hints: ['An even number has remainder 0 when divided by 2.', 'return n % 2 === 0;'],
      check: { fn: { name: 'isEven', cases: [{ args: [4], ret: true }, { args: [7], ret: false }, { args: [0], ret: true }, { args: [-2], ret: true }, { args: [-3], ret: false }, { args: [101], ret: false }] } }
    },
    {
      id: 'l17', title: 'Objects', blurb: 'Group related facts together with names.',
      body: '<p>An <b>object</b> stores related facts as <b>properties</b>, each with a name and a value, inside curly brackets. Read a property with a dot: <code>pet.name</code>. Change one by assigning to it: <code>pet.age = 4</code>.</p><p>Arrays are lists in order; objects are labelled facts about one thing. You can mix them, for example an array of objects.</p>',
      example: `let pet = { name: "Milo", legs: 4 };
console.log(pet.name);   // Milo
pet.legs = 3;
pet.sound = "woof";      // add a new property
console.log(pet);
`,
      task: 'Make an object called <code>book</code> with <code>title</code> set to <code>"Kangaroo Tales"</code> and <code>pages</code> set to <code>120</code>. Then change <code>pages</code> to <code>150</code> and print the title.',
      starter: `// make the book object here
`,
      solution: `let book = { title: "Kangaroo Tales", pages: 120 };
book.pages = 150;
console.log(book.title);
`,
      hints: ['let book = { title: "Kangaroo Tales", pages: 120 };', 'book.pages = 150; then console.log(book.title);'],
      check: { runs: [{ out: ['Kangaroo Tales'] }], vars: { book: { title: 'Kangaroo Tales', pages: 150 } } }
    },
    {
      id: 'l18', title: 'String methods', blurb: 'Built-in tools for changing and searching text.',
      body: '<p>Strings come with ready-made tools called <b>methods</b>. A method is used with a dot after the value. They do not change the original string; they give back a new one.</p><ul><li><code>"hi".toUpperCase()</code> gives <code>"HI"</code>; <code>toLowerCase()</code> does the opposite</li><li><code>"  hi ".trim()</code> removes spaces from both ends</li><li><code>"kangaroo".includes("roo")</code> is <code>true</code></li><li><code>"kangaroo".slice(0, 3)</code> gives <code>"kan"</code> (from index 0 up to, not including, 3)</li><li><code>"a-b-c".split("-")</code> gives the array <code>["a","b","c"]</code></li></ul>',
      example: `let word = "  Kangaroo ";
console.log(word.trim());               // Kangaroo
console.log(word.trim().toUpperCase()); // KANGAROO
console.log("kangaroo".slice(0, 3));    // kan
console.log("a-b-c".split("-"));
`,
      task: 'Write a function <code>shout(text)</code> that removes spaces from both ends of <code>text</code>, makes it UPPER CASE, and adds <code>!</code> at the end. <code>shout("  hello ")</code> returns <code>"HELLO!"</code>.',
      starter: `function shout(text) {
  // return the shouted text
}
`,
      solution: `function shout(text) {
  return text.trim().toUpperCase() + "!";
}
`,
      hints: ['Chain the methods: text.trim().toUpperCase()', 'Then add "!" with + and return the result.'],
      check: { fn: { name: 'shout', cases: [{ args: ['hi'], ret: 'HI!' }, { args: ['  hello '], ret: 'HELLO!' }, { args: ['Kangaroo'], ret: 'KANGAROO!' }, { args: [''], ret: '!' }] } }
    },
    {
      id: 'l19', title: 'Array methods: filter', blurb: 'Keep only the items you want.',
      body: '<p>Arrays have handy methods too. <code>list.includes(x)</code> asks if <code>x</code> is in the list. <code>list.join(", ")</code> glues the items into one string. <code>list.filter(test)</code> makes a <b>new array</b> with only the items for which the test returns <code>true</code>.</p><p>The test is a small function. The short arrow form <code>n =&gt; n &gt; 2</code> means &ldquo;given n, return n &gt; 2&rdquo;.</p>',
      example: `let nums = [1, 5, 8, 3, 10];
let big = nums.filter(n => n > 4);
console.log(big);                    // [ 5, 8, 10 ]
console.log(nums.includes(3));       // true
console.log(big.join(" and "));      // 5 and 8 and 10
`,
      task: 'Write a function <code>onlyEven(arr)</code> that returns a new array holding only the even numbers from <code>arr</code>, in the same order.',
      starter: `function onlyEven(arr) {
  // return a new array with only the even numbers
}
`,
      solution: `function onlyEven(arr) {
  return arr.filter(n => n % 2 === 0);
}
`,
      hints: ['arr.filter(n => ...) keeps items for which the test is true.', 'The test is n % 2 === 0'],
      check: { fn: { name: 'onlyEven', cases: [{ args: [[1, 2, 3, 4, 5, 6]], ret: [2, 4, 6] }, { args: [[]], ret: [] }, { args: [[1, 3]], ret: [] }, { args: [[10, 15, 20]], ret: [10, 20] }] } }
    },
    {
      id: 'l20', title: 'Array methods: map', blurb: 'Turn every item into something new.',
      body: '<p><code>list.map(change)</code> makes a <b>new array of the same length</b>, where each item is the result of applying <code>change</code> to the matching old item. The original array is not touched.</p><p>A good way to remember: <b>filter</b> decides which items stay (the new list may be shorter), <b>map</b> changes every item (same length).</p>',
      example: `let nums = [1, 2, 3];
let doubled = nums.map(n => n * 2);
console.log(doubled);   // [ 2, 4, 6 ]
let names = ["ann", "bo"];
console.log(names.map(s => s.toUpperCase()));
`,
      task: 'Write a function <code>squares(arr)</code> that returns a new array with each number multiplied by itself. <code>squares([1, 2, 3])</code> returns <code>[1, 4, 9]</code>.',
      starter: `function squares(arr) {
  // return the squares
}
`,
      solution: `function squares(arr) {
  return arr.map(n => n * n);
}
`,
      hints: ['arr.map(n => ...) changes each item.', 'n => n * n'],
      check: { fn: { name: 'squares', cases: [{ args: [[1, 2, 3]], ret: [1, 4, 9] }, { args: [[]], ret: [] }, { args: [[5]], ret: [25] }, { args: [[-2, 0, 10]], ret: [4, 0, 100] }] } }
    },
    {
      id: 'l21', title: 'Mini project: FizzBuzz', blurb: 'A famous beginner puzzle that uses loops and ifs.',
      body: '<p>FizzBuzz is a classic test for new programmers. Count from 1 to <i>n</i>, but: for multiples of 3 say <code>Fizz</code>, for multiples of 5 say <code>Buzz</code>, and for multiples of both 3 and 5 say <code>FizzBuzz</code>. For every other number, say the number.</p><p>The trick: check the &ldquo;both&rdquo; case <b>first</b>. Otherwise 15 would be caught by the Fizz rule and never reach FizzBuzz.</p>',
      example: `for (let i = 1; i <= 15; i++) {
  if (i % 15 === 0) console.log("FizzBuzz");
  else if (i % 3 === 0) console.log("Fizz");
  else if (i % 5 === 0) console.log("Buzz");
  else console.log(i);
}
`,
      task: 'Write a function <code>fizzbuzz(n)</code> that <b>returns an array</b> of the answers for 1 to <code>n</code>. Numbers should be stored as text, for example <code>fizzbuzz(5)</code> returns <code>["1", "2", "Fizz", "4", "Buzz"]</code>.',
      starter: `function fizzbuzz(n) {
  let result = [];
  // fill result, then return it
}
`,
      solution: `function fizzbuzz(n) {
  let result = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) result.push("FizzBuzz");
    else if (i % 3 === 0) result.push("Fizz");
    else if (i % 5 === 0) result.push("Buzz");
    else result.push(String(i));
  }
  return result;
}
`,
      hints: ['Loop i from 1 to n and push one item per round.', 'Check i % 15 === 0 first, then % 3, then % 5. Use String(i) for plain numbers. Finally return result.'],
      check: { fn: { name: 'fizzbuzz', cases: [{ args: [5], ret: ['1', '2', 'Fizz', '4', 'Buzz'] }, { args: [15], ret: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'] }, { args: [1], ret: ['1'] }, { args: [0], ret: [] }] } }
    },
    {
      id: 'l22', title: 'Mini project: guess the number', blurb: 'The logic behind a number-guessing game.',
      body: '<p>In a guessing game the computer picks a secret number and you guess. After each guess it says <i>too low</i>, <i>too high</i> or <i>correct</i>. The brain of the game is a small function that compares the guess with the secret.</p><p>The example below plays a whole game by itself using a clever strategy: always guess the middle of the range that is still possible. This halves the choices each time, so any number from 1 to 100 is found in at most 7 guesses!</p>',
      example: `function checkGuess(secret, guess) {
  if (guess < secret) return "too low";
  if (guess > secret) return "too high";
  return "correct";
}
let secret = 37, low = 1, high = 100, tries = 0;
while (true) {
  let guess = Math.floor((low + high) / 2);
  tries++;
  let answer = checkGuess(secret, guess);
  console.log("Guess " + guess + ": " + answer);
  if (answer === "correct") break;
  if (answer === "too low") low = guess + 1;
  else high = guess - 1;
}
console.log("Found it in " + tries + " guesses");
`,
      task: 'Write the function <code>checkGuess(secret, guess)</code>. It returns <code>"too low"</code> if the guess is below the secret, <code>"too high"</code> if above, and <code>"correct"</code> if equal.',
      starter: `function checkGuess(secret, guess) {
  // return "too low", "too high" or "correct"
}
`,
      solution: `function checkGuess(secret, guess) {
  if (guess < secret) return "too low";
  if (guess > secret) return "too high";
  return "correct";
}
`,
      hints: ['Compare guess with secret using <, > and ===.', 'if (guess < secret) return "too low"; and so on. The last line can return "correct".'],
      check: { fn: { name: 'checkGuess', cases: [{ args: [50, 20], ret: 'too low' }, { args: [50, 80], ret: 'too high' }, { args: [50, 50], ret: 'correct' }, { args: [1, 2], ret: 'too high' }, { args: [100, 99], ret: 'too low' }] } }
    },
    {
      id: 'l23', title: 'Debugging basics', blurb: 'Find and fix mistakes (bugs) in code.',
      body: '<p>A mistake in code is called a <b>bug</b>, and finding it is <b>debugging</b>. Every programmer, even experts, spends a lot of time on it. Here is a simple routine:</p><ol><li><b>Read the error message.</b> It often says what and where, like <code>ReferenceError: x is not defined</code> (a name was misspelled or never created).</li><li><b>Print values</b> with <code>console.log</code> to see what the program really does, not what you hoped it does.</li><li><b>Test small cases</b> where you know the answer, for example 1, 0 and 5.</li><li><b>Change one thing at a time</b>, then run again.</li></ol><p>Common bugs: off-by-one in loops (<code>&lt;</code> instead of <code>&lt;=</code>), wrong starting value, a typo in a name, and forgetting <code>return</code>.</p>',
      example: `let total = 0;
for (let i = 1; i <= 3; i++) {
  console.log("i is", i, "total is", total);  // peek inside the loop
  total = total + i;
}
console.log(totl);   // typo! read the error message below
`,
      task: 'This function should return 1 + 2 + ... + n, but it has <b>two bugs</b>. Find and fix them so that <code>sumTo(5)</code> returns 15.',
      starter: `function sumTo(n) {
  let total = 1;
  for (let i = 1; i < n; i++) {
    total = total + i;
  }
  return total;
}
`,
      solution: `function sumTo(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) {
    total = total + i;
  }
  return total;
}
`,
      hints: ['Try sumTo(1) by hand. What should it be, and what does this code give?', 'The total should start at 0, and the loop should include n itself (use <= instead of <).'],
      check: { fn: { name: 'sumTo', cases: [{ args: [5], ret: 15 }, { args: [1], ret: 1 }, { args: [10], ret: 55 }, { args: [0], ret: 0 }, { args: [100], ret: 5050 }] } }
    },
    {
      id: 'l24', title: 'Putting it all together', blurb: 'A word puzzle using strings, loops and functions.',
      body: '<p>Time to combine everything. A <b>palindrome</b> reads the same forwards and backwards, like <i>level</i> or <i>Racecar</i>. To check one, a good plan is: (1) make everything lower case, (2) remove the spaces, (3) compare the text with its reverse.</p><p>Strings have no reverse method, but arrays do. So turn the string into an array of letters with <code>split("")</code>, reverse it with <code>reverse()</code>, and glue it back with <code>join("")</code>.</p>',
      example: `let word = "kayak";
let backwards = word.split("").reverse().join("");
console.log(backwards);            // kayak
console.log(word === backwards);   // true
`,
      task: 'Write <code>isPalindrome(text)</code> that returns <code>true</code> if the text reads the same forwards and backwards, ignoring capital letters and spaces. For example <code>"Racecar"</code> and <code>"A man a plan a canal Panama"</code> are palindromes.',
      starter: `function isPalindrome(text) {
  // return true or false
}
`,
      solution: `function isPalindrome(text) {
  let clean = text.toLowerCase().split(" ").join("");
  let backwards = clean.split("").reverse().join("");
  return clean === backwards;
}
`,
      hints: ['Make a cleaned copy: lower case, with the spaces removed (split(" ").join("")).', 'Compare the cleaned text with its reverse, then return the comparison.'],
      check: { fn: { name: 'isPalindrome', cases: [{ args: ['level'], ret: true }, { args: ['Racecar'], ret: true }, { args: ['A man a plan a canal Panama'], ret: true }, { args: ['hello'], ret: false }, { args: ['Kangaroo'], ret: false }, { args: ['ab'], ret: false }] } }
    }
  ];

  var turtleLessons = [
    {
      id: 't1', turtle: true, title: 'Draw a square', blurb: 'Your first drawing with forward and turn.',
      body: '<p>Meet the <b>turtle</b>. It starts in the middle of the canvas, facing right, with its pen down. You steer it with three commands:</p><ul><li><code>forward(n)</code> moves <code>n</code> steps and draws a line</li><li><code>turn(degrees)</code> turns <b>right</b> (clockwise) by that angle. A full circle is 360 degrees.</li><li><code>color("red")</code> changes the pen colour for lines drawn after it</li></ul><p>There are also <code>left(deg)</code>, <code>back(n)</code>, <code>penUp()</code> and <code>penDown()</code>. A loop saves a lot of typing!</p>',
      example: `// a line, a turn, and another line
color("blue");
forward(80);
turn(90);
forward(80);
`,
      task: 'Draw a <b>square</b> with sides of 100 steps. The grey lines show the target. Hint: 4 sides and 4 right-angle turns.',
      starter: `// draw a square with sides of 100
`,
      solution: `for (let i = 0; i < 4; i++) {
  forward(100);
  turn(90);
}
`,
      hints: ['A square has 4 equal sides and each turn is 90 degrees.', 'Repeat 4 times: forward(100); turn(90);'],
      check: { turtle: { colors: false } }
    },
    {
      id: 't2', turtle: true, title: 'Draw a triangle', blurb: 'Find the turning angle for an equilateral triangle.',
      body: '<p>The turtle turns by the <b>outside</b> angle at each corner. Going all the way round a shape, the turtle always turns a total of 360 degrees. For a square that is 4 corners of 90. For a triangle with 3 equal corners it is 360 divided by 3.</p>',
      example: `// a pentagon: 5 sides, 360 / 5 = 72 degrees
for (let i = 0; i < 5; i++) {
  forward(60);
  turn(360 / 5);
}
`,
      task: 'Draw an <b>equilateral triangle</b> (3 equal sides) with sides of 100 steps.',
      starter: `// draw a triangle with sides of 100
`,
      solution: `for (let i = 0; i < 3; i++) {
  forward(100);
  turn(120);
}
`,
      hints: ['3 corners share a total turn of 360 degrees.', 'turn(120), three times.'],
      check: { turtle: { colors: false } }
    },
    {
      id: 't3', turtle: true, title: 'Draw a star', blurb: 'A five-pointed star with one big turn.',
      body: '<p>A star made of one continuous line has 5 points and the turtle turns <b>144 degrees</b> each time. That is a big turn, more than a right angle, so the turtle skips corners and draws a pentagram. After 5 times it has turned 720 degrees, which is exactly 2 full circles, so it ends up back where it began.</p>',
      example: `color("orange");
for (let i = 0; i < 5; i++) {
  forward(70);
  turn(144);
}
`,
      task: 'Draw the same kind of <b>five-pointed star</b>, but with sides of 100 steps.',
      starter: `// draw a star: 5 lines of 100, turning 144 each time
`,
      solution: `for (let i = 0; i < 5; i++) {
  forward(100);
  turn(144);
}
`,
      hints: ['5 lines, each 100 steps long.', 'After each line turn(144).'],
      check: { turtle: { colors: false } }
    },
    {
      id: 't4', turtle: true, title: 'Draw a spiral', blurb: 'A loop where the line gets longer every time.',
      body: '<p>A loop variable can be used inside the loop. If <code>i</code> counts 1, 2, 3, &hellip; then <code>forward(i * 5)</code> draws a line that gets longer each round. Combined with a 90 degree turn, you get a square spiral.</p>',
      example: `for (let i = 1; i <= 10; i++) {
  forward(i * 5);
  turn(90);
}
`,
      task: 'Draw a <b>square spiral</b>: for <code>i</code> from 1 to 30, go <code>forward(i * 5)</code> and then <code>turn(90)</code>.',
      starter: `// for i from 1 to 30: forward(i * 5), turn(90)
`,
      solution: `for (let i = 1; i <= 30; i++) {
  forward(i * 5);
  turn(90);
}
`,
      hints: ['Start the loop at 1 and keep going while i <= 30.', 'for (let i = 1; i <= 30; i++) { forward(i * 5); turn(90); }'],
      check: { turtle: { colors: false } }
    },
    {
      id: 't5', turtle: true, title: 'Colourful square', blurb: 'Change colour between sides.',
      body: '<p><code>color("name")</code> changes the colour of everything drawn after it. Basic names such as <code>"red"</code>, <code>"green"</code>, <code>"blue"</code>, <code>"orange"</code>, <code>"purple"</code> and <code>"black"</code> work. You can also use a code like <code>"#ff8800"</code>.</p>',
      example: `color("red");
forward(60);
color("green");
forward(60);
`,
      task: 'Draw a square with sides of 100 where the four sides, in order, are <code>"red"</code>, <code>"green"</code>, <code>"blue"</code> and <code>"orange"</code>.',
      starter: `// four sides of 100: red, green, blue, orange
`,
      solution: `let colors = ["red", "green", "blue", "orange"];
for (let i = 0; i < 4; i++) {
  color(colors[i]);
  forward(100);
  turn(90);
}
`,
      hints: ['Set the colour before drawing each side.', 'Keep the four colours in an array and use colors[i] inside the loop.'],
      check: { turtle: { colors: true } }
    }
  ];

  /* ---------------------------------------------------------------------------------------------
     Quiz: thinking carefully about AI. One correct answer each. */
  var quiz = [
    { q: 'A chatbot confidently names a book that does not exist, with a real-sounding author. What is this called?', o: ['A hallucination', 'A rhyme', 'A download', 'A password'], a: 0, why: 'AI tools sometimes produce text that sounds right but is made up. This is called a hallucination. Always check important facts.' },
    { q: 'An AI tells you a surprising fact for your school project. What is the best next step?', o: ['Copy it, it is from a computer so it is right', 'Check it in a reliable source such as a good book, an encyclopedia or a teacher', 'Ask the same AI again and trust it if it repeats itself', 'Delete the project'], a: 1, why: 'A second source you trust is the way to check. Asking the same tool again does not prove anything, because it can repeat the same mistake.' },
    { q: 'Which of these is it NOT a good idea to type into a chatbot?', o: ['A question about volcanoes', 'Your home address and phone number', 'A request to explain fractions', 'A request for a story about a dragon'], a: 1, why: 'Keep private details such as your full name, address, school, phone number and passwords to yourself. Chats may be stored and read later.' },
    { q: 'A face-recognition tool works well for some people and badly for others. A likely reason is:', o: ['The computer is in a bad mood', 'The examples it learned from did not include enough people like them', 'Faces are random', 'It was switched off'], a: 1, why: 'AI learns from examples. If the training examples leave some groups out, the AI can be less accurate for them. This is called bias.' },
    { q: 'Which sentence about AI is the most accurate?', o: ['AI understands the world exactly like a person does', 'AI finds patterns in lots of examples and uses them to make predictions', 'AI always tells the truth', 'AI can never make a mistake'], a: 1, why: 'Machine learning finds patterns in data. It can be impressively useful but it is not a person, and it can be wrong.' },
    { q: 'You are stuck on a maths homework question. Which use of an AI helper is the smartest for learning?', o: ['Ask it for the answer and copy it', 'Ask it to explain the idea, then try the question yourself', 'Ask it to do all your homework', 'Never use it, ever'], a: 1, why: 'Using AI as a patient explainer helps you learn. Copying answers does not teach you anything, and your school may have rules about it, so follow them.' },
    { q: 'You see a very realistic photo of an animal doing something impossible. What should you think?', o: ['It must be real because photos cannot lie', 'It could be edited or made by AI, so check where it came from', 'Only videos can be fake', 'Photos on the internet are always real'], a: 1, why: 'Pictures, audio and video can now be made or edited by AI. Look for the original source before you believe or share something amazing.' },
    { q: 'You disagree with a chatbot and it immediately says sorry and changes its answer. What does that tell you?', o: ['Nothing certain. It may have been right at first, so check the facts', 'You are definitely correct', 'The first answer was definitely wrong', 'The chatbot is broken forever'], a: 0, why: 'Chatbots can be talked into changing an answer even when the first one was right. Always check with a reliable source.' },
    { q: 'Who should check an AI answer before it is used for something important?', o: ['Nobody, the AI is responsible', 'You (a person), using other sources', 'The computer, automatically', 'Only the company that made it'], a: 1, why: 'People stay responsible for what they use and share. AI is a tool, and a person should double check the important parts.' },
    { q: 'A website asks you to upload a photo of your face so it can "train its AI". What should you do?', o: ['Upload it right away', 'Stop and ask a trusted adult first', 'Upload photos of your friends too', 'Type your address as well'], a: 1, why: 'Photos of faces are personal data. Always ask a parent, carer or teacher before sharing them with any website or app.' },
    { q: 'Why might a chatbot not know about something that happened last week?', o: ['It is lazy', 'It learned from data that stopped at a certain date, so it can be out of date', 'News is secret', 'It only knows about the future'], a: 1, why: 'A chatbot learns from text collected up to some date. Unless it can look things up, it may not know about recent events.' },
    { q: 'You read a paragraph that sounds smooth and confident. Can you tell for sure whether a human or an AI wrote it?', o: ['Yes, AI text is always full of mistakes', 'Yes, humans always write messy text', 'No. Good writing can come from either, so judge the facts, not just the style', 'Yes, by counting the words'], a: 2, why: 'Both people and AI can write clearly or badly. What matters is whether the content is true and useful, so check the facts and the source.' },
    { q: 'An AI picks winners for a school club using past winners as its examples, and past winners were almost all from one group. What could go wrong?', o: ['It will treat everyone fairly because it is a computer', 'It may keep favouring that group, repeating the old unfairness', 'It will pick nobody', 'It will become a human'], a: 1, why: 'AI copies the patterns in its examples, including unfair ones. People should check the results and fix the data.' }
  ];

  var api = {
    lessons: lessons, turtle: turtleLessons, quiz: quiz, ngramText: ngramText,
    workerSource: '(' + workerMain.toString() + ')();',
    ml: {
      rng: rng, sigmoid: sigmoid, bestThreshold: bestThreshold, thresholdAccuracy: thresholdAccuracy,
      logisticP: logisticP, logisticStats: logisticStats, trainLogistic: trainLogistic,
      tokenizeWords: tokenizeWords, buildNgram: buildNgram, nextWords: nextWords, pickWord: pickWord, predict: predict, generate: generate, joinWords: joinWords,
      DATASETS: DATASETS, makeNet: makeNet, netForward: netForward, netLoss: netLoss, netTrain: netTrain,
      applyTemperature: applyTemperature, simpleTokens: simpleTokens
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KC_CODING = api;
})(typeof self !== 'undefined' ? self : this);
