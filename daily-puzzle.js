/* Daily Puzzles: Word Guess, Target Number and Number Grid. Plain JS, no libraries, no eval, no network calls.
   Pure functions are exported under module.exports for Node tests; the page code runs only in a browser. */
(function (root) {
  'use strict';
  var MS_DAY = 86400000;

  /* ---------- dates ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmtDate(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }
  function localDateStr(dt) { return fmtDate(dt.getFullYear(), dt.getMonth() + 1, dt.getDate()); }
  function parseDateStr(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    var y = +s.slice(0, 4), m = +s.slice(5, 7), d = +s.slice(8, 10);
    var t = Date.UTC(y, m - 1, d), dt = new Date(t);
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
    if (y < 2024 || y > 2100) return null;
    return { y: y, m: m, d: d, day: Math.round(t / MS_DAY) };
  }
  function addDays(s, n) {
    var p = parseDateStr(s);
    if (!p) return null;
    var dt = new Date((p.day + n) * MS_DAY);
    return fmtDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
  }

  /* ---------- seeded random ---------- */
  function hash32(str) {
    var h = 2166136261 >>> 0, i;
    for (i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0;
    h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
    h ^= h >>> 16;
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Word Guess ---------- */
  var permCache = {};
  function perm(L, cycle) {
    var key = L + ':' + cycle;
    if (permCache[key]) return permCache[key];
    var rng = mulberry32(hash32('kc-word-' + cycle)), a = [], i, j, t;
    for (i = 0; i < L; i++) a.push(i);
    for (i = L - 1; i > 0; i--) { j = Math.floor(rng() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    if (cycle > 0 && L > 200) {
      // keep words from the end of the last cycle out of the first 100 days of this one
      var prev = perm(L, cycle - 1), recent = {}, K = 100, nxt = K;
      for (i = L - K; i < L; i++) recent[prev[i]] = 1;
      for (i = 0; i < K; i++) {
        if (recent[a[i]]) {
          while (recent[a[nxt]]) nxt++;
          t = a[i]; a[i] = a[nxt]; a[nxt] = t; nxt++;
        }
      }
    }
    permCache[key] = a;
    return a;
  }
  function wordIndexForDate(dateStr, L) {
    var p = parseDateStr(dateStr);
    if (!p) return -1;
    var cycle = Math.floor(p.day / L), pos = p.day - cycle * L;
    return perm(L, cycle)[pos];
  }
  function wordForDate(dateStr, answers) {
    var i = wordIndexForDate(dateStr, answers.length);
    return i < 0 ? null : answers[i];
  }
  // Returns an array of 5 marks: 'g' right place, 'y' in the word elsewhere, 'x' not in the word.
  function feedback(guess, answer) {
    var res = ['x', 'x', 'x', 'x', 'x'], cnt = {}, i;
    for (i = 0; i < 5; i++) {
      if (guess[i] === answer[i]) res[i] = 'g';
      else cnt[answer[i]] = (cnt[answer[i]] || 0) + 1;
    }
    for (i = 0; i < 5; i++) {
      if (res[i] !== 'g' && cnt[guess[i]] > 0) { res[i] = 'y'; cnt[guess[i]]--; }
    }
    return res;
  }
  var RANK = { x: 1, y: 2, g: 3 };
  function keyStates(guesses, answer) {
    var st = {}, i, k, f;
    for (i = 0; i < guesses.length; i++) {
      f = feedback(guesses[i], answer);
      for (k = 0; k < 5; k++) {
        var ch = guesses[i][k];
        if (!st[ch] || RANK[f[k]] > RANK[st[ch]]) st[ch] = f[k];
      }
    }
    return st;
  }
  function emojiRows(guesses, answer, hc) {
    var m = hc ? { g: '\uD83D\uDFE7', y: '\uD83D\uDFE6', x: '\u2B1B' } : { g: '\uD83D\uDFE9', y: '\uD83D\uDFE8', x: '\u2B1B' };
    return guesses.map(function (g) { return feedback(g, answer).map(function (c) { return m[c]; }).join(''); }).join('\n');
  }

  /* ---------- Target Number: expressions ---------- */
  function mulPrec(op) { return op === '*' || op === '/' ? 2 : 1; }
  function tokenize(src) {
    if (typeof src !== 'string') return { error: 'Type an expression first.' };
    if (src.length > 120) return { error: 'That is too long.' };
    var toks = [], i = 0, c, j;
    while (i < src.length) {
      c = src[i];
      if (c === ' ' || c === '\t') { i++; continue; }
      if (c >= '0' && c <= '9') {
        j = i; while (j < src.length && src[j] >= '0' && src[j] <= '9') j++;
        if (j - i > 6) return { error: 'That number is too big.' };
        toks.push({ t: 'n', v: parseInt(src.slice(i, j), 10) }); i = j; continue;
      }
      if (c === '+') toks.push({ t: 'o', v: '+' });
      else if (c === '-' || c === '\u2212' || c === '\u2013') toks.push({ t: 'o', v: '-' });
      else if (c === '*' || c === 'x' || c === 'X' || c === '\u00D7') toks.push({ t: 'o', v: '*' });
      else if (c === '/' || c === '\u00F7') toks.push({ t: 'o', v: '/' });
      else if (c === '(') toks.push({ t: '(' });
      else if (c === ')') toks.push({ t: ')' });
      else return { error: 'Only numbers, + - \u00D7 \u00F7 and brackets are allowed.' };
      i++;
    }
    if (!toks.length) return { error: 'Type an expression first.' };
    return { toks: toks };
  }
  // Hand-written recursive descent parser. Rules: every step must give a whole number above zero.
  function evaluate(src, nums) {
    var tk = tokenize(src);
    if (tk.error) return { ok: false, error: tk.error };
    var toks = tk.toks, pos = 0, used = [], fail = null, depth = 0;
    function err(m) { if (!fail) fail = m; return 0; }
    function peek() { return toks[pos]; }
    function expr() {
      var v = term(), t;
      while (!fail && (t = peek()) && t.t === 'o' && (t.v === '+' || t.v === '-')) {
        pos++;
        var r = term();
        if (fail) return 0;
        if (t.v === '+') v = v + r;
        else { if (v - r <= 0) return err('A subtraction must stay above zero (' + v + ' \u2212 ' + r + ').'); v = v - r; }
        if (v > 1e9) return err('That number got too big.');
      }
      return v;
    }
    function term() {
      var v = factor(), t;
      while (!fail && (t = peek()) && t.t === 'o' && (t.v === '*' || t.v === '/')) {
        pos++;
        var r = factor();
        if (fail) return 0;
        if (t.v === '*') v = v * r;
        else {
          if (r === 0 || v % r !== 0) return err('A division must come out exactly (' + v + ' \u00F7 ' + r + ').');
          v = v / r;
        }
        if (v > 1e9) return err('That number got too big.');
      }
      return v;
    }
    function factor() {
      var t = peek();
      if (!t) return err('The expression is not finished.');
      if (t.t === 'n') { pos++; used.push(t.v); return t.v; }
      if (t.t === '(') {
        if (++depth > 25) return err('Too many brackets inside brackets.');
        pos++;
        var v = expr();
        if (fail) return 0;
        if (!peek() || peek().t !== ')') return err('A bracket is not closed.');
        pos++; depth--;
        return v;
      }
      if (t.t === ')') return err('There is a closing bracket with no opening one.');
      return err('Put a number or a bracket there.');
    }
    var value = expr();
    if (!fail && pos < toks.length) {
      fail = toks[pos].t === ')' ? 'There is a closing bracket with no opening one.' : 'Two numbers need a sign between them.';
    }
    if (fail) return { ok: false, error: fail };
    if (nums) {
      var avail = {}, i;
      for (i = 0; i < nums.length; i++) avail[nums[i]] = (avail[nums[i]] || 0) + 1;
      for (i = 0; i < used.length; i++) {
        if (!avail[used[i]]) return { ok: false, error: used[i] + ' is not one of your numbers, or is already used up.' };
        avail[used[i]]--;
      }
    }
    return { ok: true, value: value, used: used };
  }

  /* ---------- Target Number: solver and generator ---------- */
  function combine(a, b, op) {
    // a, b are {v, e, p}; p is precedence: 3 number, 2 times or divide, 1 plus or minus
    var v, e, p, ea, eb;
    if (op === '+') { v = a.v + b.v; p = 1; ea = a.e; eb = b.e; e = ea + ' + ' + eb; }
    else if (op === '-') { v = a.v - b.v; if (v <= 0) return null; p = 1; e = a.e + ' \u2212 ' + (b.p < 3 ? '(' + b.e + ')' : b.e); }
    else if (op === '*') { v = a.v * b.v; p = 2; e = (a.p < 2 ? '(' + a.e + ')' : a.e) + ' \u00D7 ' + (b.p < 2 ? '(' + b.e + ')' : b.e); }
    else { if (b.v === 0 || a.v % b.v !== 0) return null; v = a.v / b.v; p = 2; e = (a.p < 2 ? '(' + a.e + ')' : a.e) + ' \u00F7 ' + (b.p < 3 ? '(' + b.e + ')' : b.e); }
    return { v: v, e: e, p: p };
  }
  var OPS = ['+', '-', '*', '/'];
  // Finds the closest value to target using each number at most once.
  function solve(nums, target) {
    var best = { d: Infinity, e: null, v: null };
    function rec(pool) {
      var i, j, k, a, b, c, np, d;
      for (i = 0; i < pool.length; i++) {
        d = Math.abs(pool[i].v - target);
        if (d < best.d) { best = { d: d, e: pool[i].e, v: pool[i].v }; if (d === 0) return true; }
      }
      for (i = 0; i < pool.length; i++) {
        for (j = 0; j < pool.length; j++) {
          if (i === j) continue;
          a = pool[i]; b = pool[j];
          for (k = 0; k < 4; k++) {
            if ((k === 0 || k === 2) && j < i) continue; // + and x are symmetric
            c = combine(a, b, OPS[k]);
            if (!c) continue;
            np = [];
            for (var m = 0; m < pool.length; m++) if (m !== i && m !== j) np.push(pool[m]);
            np.push(c);
            if (rec(np)) return true;
          }
        }
      }
      return false;
    }
    rec(nums.map(function (n) { return { v: n, e: String(n), p: 3 }; }));
    return best;
  }
  function genTarget(dateStr) {
    var rng = mulberry32(hash32('kc-target-' + dateStr)), BIG = [15, 20, 25, 50];
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    for (var attempt = 0; attempt < 500; attempt++) {
      var nums = [], i;
      for (i = 0; i < 4; i++) nums.push(1 + Math.floor(rng() * 10));
      nums.push(BIG[Math.floor(rng() * BIG.length)]);
      shuffle(nums);
      var k = 3 + Math.floor(rng() * 3), pool = nums.slice(0, k).map(function (n) { return { v: n, e: String(n), p: 3 }; });
      while (pool.length > 1) {
        var ai = Math.floor(rng() * pool.length), bi = Math.floor(rng() * (pool.length - 1));
        if (bi >= ai) bi++;
        var a = pool[ai], b = pool[bi], ops = shuffle(OPS.slice()), c = null, q;
        for (q = 0; q < 4 && !c; q++) {
          if ((ops[q] === '*' || ops[q] === '/') && (a.v === 1 || b.v === 1)) continue;
          c = combine(a, b, ops[q]);
        }
        if (!c) break;
        pool = pool.filter(function (_, idx) { return idx !== ai && idx !== bi; });
        pool.push(c);
      }
      if (pool.length !== 1) continue;
      var t = pool[0].v;
      if (t < 30 || t > 999 || nums.indexOf(t) >= 0) continue;
      return { numbers: nums.slice().sort(function (x, y) { return x - y; }), target: t };
    }
    return { numbers: [3, 5, 7, 10, 25], target: 142 };
  }
  function scoreFor(dist) { return dist === 0 ? 100 : Math.max(0, 90 - 6 * dist); }


  /* ---------- Number Grid: 6x6 number puzzle (rows, columns and 2x3 boxes each hold 1 to 6 once) ---------- */
  var GN = 6, GCELLS = 36, GFULL = 63;
  var GPEERS = (function () {
    var out = [], i, j, r, c, r2, c2;
    for (i = 0; i < GCELLS; i++) {
      r = Math.floor(i / GN); c = i % GN; out.push([]);
      for (j = 0; j < GCELLS; j++) {
        if (j === i) continue;
        r2 = Math.floor(j / GN); c2 = j % GN;
        if (r === r2 || c === c2 || (Math.floor(r / 2) === Math.floor(r2 / 2) && Math.floor(c / 3) === Math.floor(c2 / 3))) out[i].push(j);
      }
    }
    return out;
  })();
  function gridMask(g, i) {
    var used = 0, p = GPEERS[i], k;
    for (k = 0; k < p.length; k++) if (g[p[k]]) used |= 1 << (g[p[k]] - 1);
    return GFULL & ~used;
  }
  function bitCount(m) { var n = 0; while (m) { m &= m - 1; n++; } return n; }
  // Counts solutions of a grid (0 = empty), stopping at limit. With rng, tries digits in random order and keeps the first solution found.
  function gridSearch(cells, limit, rng) {
    var g = cells.slice(), n = 0, first = null;
    function rec() {
      var best = -1, bm = 0, bc = 99, i, m, c, v, order, k;
      for (i = 0; i < GCELLS; i++) {
        if (g[i]) continue;
        m = gridMask(g, i); c = bitCount(m);
        if (c === 0) return;
        if (c < bc) { best = i; bm = m; bc = c; if (c === 1) break; }
      }
      if (best < 0) { n++; if (!first) first = g.slice(); return; }
      order = [1, 2, 3, 4, 5, 6];
      if (rng) for (k = 5; k > 0; k--) { v = Math.floor(rng() * (k + 1)); c = order[k]; order[k] = order[v]; order[v] = c; }
      for (k = 0; k < 6; k++) {
        v = order[k];
        if (bm & (1 << (v - 1))) { g[best] = v; rec(); g[best] = 0; if (n >= limit) return; }
      }
    }
    rec();
    return { count: n, first: first };
  }
  var GLEVELS = [
    { name: 'Easy', stars: 1, givens: 19 },   // Sunday
    { name: 'Easy', stars: 1, givens: 18 },   // Monday
    { name: 'Easy', stars: 1, givens: 17 },   // Tuesday
    { name: 'Medium', stars: 2, givens: 15 }, // Wednesday
    { name: 'Medium', stars: 2, givens: 14 }, // Thursday
    { name: 'Hard', stars: 3, givens: 13 },   // Friday
    { name: 'Hard', stars: 3, givens: 12 }    // Saturday
  ];
  // 0 = Sunday ... 6 = Saturday. 1970-01-01 (day 0) was a Thursday.
  function weekdayOf(dateStr) { var p = parseDateStr(dateStr); return p ? (((p.day + 4) % 7) + 7) % 7 : -1; }
  function gridLevel(dateStr) { var w = weekdayOf(dateStr); return GLEVELS[w < 0 ? 0 : w]; }
  // Unique-solution puzzle for a date: random full grid, then take numbers away while the solution stays unique.
  function genGrid(dateStr) {
    var rng = mulberry32(hash32('kc-grid-' + dateStr)), lv = gridLevel(dateStr), i, j, t;
    var sol = gridSearch(new Array(GCELLS).fill(0), 1, rng).first;
    var puz = sol.slice(), order = [], givens = GCELLS;
    for (i = 0; i < GCELLS; i++) order.push(i);
    for (i = GCELLS - 1; i > 0; i--) { j = Math.floor(rng() * (i + 1)); t = order[i]; order[i] = order[j]; order[j] = t; }
    for (i = 0; i < GCELLS && givens > lv.givens; i++) {
      t = puz[order[i]]; puz[order[i]] = 0;
      if (gridSearch(puz, 2).count === 1) givens--; else puz[order[i]] = t;
    }
    return { puzzle: puz, solution: sol, givens: givens, level: lv.name, stars: lv.stars, target: lv.givens };
  }
  // cells that repeat a number already in their row, column or box
  function gridClashes(cells) {
    var out = [], i, k, p;
    for (i = 0; i < GCELLS; i++) {
      out.push(false);
      if (!cells[i]) continue;
      p = GPEERS[i];
      for (k = 0; k < p.length; k++) if (cells[p[k]] === cells[i]) { out[i] = true; break; }
    }
    return out;
  }
  function gridWrong(cells, sol) { var n = 0, i; for (i = 0; i < GCELLS; i++) if (cells[i] && cells[i] !== sol[i]) n++; return n; }
  function gridEmpty(cells) { var n = 0, i; for (i = 0; i < GCELLS; i++) if (!cells[i]) n++; return n; }
  function fmtTime(sec) { sec = Math.max(0, Math.floor(sec)); return Math.floor(sec / 60) + ':' + pad(sec % 60); }

  /* ---------- streaks ---------- */
  function streakFrom(hist, todayStr, qualifies) {
    var d = todayStr, e = hist[d], n = 0, guard = 0;
    if (!(e && !e.replay && qualifies(e))) d = addDays(d, -1);
    while (d && guard++ < 4000) {
      e = hist[d];
      if (e && !e.replay && qualifies(e)) { n++; d = addDays(d, -1); } else break;
    }
    return n;
  }
  function msUntilNextMidnight(now) {
    var next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    return next.getTime() - now.getTime();
  }
  function fmtCountdown(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
  }
  var SITE = 'https://kangaroo.kanchankumari.com/daily-puzzle.html';
  function shareTextWord(dateStr, guesses, answer, hc, replay) {
    var won = guesses.length && guesses[guesses.length - 1] === answer;
    return 'Kangaroo Corner Word Guess ' + dateStr + ' ' + (won ? guesses.length : 'X') + '/6\n' +
      emojiRows(guesses, answer, hc) + '\n' + SITE + (replay ? '?date=' + dateStr : '');
  }
  function shareTextTarget(dateStr, dist, score, gaveUp, replay) {
    var line = gaveUp ? 'peeked at the answer \uD83D\uDC40' : dist === 0 ? 'exact! \uD83C\uDFAF' : 'off by ' + dist + ' \uD83D\uDD22';
    return 'Kangaroo Corner Target Number ' + dateStr + ' score ' + score + '/100 ' + line + '\n' + SITE + (replay ? '?date=' + dateStr : '') + '#target';
  }

  // Shows which cells were given (white) and which you filled in (green). It never shows the numbers.
  function gridEmojiRows(puz, cells, sol, hc) {
    var ok = hc ? '\uD83D\uDFE7' : '\uD83D\uDFE9', rows = [], r, c, i, line;
    for (r = 0; r < GN; r++) {
      line = '';
      for (c = 0; c < GN; c++) { i = r * GN + c; line += puz[i] ? '\u2B1C' : (cells[i] && cells[i] === sol[i] ? ok : '\u2B1B'); }
      rows.push(line);
    }
    return rows.join('\n');
  }
  function shareTextGrid(dateStr, g, cells, secs, checks, gaveUp, hc, replay) {
    var lv = '(' + g.level + ' ' + new Array(g.stars + 1).join('\u2B50') + ')';
    var res = gaveUp ? 'peeked \uD83D\uDC40' : 'solved in ' + fmtTime(secs) + ' with ' + checks + (checks === 1 ? ' check' : ' checks') + ' \u2705';
    return 'Kangaroo Corner Number Grid ' + dateStr + ' ' + lv + ' ' + res + '\n' + gridEmojiRows(g.puzzle, cells, g.solution, hc) + '\n' + SITE + (replay ? '?date=' + dateStr : '') + '#grid';
  }

  var api = {
    parseDateStr: parseDateStr, addDays: addDays, localDateStr: localDateStr, hash32: hash32, mulberry32: mulberry32,
    wordIndexForDate: wordIndexForDate, wordForDate: wordForDate, feedback: feedback, keyStates: keyStates, emojiRows: emojiRows,
    tokenize: tokenize, evaluate: evaluate, solve: solve, genTarget: genTarget, scoreFor: scoreFor,
    streakFrom: streakFrom, msUntilNextMidnight: msUntilNextMidnight, fmtCountdown: fmtCountdown,
    shareTextWord: shareTextWord, shareTextTarget: shareTextTarget,
    genGrid: genGrid, gridSearch: gridSearch, gridLevel: gridLevel, weekdayOf: weekdayOf, gridClashes: gridClashes, gridWrong: gridWrong,
    gridEmpty: gridEmpty, gridEmojiRows: gridEmojiRows, shareTextGrid: shareTextGrid, fmtTime: fmtTime, GLEVELS: GLEVELS
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined' || !root || !root.document) return;

  /* ================= page code (browser only) ================= */
  var doc = root.document;
  function $(id) { return doc.getElementById(id); }
  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var store = {
    get: function (k, def) { try { var v = root.localStorage.getItem(k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
    set: function (k, v) { try { root.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage may be blocked */ } }
  };
  function prune(h) {
    var keys = Object.keys(h).sort();
    while (keys.length > 120) delete h[keys.shift()];
    return h;
  }

  var WORDS = root.PUZZLE_WORDS || { ANSWERS: [], GUESSES: [] };
  var valid = {}, wi;
  for (wi = 0; wi < WORDS.ANSWERS.length; wi++) valid[WORDS.ANSWERS[wi]] = 1;
  for (wi = 0; wi < WORDS.GUESSES.length; wi++) valid[WORDS.GUESSES[wi]] = 1;

  var realToday = localDateStr(new Date());
  var q = ''; try { q = new URLSearchParams(root.location.search).get('date') || ''; } catch (e) { q = ''; }
  var DATE = parseDateStr(q) ? q : realToday;
  var isReplay = DATE !== realToday;
  var ANSWER = WORDS.ANSWERS.length ? wordForDate(DATE, WORDS.ANSWERS) : 'apple';
  var TARGET = genTarget(DATE);
  var GRID = genGrid(DATE);
  var hc = !!store.get('kc.daily.hc', false);
  var KW = 'kc.daily.word.hist', KT = 'kc.daily.target.hist', KG = 'kc.daily.grid.hist';
  var wHist = store.get(KW, {}), tHist = store.get(KT, {}), gHist = store.get(KG, {});
  var wEnt = wHist[DATE] || { g: [], done: false, won: false, replay: isReplay };
  var tEnt = tHist[DATE] || { done: false, replay: isReplay };
  var gEnt = gHist[DATE] || { cells: GRID.puzzle.slice(), moves: [], checks: 0, done: false, gaveUp: false, replay: isReplay };
  if (!gEnt.cells || gEnt.cells.length !== 36) gEnt.cells = GRID.puzzle.slice();
  if (!gEnt.moves) gEnt.moves = [];
  var cur = '';
  function saveW() { wHist[DATE] = wEnt; store.set(KW, prune(wHist)); }
  function saveG() { gHist[DATE] = gEnt; store.set(KG, prune(gHist)); }
  function saveT() { tHist[DATE] = tEnt; store.set(KT, prune(tHist)); }

  function applyHc() {
    doc.body.classList.toggle('hc', hc);
    var b = $('hc'); b.setAttribute('aria-pressed', hc ? 'true' : 'false');
    b.textContent = hc ? '\u25D1 High contrast: on' : '\u25D1 High contrast: off';
  }

  /* ---- header controls ---- */
  function fmtLong(s) {
    var p = parseDateStr(s);
    return new Date(p.y, p.m - 1, p.d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }
  function buildPicker() {
    var sel = $('dpick'), i, ds, opt, ids = [];
    for (i = 0; i < 14; i++) ids.push(addDays(realToday, -i));
    if (ids.indexOf(DATE) < 0) ids.unshift(DATE);
    ids.forEach(function (d, idx) {
      var done = (wHist[d] && wHist[d].done ? 1 : 0) + (tHist[d] && tHist[d].done ? 1 : 0) + (gHist[d] && gHist[d].done ? 1 : 0);
      var label = (d === realToday ? 'Today' : d === addDays(realToday, -1) ? 'Yesterday' : fmtLong(d));
      opt = el('option', '', label + ' (' + d + ')' + (done === 3 ? ' \u2713\u2713\u2713' : done === 2 ? ' \u2713\u2713' : done === 1 ? ' \u2713' : ''));
      opt.value = d; if (d === DATE) opt.selected = true; sel.appendChild(opt);
    });
    sel.addEventListener('change', function () {
      var v = sel.value;
      root.location.href = root.location.pathname + (v === realToday ? '' : '?date=' + v) + root.location.hash;
    });
    ds = $('dnote');
    ds.textContent = isReplay ? 'Replaying ' + DATE + '. Earlier days are saved but do not change your streak or stats.' : 'Puzzles for ' + fmtLong(DATE) + '. Everyone gets the same three puzzles today.';
  }
  function tickCountdown() {
    var now = new Date();
    if (localDateStr(now) !== realToday) {
      $('cd').textContent = '';
      $('cdnew').hidden = false; return;
    }
    $('cd').textContent = fmtCountdown(msUntilNextMidnight(now));
  }

  /* ---- tabs ---- */
  var TABS = ['word', 'target', 'grid'], TABID = { word: 'tabw', target: 'tabt', grid: 'tabg' }, PANEID = { word: 'pw', target: 'pt', grid: 'pg' };
  function showTab(which) {
    if (TABS.indexOf(which) < 0) which = 'word';
    TABS.forEach(function (k) {
      var on = k === which;
      $(PANEID[k]).hidden = !on;
      $(TABID[k]).setAttribute('aria-selected', on ? 'true' : 'false'); $(TABID[k]).tabIndex = on ? 0 : -1;
    });
    try { root.history.replaceState(null, '', root.location.pathname + root.location.search + '#' + which); } catch (e) { /* ignore */ }
  }

  /* ---- Word Guess ---- */
  var MARK = { g: '\u2713', y: '?', x: '\u2717' };
  var NAME = { g: 'correct spot', y: 'in the word, wrong spot', x: 'not in the word' };
  var KEYROWS = ['qwertyuiop', 'asdfghjkl', '\u23CEzxcvbnm\u232B'];
  var wmsgTimer = 0;
  function wmsg(t, shake) {
    var m = $('wmsg'); m.textContent = t;
    clearTimeout(wmsgTimer); wmsgTimer = setTimeout(function () { if (!wEnt.done) m.textContent = ''; }, 2500);
    if (shake) { var r = $('board').children[wEnt.g.length]; if (r) { r.classList.remove('shake'); void r.offsetWidth; r.classList.add('shake'); } }
  }
  function buildBoard() {
    var b = $('board'), r, c, row, tile;
    b.textContent = '';
    for (r = 0; r < 6; r++) {
      row = el('div', 'wrow'); row.setAttribute('role', 'group');
      for (c = 0; c < 5; c++) { tile = el('div', 'tile'); tile.setAttribute('aria-hidden', 'true'); tile.appendChild(el('span', 'l')); tile.appendChild(el('span', 'mk')); row.appendChild(tile); }
      b.appendChild(row);
    }
  }
  function paintBoard() {
    var b = $('board'), r, c, row, f, g, tile;
    for (r = 0; r < 6; r++) {
      row = b.children[r];
      g = wEnt.g[r];
      f = g ? feedback(g, ANSWER) : null;
      var label = 'Guess ' + (r + 1) + ': ';
      for (c = 0; c < 5; c++) {
        tile = row.children[c];
        var ch = g ? g[c] : (r === wEnt.g.length && !wEnt.done ? cur[c] : '');
        tile.firstChild.textContent = ch ? ch.toUpperCase() : '';
        tile.lastChild.textContent = f ? MARK[f[c]] : '';
        tile.className = 'tile' + (f ? ' ' + f[c] : ch ? ' fill' : '');
        if (f) label += ch.toUpperCase() + ' ' + NAME[f[c]] + (c < 4 ? ', ' : '.');
      }
      if (!g) label = r === wEnt.g.length && !wEnt.done ? 'Guess ' + (r + 1) + ' in progress: ' + (cur ? cur.toUpperCase().split('').join(' ') : 'empty') : 'Guess ' + (r + 1) + ': empty';
      row.setAttribute('aria-label', label);
    }
  }
  function buildKeyboard() {
    var kb = $('kb');
    KEYROWS.forEach(function (rowS) {
      var row = el('div', 'krow');
      rowS.split('').forEach(function (ch) {
        var b = el('button', 'key', ch === '\u23CE' ? 'Enter' : ch === '\u232B' ? '\u232B' : ch.toUpperCase());
        b.type = 'button';
        if (ch === '\u23CE') { b.dataset.k = 'enter'; b.classList.add('wide'); b.setAttribute('aria-label', 'Enter, submit guess'); }
        else if (ch === '\u232B') { b.dataset.k = 'back'; b.classList.add('wide'); b.setAttribute('aria-label', 'Backspace, delete letter'); }
        else { b.dataset.k = ch; b.setAttribute('aria-label', ch.toUpperCase()); }
        row.appendChild(b);
      });
      kb.appendChild(row);
    });
    kb.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.key') : null;
      if (b) press(b.dataset.k);
    });
  }
  function paintKeys() {
    var st = keyStates(wEnt.g, ANSWER);
    var keys = $('kb').querySelectorAll('.key');
    Array.prototype.forEach.call(keys, function (b) {
      var k = b.dataset.k;
      if (k.length !== 1) return;
      var s = st[k] || '';
      if (s) b.dataset.s = s; else delete b.dataset.s;
      b.setAttribute('aria-label', k.toUpperCase() + (s ? ', ' + NAME[s] : ''));
    });
  }
  function press(k) {
    if (wEnt.done) return;
    if (k === 'back') cur = cur.slice(0, -1);
    else if (k === 'enter') return submit();
    else if (/^[a-z]$/.test(k) && cur.length < 5) cur += k;
    paintBoard();
  }
  function submit() {
    if (cur.length < 5) return wmsg('Not enough letters yet.', true);
    if (!valid[cur]) return wmsg('That word is not in our list.', true);
    wEnt.g.push(cur); cur = '';
    if (wEnt.g[wEnt.g.length - 1] === ANSWER) { wEnt.done = true; wEnt.won = true; }
    else if (wEnt.g.length >= 6) { wEnt.done = true; wEnt.won = false; }
    saveW(); paintBoard(); paintKeys();
    if (wEnt.done) finishWord(true);
  }
  var WIN = ['Brilliant!', 'Superb!', 'Well done!', 'Nice one!', 'Good job!', 'Phew, just in time!'];
  function wordShare() { return shareTextWord(DATE, wEnt.g, ANSWER, hc, isReplay); }
  function finishWord(fresh) {
    var r = $('wres'); r.hidden = false;
    var msg = wEnt.won ? WIN[wEnt.g.length - 1] + ' You got it in ' + wEnt.g.length + (wEnt.g.length === 1 ? ' try.' : ' tries.') : 'Not this time. The word was ' + ANSWER.toUpperCase() + '.';
    $('wmsg').textContent = msg;
    $('wresmsg').textContent = msg;
    $('wsharebox').value = wordShare();
    renderWordStats();
    if (fresh) { try { r.scrollIntoView({ block: 'nearest' }); } catch (e) { /* ignore */ } }
  }
  function wordStats() {
    var played = 0, wins = 0, dist = [0, 0, 0, 0, 0, 0], k;
    for (k in wHist) {
      var e = wHist[k];
      if (e && e.done && !e.replay) { played++; if (e.won) { wins++; dist[e.g.length - 1]++; } }
    }
    var cs = streakFrom(wHist, realToday, function (e) { return e.done && e.won; });
    var best = Math.max(store.get('kc.daily.word.best', 0), cs);
    store.set('kc.daily.word.best', best);
    return { played: played, wins: wins, dist: dist, streak: cs, best: best };
  }
  function statBox(n, label) { var d = el('div', 'sb'); d.appendChild(el('b', '', String(n))); d.appendChild(el('span', '', label)); return d; }
  function renderWordStats() {
    var s = wordStats(), box = $('wstats'); box.textContent = '';
    var grid = el('div', 'sgrid');
    grid.appendChild(statBox(s.streak, 'Streak')); grid.appendChild(statBox(s.best, 'Best streak'));
    grid.appendChild(statBox(s.played, 'Played')); grid.appendChild(statBox(s.played ? Math.round(100 * s.wins / s.played) + '%' : '0%', 'Wins'));
    box.appendChild(grid);
    var mx = Math.max(1, Math.max.apply(null, s.dist));
    var dl = el('div', 'dist'); dl.setAttribute('aria-label', 'Guess distribution');
    s.dist.forEach(function (n, i) {
      var r = el('div', 'drow'); r.appendChild(el('span', 'dn', String(i + 1)));
      var bar = el('span', 'dbar', String(n)); bar.style.width = Math.max(8, Math.round(100 * n / mx)) + '%'; r.appendChild(bar); dl.appendChild(r);
    });
    box.appendChild(dl);
    $('wstreakline').textContent = 'Word Guess streak: ' + s.streak + ' (best ' + s.best + ')';
  }

  /* ---- Target Number ---- */
  function buildNumbers() {
    $('tgt').textContent = String(TARGET.target);
    var box = $('nums'); box.textContent = '';
    TARGET.numbers.forEach(function (n, i) {
      var b = el('button', 'nbtn', String(n)); b.type = 'button'; b.dataset.n = String(n); b.dataset.i = String(i);
      b.setAttribute('aria-label', 'Number ' + n); box.appendChild(b);
    });
  }
  function typed(s) {
    var inp = $('expr'); if (tEnt.done) return;
    var v = inp.value;
    if (/\d$/.test(v) && /^\d/.test(s)) v += ' ';
    inp.value = (v + s).slice(0, 120); liveTarget();
  }
  function liveTarget() {
    var inp = $('expr'), src = inp.value, st = $('tlive'), ok = $('tlock');
    var counts = {}, m = src.match(/\d+/g) || [];
    m.forEach(function (x) { counts[x] = (counts[x] || 0) + 1; });
    var left = {};
    TARGET.numbers.forEach(function (n) { left[n] = (left[n] || 0) + 1; });
    Array.prototype.forEach.call($('nums').children, function (b) {
      var n = b.dataset.n, used = left[n] > 0 && counts[n] > 0; // grey out one tile per use
      if (used) { counts[n]--; left[n]--; }
      b.disabled = tEnt.done ? true : used;
      b.classList.toggle('used', used);
      b.setAttribute('aria-label', 'Number ' + n + (used ? ', already used' : ''));
    });
    st.className = 'tlive';
    if (!src.trim()) { st.textContent = 'Tap the numbers and signs, or type an expression.'; ok.disabled = true; return; }
    var r = evaluate(src, TARGET.numbers);
    if (!r.ok) { st.textContent = r.error; st.classList.add('err'); ok.disabled = true; return; }
    var d = Math.abs(r.value - TARGET.target);
    st.textContent = '= ' + r.value + (d === 0 ? '  \u2713 Exactly the target!' : '  (' + d + ' away from ' + TARGET.target + ')');
    if (d === 0) st.classList.add('good');
    ok.disabled = tEnt.done;
    if (!tEnt.done && tEnt.draft !== src) { tEnt.draft = src; saveT(); }
  }
  function lockIn() {
    if (tEnt.done) return;
    var r = evaluate($('expr').value, TARGET.numbers);
    if (!r.ok) return;
    var d = Math.abs(r.value - TARGET.target);
    tEnt.done = true; tEnt.gaveUp = false; tEnt.v = r.value; tEnt.dist = d; tEnt.score = scoreFor(d); tEnt.expr = $('expr').value; delete tEnt.draft;
    saveT(); finishTarget(true);
  }
  function giveUp() {
    if (tEnt.done) return;
    tEnt.done = true; tEnt.gaveUp = true; tEnt.v = null; tEnt.dist = null; tEnt.score = 0; delete tEnt.draft;
    saveT(); finishTarget(true);
  }
  function showSolution() {
    var s = solve(TARGET.numbers, TARGET.target);
    var out = $('tsol');
    out.hidden = false;
    out.textContent = (s.d === 0 ? 'One way to hit it exactly: ' : 'Closest possible: ') + s.e + ' = ' + s.v;
    $('tsolbtn').hidden = true;
  }
  function targetOK(e) { return e.done && !e.gaveUp && e.dist <= 5; }
  function targetStats() {
    var played = 0, exact = 0, total = 0, k;
    for (k in tHist) { var e = tHist[k]; if (e && e.done && !e.replay) { played++; total += e.score || 0; if (!e.gaveUp && e.dist === 0) exact++; } }
    var cs = streakFrom(tHist, realToday, targetOK);
    var best = Math.max(store.get('kc.daily.target.best', 0), cs);
    store.set('kc.daily.target.best', best);
    return { played: played, exact: exact, avg: played ? Math.round(total / played) : 0, streak: cs, best: best };
  }
  function renderTargetStats() {
    var s = targetStats(), box = $('tstats'); box.textContent = '';
    var grid = el('div', 'sgrid');
    grid.appendChild(statBox(s.streak, 'Streak')); grid.appendChild(statBox(s.best, 'Best streak'));
    grid.appendChild(statBox(s.played, 'Played')); grid.appendChild(statBox(s.exact, 'Exact'));
    grid.appendChild(statBox(s.avg, 'Avg score'));
    box.appendChild(grid);
    $('tstreakline').textContent = 'Target Number streak: ' + s.streak + ' (best ' + s.best + ')';
  }
  function targetShare() { return shareTextTarget(DATE, tEnt.dist, tEnt.score, tEnt.gaveUp, isReplay); }
  function finishTarget(fresh) {
    $('tres').hidden = false; $('expr').readOnly = true; $('tlock').hidden = true; $('tgive').hidden = true;
    var msg;
    if (tEnt.gaveUp) msg = 'No problem. Come back tomorrow for a new one. Score 0.';
    else if (tEnt.dist === 0) msg = 'Exactly ' + TARGET.target + '! Score 100.';
    else msg = 'You made ' + tEnt.v + ', which is ' + tEnt.dist + ' away. Score ' + tEnt.score + '.';
    $('tresmsg').textContent = msg; $('tlive').textContent = msg; $('tlive').className = 'tlive' + (tEnt.dist === 0 ? ' good' : '');
    $('tsharebox').value = targetShare();
    liveTarget(); $('tlive').textContent = msg;
    if (tEnt.gaveUp) showSolution(); else $('tsolbtn').hidden = false;
    renderTargetStats();
    if (fresh) { try { $('tres').scrollIntoView({ block: 'nearest' }); } catch (e) { /* ignore */ } }
  }

  /* ---- Number Grid ---- */
  var sel = -1, showClash = false, gmsgTimer = 0;
  function gmsg(t, keep) {
    var m = $('gmsg'); m.textContent = t;
    clearTimeout(gmsgTimer);
    if (!keep) gmsgTimer = setTimeout(function () { if (!gEnt.done) m.textContent = ''; }, 6000);
  }
  function cellLabel(i) {
    var r = Math.floor(i / GN) + 1, c = (i % GN) + 1, v = gEnt.cells[i];
    return 'Row ' + r + ', column ' + c + ': ' + (GRID.puzzle[i] ? 'given ' + v : v ? 'you entered ' + v : 'empty');
  }
  function buildGrid() {
    var b = $('gboard'), i, c;
    b.textContent = '';
    for (i = 0; i < 36; i++) {
      c = el('button', 'gcell'); c.type = 'button'; c.dataset.i = String(i); c.tabIndex = i === 0 ? 0 : -1;
      if (i % GN === 2) c.classList.add('br');
      if (Math.floor(i / GN) % 2 === 1 && i < 30) c.classList.add('bb');
      c.appendChild(el('span', 'gv')); c.appendChild(el('span', 'gm'));
      b.appendChild(c);
    }
    var padEl = $("gpad");
    for (i = 1; i <= 6; i++) { c = el('button', 'gnum', String(i)); c.type = 'button'; c.dataset.v = String(i); c.setAttribute('aria-label', 'Put ' + i + ' in the selected cell'); padEl.appendChild(c); }
  }
  function paintGrid() {
    var kids = $('gboard').children, bad = showClash && !gEnt.done ? gridClashes(gEnt.cells) : null, i, c, v, shown = gEnt.gaveUp ? GRID.solution : gEnt.cells;
    for (i = 0; i < 36; i++) {
      c = kids[i]; v = shown[i];
      c.firstChild.textContent = v ? String(v) : '';
      c.lastChild.textContent = bad && bad[i] ? '!' : '';
      c.className = 'gcell' + (i % GN === 2 ? ' br' : '') + (Math.floor(i / GN) % 2 === 1 && i < 30 ? ' bb' : '') + (GRID.puzzle[i] ? ' given' : v ? ' mine' : '') +
        (i === sel ? ' sel' : '') + (bad && bad[i] ? ' bad' : '') + (gEnt.gaveUp && !GRID.puzzle[i] ? ' rev' : '');
      c.setAttribute('aria-label', cellLabel(i) + (bad && bad[i] ? ', clashes with another number' : '') + (i === sel ? ', selected' : ''));
      c.setAttribute('aria-pressed', i === sel ? 'true' : 'false');
      c.tabIndex = (sel < 0 ? i === 0 : i === sel) ? 0 : -1;
    }
    var left = gridEmpty(gEnt.cells);
    $('gleft').textContent = gEnt.done ? '' : left + (left === 1 ? ' cell' : ' cells') + ' left';
    Array.prototype.forEach.call($('gpad').children, function (b) { b.disabled = gEnt.done; });
    ['gerase', 'gundo', 'gclear', 'gcheck', 'ggive'].forEach(function (id) { $(id).disabled = gEnt.done || (id === 'gundo' && !gEnt.moves.length); });
  }
  function selectCell(i, focus) {
    sel = Math.max(0, Math.min(35, i)); paintGrid();
    if (focus) $('gboard').children[sel].focus();
  }
  function setCell(v) {
    if (gEnt.done) return;
    if (sel < 0) return gmsg('Tap a square first, then a number.');
    if (GRID.puzzle[sel]) return gmsg('That number is given. Pick an empty square.');
    if (gEnt.cells[sel] === v) return;
    if (!gEnt.t0) gEnt.t0 = Date.now();
    gEnt.moves.push([sel, gEnt.cells[sel]]); if (gEnt.moves.length > 300) gEnt.moves.shift();
    gEnt.cells[sel] = v; showClash = false; gmsg('', true);
    var full = gridEmpty(gEnt.cells) === 0;
    if (full && gridWrong(gEnt.cells, GRID.solution) === 0) {
      gEnt.done = true; gEnt.gaveUp = false; gEnt.secs = Math.max(1, Math.round((Date.now() - gEnt.t0) / 1000));
      saveG(); paintGrid(); finishGrid(true); return;
    }
    saveG(); paintGrid();
    if (full) gmsg('Every square is filled, but something is not right. Press Check to see how many numbers are wrong.', true);
  }
  function undoMove() {
    if (gEnt.done || !gEnt.moves.length) return;
    var m = gEnt.moves.pop();
    if (m.all) gEnt.cells = m.all.slice(); else gEnt.cells[m[0]] = m[1];
    showClash = false; gmsg('', true); saveG(); paintGrid();
  }
  function clearAll() {
    if (gEnt.done) return;
    var any = gEnt.cells.some(function (v, i) { return v && !GRID.puzzle[i]; });
    if (!any) return;
    gEnt.moves.push({ all: gEnt.cells.slice() }); gEnt.cells = GRID.puzzle.slice(); showClash = false; gmsg('Cleared. Press Undo to bring it back.');
    saveG(); paintGrid();
  }
  function checkGrid() {
    if (gEnt.done) return;
    gEnt.checks = (gEnt.checks || 0) + 1; showClash = true;
    var bad = gridClashes(gEnt.cells).filter(Boolean).length, wrong = gridWrong(gEnt.cells, GRID.solution), left = gridEmpty(gEnt.cells), t;
    if (wrong === 0) t = 'Looking good: every number you have placed is right.' + (left ? ' ' + left + ' to go.' : '');
    else t = wrong + (wrong === 1 ? ' number you placed is' : ' numbers you placed are') + ' not right.' + (bad ? ' Squares marked ! repeat a number in their row, column or box.' : ' Nothing repeats yet, so look for a number that blocks another square.');
    gmsg(t, true); saveG(); paintGrid();
  }
  function giveUpGrid() {
    if (gEnt.done) return;
    if (!root.confirm || root.confirm('Show the answer and finish today\u2019s Number Grid? It will not count towards your streak.')) {
      gEnt.done = true; gEnt.gaveUp = true; saveG(); paintGrid(); finishGrid(true);
    }
  }
  function gridShare() { return shareTextGrid(DATE, GRID, gEnt.cells, gEnt.secs || 0, gEnt.checks || 0, gEnt.gaveUp, hc, isReplay); }
  function finishGrid(fresh) {
    $('gres').hidden = false;
    var msg = gEnt.gaveUp ? 'Here is the answer. Come back tomorrow for a new grid.' : 'Solved in ' + fmtTime(gEnt.secs || 0) + ' with ' + (gEnt.checks || 0) + (gEnt.checks === 1 ? ' check.' : ' checks.');
    $('gresmsg').textContent = msg; gmsg(msg, true);
    $('gsharebox').value = gridShare();
    renderGridStats();
    if (fresh) { try { $('gres').scrollIntoView({ block: 'nearest' }); } catch (e) { /* ignore */ } }
  }
  function gridOK(e) { return e.done && !e.gaveUp; }
  function gridStats() {
    var played = 0, solved = 0, best = 0, k, e;
    for (k in gHist) { e = gHist[k]; if (e && e.done && !e.replay) { played++; if (!e.gaveUp) { solved++; if (e.secs && (!best || e.secs < best)) best = e.secs; } } }
    var cs = streakFrom(gHist, realToday, gridOK);
    var bs = Math.max(store.get('kc.daily.grid.best', 0), cs);
    store.set('kc.daily.grid.best', bs);
    return { played: played, solved: solved, fastest: best, streak: cs, best: bs };
  }
  function renderGridStats() {
    var s = gridStats(), box = $('gstats'); box.textContent = '';
    var grid = el('div', 'sgrid');
    grid.appendChild(statBox(s.streak, 'Streak')); grid.appendChild(statBox(s.best, 'Best streak'));
    grid.appendChild(statBox(s.played, 'Played')); grid.appendChild(statBox(s.solved, 'Solved'));
    grid.appendChild(statBox(s.fastest ? fmtTime(s.fastest) : '-', 'Fastest'));
    box.appendChild(grid);
    $('gstreakline').textContent = 'Number Grid streak: ' + s.streak + ' (best ' + s.best + ')';
  }
  function initGridEvents() {
    $('gdiff').textContent = GRID.level + ' ' + new Array(GRID.stars + 1).join('\u2B50') + ' (' + GRID.givens + ' numbers given). Harder on Fridays and Saturdays, gentler on Sundays and Mondays.';
    $('gboard').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('.gcell') : null; if (b) selectCell(+b.dataset.i, false); });
    $('gpad').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('.gnum') : null; if (b && !b.disabled) setCell(+b.dataset.v); });
    $('gerase').addEventListener('click', function () { setCell(0); });
    $('gundo').addEventListener('click', undoMove);
    $('gclear').addEventListener('click', clearAll);
    $('gcheck').addEventListener('click', checkGrid);
    $('ggive').addEventListener('click', giveUpGrid);
    $('gshare').addEventListener('click', function () { doShare(gridShare(), $('gsharemsg'), $('gsharebox')); });
    $('gboard').addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var i = sel < 0 ? 0 : sel, k = e.key;
      if (k === 'ArrowRight') { if (i % GN < GN - 1) i++; }
      else if (k === 'ArrowLeft') { if (i % GN > 0) i--; }
      else if (k === 'ArrowDown') { if (i + GN < 36) i += GN; }
      else if (k === 'ArrowUp') { if (i - GN >= 0) i -= GN; }
      else if (/^[1-6]$/.test(k)) { e.preventDefault(); if (sel < 0) sel = i; return setCell(+k); }
      else if (k === 'Backspace' || k === 'Delete' || k === '0' || k === ' ') { e.preventDefault(); if (sel < 0) sel = i; return setCell(0); }
      else if (k === 'u' || k === 'U') { e.preventDefault(); return undoMove(); }
      else return;
      e.preventDefault(); selectCell(i, true);
    });
  }

  /* ---- share ---- */
  function doShare(text, msgEl, boxEl) {
    function fallback(note) { boxEl.focus(); boxEl.select(); msgEl.textContent = note; }
    if (root.navigator && typeof root.navigator.share === 'function') {
      root.navigator.share({ text: text }).then(function () { msgEl.textContent = 'Shared!'; }, function (err) {
        if (err && err.name === 'AbortError') { msgEl.textContent = ''; return; }
        copyIt();
      });
    } else copyIt();
    function copyIt() {
      if (root.navigator && root.navigator.clipboard && root.navigator.clipboard.writeText) {
        root.navigator.clipboard.writeText(text).then(function () { msgEl.textContent = 'Copied to your clipboard. Paste it anywhere.'; }, function () { fallback('Copy this text from the box below.'); });
      } else fallback('Copy this text from the box below.');
    }
  }

  /* ---- start ---- */
  function init() {
    applyHc(); buildPicker(); buildBoard(); buildKeyboard(); buildNumbers(); buildGrid();
    $('hc').addEventListener('click', function () { hc = !hc; store.set('kc.daily.hc', hc); applyHc(); if (wEnt.done) $('wsharebox').value = wordShare(); if (gEnt.done) $('gsharebox').value = gridShare(); });
    TABS.forEach(function (k) {
      var t = $(TABID[k]);
      t.addEventListener('click', function () { showTab(k); });
      t.addEventListener('keydown', function (e) {
        var n = TABS.indexOf(k);
        if (e.key === 'ArrowRight') n = (n + 1) % 3; else if (e.key === 'ArrowLeft') n = (n + 2) % 3; else return;
        showTab(TABS[n]); $(TABID[TABS[n]]).focus();
      });
    });
    doc.addEventListener('keydown', function (e) {
      if ($('pw').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target, tag = t && t.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((tag === 'BUTTON' || tag === 'A') && !(t.classList && t.classList.contains('key'))) return;
      if (e.key === 'Enter') { e.preventDefault(); press('enter'); }
      else if (e.key === 'Backspace') { e.preventDefault(); press('back'); }
      else if (/^[a-zA-Z]$/.test(e.key)) { e.preventDefault(); press(e.key.toLowerCase()); }
    });
    $('wshare').addEventListener('click', function () { doShare(wordShare(), $('wsharemsg'), $('wsharebox')); });
    $('tshare').addEventListener('click', function () { doShare(targetShare(), $('tsharemsg'), $('tsharebox')); });

    // target controls
    $('nums').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('.nbtn') : null; if (b && !b.disabled) typed(b.dataset.n); });
    $('ops').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b || tEnt.done) return;
      var k = b.dataset.o, inp = $('expr');
      if (k === 'back') { var v = inp.value.replace(/\s+$/, ''); inp.value = /\d$/.test(v) ? v.replace(/\d+$/, '') : v.slice(0, -1); liveTarget(); }
      else if (k === 'clear') { inp.value = ''; liveTarget(); }
      else typed(k);
    });
    $('expr').addEventListener('input', liveTarget);
    $('expr').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); lockIn(); } });
    $('tlock').addEventListener('click', lockIn);
    $('tgive').addEventListener('click', giveUp);
    $('tsolbtn').addEventListener('click', showSolution);
    initGridEvents();

    // restore saved progress
    if (tEnt.draft && !tEnt.done) $('expr').value = tEnt.draft;
    if (tEnt.done) $('expr').value = tEnt.expr || '';
    paintBoard(); paintKeys();
    if (wEnt.done) finishWord(false);
    liveTarget();
    if (tEnt.done) finishTarget(false);
    paintGrid(); if (gEnt.done) finishGrid(false);
    renderWordStats(); renderTargetStats(); renderGridStats();
    showTab(/grid/.test(root.location.hash) ? 'grid' : /target/.test(root.location.hash) ? 'target' : 'word');
    tickCountdown(); setInterval(tickCountdown, 1000);
    root.__dailyPuzzle = { date: DATE, answer: ANSWER, target: TARGET, grid: GRID };
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})(typeof window !== 'undefined' ? window : null);
