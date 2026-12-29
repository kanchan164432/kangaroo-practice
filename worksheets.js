/* Printable worksheet generator. Pure logic first (testable in Node), page code at the bottom. */
(function () {
  'use strict';

  /* ---------- seeded random numbers ---------- */
  function hashSeed(s) {
    var h = 2166136261; s = String(s);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function mkRng(seed) {
    var f = mulberry32(hashSeed(seed));
    return {
      f: f,
      int: function (a, b) { return a + Math.floor(f() * (b - a + 1)); },
      pick: function (arr) { return arr[Math.floor(f() * arr.length)]; }
    };
  }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function fmtN(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function fmtT(h, m) { return h + ':' + (m < 10 ? '0' + m : m); }
  function pad2(n) { return n < 10 ? '0' + n : String(n); }
  /* integer scaled by 10^dp -> decimal text */
  function fmtDec(n, dp, strip) {
    var p = Math.pow(10, dp), w = Math.floor(n / p), f = String(n % p);
    while (f.length < dp) f = '0' + f;
    if (strip) f = f.replace(/0+$/, '');
    return f ? w + '.' + f : String(w);
  }

  /* ---------- arithmetic ---------- */
  var ADD = { 1: [1, 10], 2: [10, 99], 3: [100, 999], 4: [1000, 9999], 5: [10000, 99999], 6: [100000, 999999] };
  var MUL = { 1: [[1, 5], [1, 5]], 2: [[2, 5], [1, 10]], 3: [[2, 10], [2, 10]], 4: [[12, 99], [2, 9]], 5: [[11, 99], [11, 99]], 6: [[100, 999], [11, 99]] };
  var DIV = { 1: [[2, 5], [1, 5]], 2: [[2, 5], [1, 10]], 3: [[2, 10], [2, 10]], 4: [[2, 9], [10, 99]], 5: [[11, 25], [10, 99]], 6: [[12, 99], [11, 99]] };

  function gAdd(r, g) { var rg = ADD[g], a = r.int(rg[0], rg[1]), b = r.int(rg[0], rg[1]); return { q: a + ' + ' + b + ' = ___', a: String(a + b) }; }
  function gSub(r, g) {
    var a, b, rg = ADD[g];
    if (g === 1) { a = r.int(2, 20); b = r.int(1, a); } else { a = r.int(rg[0], rg[1]); b = r.int(rg[0], a); }
    return { q: a + ' \u2212 ' + b + ' = ___', a: String(a - b) };
  }
  function gMul(r, g) {
    var m = MUL[g], a = r.int(m[0][0], m[0][1]), b = r.int(m[1][0], m[1][1]);
    if (r.f() < 0.5 && g < 4) { var t = a; a = b; b = t; }
    return { q: a + ' \u00d7 ' + b + ' = ___', a: String(a * b) };
  }
  function gDiv(r, g) {
    var m = DIV[g], d = r.int(m[0][0], m[0][1]), q = r.int(m[1][0], m[1][1]);
    return { q: (d * q) + ' \u00f7 ' + d + ' = ___', a: String(q) };
  }
  function gMixed(r, g) { return r.pick([gAdd, gSub, gMul, gDiv])(r, g); }

  /* ---------- place value ---------- */
  var PNAME = ['one', 'ten', 'hundred', 'thousand', 'ten thousand', 'hundred thousand', 'million'];
  var PLACE = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'];
  var NDIG = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 7 };
  function uniqueDigits(r, n) {
    var d = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], i, j, t;
    for (i = 9; i > 0; i--) { j = r.int(0, i); t = d[i]; d[i] = d[j]; d[j] = t; }
    if (d[0] === 0) { d[0] = d[1]; d[1] = 0; }
    return d.slice(0, n);
  }
  function gPlace(r, g) {
    var nd = NDIG[g], kind = r.pick(['val', 'at', 'exp']), digs, N, i;
    if (kind === 'exp') {
      nd = Math.min(nd, 5); digs = [];
      for (i = 0; i < nd; i++) digs.push(i === 0 ? r.int(1, 9) : r.int(0, 9));
      N = Number(digs.join(''));
      var parts = [];
      for (i = 0; i < nd; i++) { var p = nd - 1 - i, d = digs[i]; parts.push(d + ' ' + (d === 1 ? PNAME[p] : PLACE[p])); }
      return { q: 'Write as a number: ' + parts.join(' + ') + ' = ___', a: fmtN(N) };
    }
    digs = uniqueDigits(r, nd); N = Number(digs.join(''));
    if (kind === 'val') {
      var idx; do { idx = r.int(0, nd - 1); } while (digs[idx] === 0);
      var pw = nd - 1 - idx;
      return { q: 'What is the value of the digit ' + digs[idx] + ' in ' + fmtN(N) + '? ___', a: fmtN(digs[idx] * Math.pow(10, pw)) };
    }
    var ix = r.int(0, nd - 1), pp = nd - 1 - ix;
    return { q: 'Which digit is in the ' + PNAME[pp] + 's place of ' + fmtN(N) + '? ___', a: String(digs[ix]) };
  }

  /* ---------- rounding ---------- */
  function roundInt(n, p) { return Math.floor((n + p / 2) / p) * p; }
  var RN = { 1: [11, 99, [10]], 2: [11, 999, [10]], 3: [101, 9999, [10, 100]], 4: [1001, 99999, [10, 100, 1000]], 5: [10001, 999999, [10, 100, 1000, 10000, 100000]], 6: [10001, 999999, [100, 1000, 10000, 100000]] };
  function gRound(r, g) {
    if (g === 6 && r.f() < 0.4) {
      var h = r.int(101, 99999), whole = r.f() < 0.5, p = whole ? 100 : 10, rr = Math.floor((h + p / 2) / p) * p;
      return { q: 'Round ' + fmtDec(h, 2) + ' to the nearest ' + (whole ? 'whole number' : 'tenth') + '. ___', a: fmtDec(rr, 2, true) };
    }
    var c = RN[g], ps = c[2], p2 = r.pick(ps), n;
    do { n = r.int(c[0], c[1]); } while (n < 2 * p2);
    return { q: 'Round ' + fmtN(n) + ' to the nearest ' + PNAME[String(p2).length - 1] + '. ___', a: fmtN(roundInt(n, p2)) };
  }

  /* ---------- fractions ---------- */
  var FD = { 1: [2, 3, 4, 5, 6, 8, 10], 2: [2, 3, 4, 5, 6, 8, 10], 3: [2, 3, 4, 5, 6, 8, 10], 4: [2, 3, 4, 5, 6, 8, 10, 12], 5: [2, 3, 4, 5, 6, 8, 10, 12], 6: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12] };
  function fstr(n, d) { return n + '/' + d; }
  function resultStr(n, d) {
    var k = gcd(n, d); n /= k; d /= k;
    if (d === 1) return String(n);
    if (n > d) return Math.floor(n / d) + ' ' + (n % d) + '/' + d;
    return n + '/' + d;
  }
  function gFrac(r, g) {
    var kinds = g < 3 ? ['cmp', 'add'] : ['cmp', 'add', 'simp'], kind = r.pick(kinds), ds = FD[g], d, n1, n2, d1, d2;
    if (kind === 'simp') {
      var base, k;
      do { d = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]); n1 = r.int(1, d - 1); } while (gcd(n1, d) !== 1);
      k = r.int(2, g < 5 ? 4 : 6);
      return { q: 'Simplify ' + fstr(n1 * k, d * k) + ' = ___', a: fstr(n1, d) };
    }
    if (kind === 'cmp') {
      if (g < 3 || r.f() < 0.3) {
        d = r.pick(ds); n1 = r.int(1, d - 1); n2 = r.int(1, d - 1); d1 = d2 = d;
      } else if (r.f() < 0.3) {
        var p, q;
        do { q = r.pick(ds); p = r.int(1, q - 1); } while (gcd(p, q) !== 1);
        var k1 = r.int(1, 3), k2 = r.int(1, 3);
        n1 = p * k1; d1 = q * k1; n2 = p * k2; d2 = q * k2;
      } else {
        d1 = r.pick(ds); d2 = r.pick(ds); n1 = r.int(1, d1 - 1); n2 = r.int(1, d2 - 1);
      }
      var l = n1 * d2, rr = n2 * d1;
      return { q: fstr(n1, d1) + ' ___ ' + fstr(n2, d2), a: l > rr ? '>' : (l < rr ? '<' : '=') };
    }
    /* add */
    if (g <= 3) {
      d = r.pick(ds); if (d < 3) d = 4;
      n1 = r.int(1, d - 2); n2 = r.int(1, d - n1);
      return { q: fstr(n1, d) + ' + ' + fstr(n2, d) + ' = ___', a: resultStr(n1 + n2, d) };
    }
    if (g === 4) {
      d = r.pick(ds); n1 = r.int(1, d - 1); n2 = r.int(1, d - 1);
      return { q: fstr(n1, d) + ' + ' + fstr(n2, d) + ' = ___', a: resultStr(n1 + n2, d) };
    }
    if (g === 5) {
      var small = r.pick([2, 3, 4, 5, 6]), mult = r.pick([2, 3]);
      d1 = small; d2 = small * mult; n1 = r.int(1, d1 - 1); n2 = r.int(1, d2 - 1);
      if (r.f() < 0.5) { var tn = n1, td = d1; n1 = n2; d1 = d2; n2 = tn; d2 = td; }
    } else {
      d1 = r.pick(ds); d2 = r.pick(ds); n1 = r.int(1, d1 - 1); n2 = r.int(1, d2 - 1);
    }
    return { q: fstr(n1, d1) + ' + ' + fstr(n2, d2) + ' = ___', a: resultStr(n1 * d2 + n2 * d1, d1 * d2) };
  }

  /* ---------- decimals (integers scaled by 10 or 100) ---------- */
  function gDec(r, g) {
    var kinds = ['add', 'sub'], kind, dp, a, b, hi;
    if (g >= 5) kinds.push('mul');
    if (g >= 6) kinds.push('div');
    kind = r.pick(kinds);
    dp = g >= 5 ? 2 : 1;
    hi = { 1: 9, 2: 9, 3: 99, 4: 999, 5: 9999, 6: 99999 }[g];
    if (kind === 'add') { a = r.int(1, hi); b = r.int(1, hi); return { q: fmtDec(a, dp) + ' + ' + fmtDec(b, dp) + ' = ___', a: fmtDec(a + b, dp) }; }
    if (kind === 'sub') { a = r.int(2, hi); b = r.int(1, a); return { q: fmtDec(a, dp) + ' \u2212 ' + fmtDec(b, dp) + ' = ___', a: fmtDec(a - b, dp) }; }
    if (kind === 'mul') {
      a = r.int(11, g === 5 ? 999 : 9999); b = r.int(2, g === 5 ? 9 : 12);
      return { q: fmtDec(a, 2) + ' \u00d7 ' + b + ' = ___', a: fmtDec(a * b, 2, true) };
    }
    var d = r.int(2, 9), qq = r.int(11, 999);
    return { q: fmtDec(qq * d, 2) + ' \u00f7 ' + d + ' = ___', a: fmtDec(qq, 2, true) };
  }

  /* ---------- percentages ---------- */
  var PCTS = { 1: [50], 2: [50], 3: [10, 50, 100], 4: [10, 20, 25, 50, 75], 5: [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80, 90], 6: [5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 65, 70, 75, 80, 90, 95] };
  var PBASE = { 1: 60, 2: 100, 3: 100, 4: 400, 5: 1000, 6: 2000 };
  function gPct(r, g) {
    var kinds = ['of'];
    if (g >= 5) kinds.push('what');
    if (g >= 6) kinds.push('inc');
    var kind = r.pick(kinds), p = r.pick(PCTS[g]), m = 100 / gcd(p, 100), base = m * r.int(1, Math.max(1, Math.floor(PBASE[g] / m)));
    if (kind === 'of') return { q: 'What is ' + p + '% of ' + base + '? ___', a: String(base * p / 100) };
    if (kind === 'what') {
      return { q: (base * p / 100) + ' is what percent of ' + base + '? ___ %', a: String(p) };
    }
    var up = r.f() < 0.5;
    return { q: (up ? 'Increase ' : 'Decrease ') + base + ' by ' + p + '%. ___', a: String(up ? base + base * p / 100 : base - base * p / 100) };
  }

  /* ---------- simple equations ---------- */
  function gEq(r, g) {
    var v = g <= 2 ? '?' : 'x', form = r.int(1, Math.min(g, 6)), hi = { 1: 9, 2: 50, 3: 100, 4: 200, 5: 50, 6: 100 }[g], x, a, b, c;
    if (g >= 5 && r.f() < 0.7) form = g === 5 ? 5 : r.pick([5, 6, 6]);
    if (form === 1) { x = r.int(1, g === 1 ? 9 : hi); a = r.int(1, g === 1 ? 10 : hi); return { q: v + ' + ' + a + ' = ' + (x + a), a: String(x) }; }
    if (form === 2) { x = r.int(1, hi); a = r.int(1, hi); return { q: v + ' \u2212 ' + a + ' = ' + x, a: String(x + a) }; }
    if (form === 3) { a = r.int(2, 10); x = r.int(1, 12); return { q: a + ' \u00d7 ' + v + ' = ' + (a * x), a: String(x) }; }
    if (form === 4) { a = r.int(2, 10); b = r.int(2, 12); return { q: v + ' \u00f7 ' + a + ' = ' + b, a: String(a * b) }; }
    if (form === 5) { a = r.int(2, 9); x = r.int(1, 12); b = r.int(1, 30); return { q: a + v + ' + ' + b + ' = ' + (a * x + b), a: String(x) }; }
    a = r.int(2, 9); x = r.int(2, 20); b = r.int(1, a * x - 1); c = a * x - b;
    return { q: a + v + ' \u2212 ' + b + ' = ' + c, a: String(x) };
  }

  /* ---------- word problems ---------- */
  var NAMES = ['Aman', 'Mia', 'Leo', 'Sara', 'Ravi', 'Zoe', 'Omar', 'Lily', 'Ben', 'Anya', 'Noah', 'Priya', 'Sam', 'Ella', 'Kabir', 'Ivy'];
  var ITEMS = ['apples', 'stickers', 'marbles', 'cards', 'pencils', 'books', 'shells', 'balloons', 'cookies', 'stamps', 'beads', 'toy cars'];
  var HI = { 1: 10, 2: 30, 3: 90, 4: 200, 5: 500, 6: 900 };
  var MM = { 1: 5, 2: 5, 3: 10, 4: 12, 5: 15, 6: 25 };
  var WT = [
    { id: 'add', g: 1, mk: function (r, g) { return [r.int(1, HI[g]), r.int(1, HI[g])]; }, tx: function (n, a, b, it) { return a + ' has ' + n[0] + ' ' + it + '. ' + b + ' gives ' + a + ' ' + n[1] + ' more. How many ' + it + ' does ' + a + ' have now?'; } },
    { id: 'sub', g: 1, mk: function (r, g) { var a = r.int(2, HI[g]); return [a, r.int(1, a - 1)]; }, tx: function (n, a, b, it) { return a + ' had ' + n[0] + ' ' + it + ' and gave away ' + n[1] + '. How many ' + it + ' are left?'; } },
    { id: 'more', g: 1, mk: function (r, g) { var a = r.int(2, HI[g]); return [a, r.int(1, a - 1)]; }, tx: function (n, a, b, it) { return a + ' has ' + n[0] + ' ' + it + '. ' + b + ' has ' + n[1] + '. How many more ' + it + ' does ' + a + ' have than ' + b + '?'; } },
    { id: 'groups', g: 2, mk: function (r, g) { return [r.int(2, MM[g]), r.int(2, MM[g])]; }, tx: function (n, a, b, it) { return 'There are ' + n[0] + ' bags with ' + n[1] + ' ' + it + ' in each bag. How many ' + it + ' are there in all?'; } },
    { id: 'share', g: 2, mk: function (r, g) { var d = r.int(2, MM[g]); return [d * r.int(2, MM[g]), d]; }, tx: function (n, a, b, it) { return n[0] + ' ' + it + ' are shared equally among ' + n[1] + ' friends. How many ' + it + ' does each friend get?'; } },
    { id: 'three', g: 3, mk: function (r, g) { return [r.int(10, HI[g]), r.int(10, HI[g]), r.int(10, HI[g])]; }, tx: function (n, a) { return a + ' read ' + n[0] + ' pages on Monday, ' + n[1] + ' pages on Tuesday and ' + n[2] + ' pages on Wednesday. How many pages did ' + a + ' read in all?'; } },
    { id: 'boxes', g: 3, mk: function (r, g) { var a = r.int(3, MM[g]); return [a, r.int(2, MM[g]), r.int(1, a - 1)]; }, tx: function (n, a, b, it) { return 'A box holds ' + n[0] + ' ' + it + '. ' + a + ' has ' + n[1] + ' full boxes and ' + n[2] + ' extra ' + it + '. How many ' + it + ' does ' + a + ' have in all?'; } },
    { id: 'ticket', g: 3, mk: function (r, g) { return [r.int(2, MM[g] * 2), r.int(2, MM[g])]; }, tx: function (n) { return 'One ticket costs $' + n[0] + '. How many dollars do ' + n[1] + ' tickets cost?'; }, u: '$' },
    { id: 'change', g: 3, mk: function (r, g) { var c = r.int(1, Math.floor(HI[g] / 2)); return [c, c + r.int(1, 20)]; }, tx: function (n, a) { return a + ' buys a toy for $' + n[0] + ' and pays with $' + n[1] + '. How many dollars of change does ' + a + ' get?'; }, u: '$' },
    { id: 'perim', g: 3, mk: function (r, g) { return [r.int(2, Math.min(HI[g], 40)), r.int(2, Math.min(HI[g], 40))]; }, tx: function (n) { return 'A rectangle is ' + n[0] + ' cm long and ' + n[1] + ' cm wide. What is its perimeter in centimetres?'; }, u: ' cm' },
    { id: 'area', g: 3, mk: function (r, g) { return [r.int(2, MM[g] * 2), r.int(2, MM[g] * 2)]; }, tx: function (n) { return 'A garden is ' + n[0] + ' m long and ' + n[1] + ' m wide. What is its area in square metres?'; }, u: ' sq m' },
    { id: 'fracof', g: 4, mk: function (r, g) { var d = r.pick([2, 3, 4, 5, 10]); return [d * r.int(2, MM[g]), 1, d]; }, tx: function (n, a, b, it) { return a + ' has ' + n[0] + ' ' + it + ' and gives away 1/' + n[2] + ' of them. How many ' + it + ' does ' + a + ' give away?'; } },
    { id: 'speed', g: 4, mk: function (r) { return [r.int(10, 60), r.int(2, 9)]; }, tx: function (n, a) { return a + ' rides a bike ' + n[0] + ' km each hour for ' + n[1] + ' hours. How many kilometres does ' + a + ' ride in all?'; }, u: ' km' },
    { id: 'buy2', g: 5, mk: function (r) { var k = r.int(2, 9), p = r.int(2, 30); return [k, p, k * p + r.int(1, 50)]; }, tx: function (n, a, b, it) { return a + ' buys ' + n[0] + ' ' + it + ' for $' + n[1] + ' each and pays with $' + n[2] + '. How many dollars of change does ' + a + ' get?'; }, u: '$' },
    { id: 'avg', g: 5, mk: function (r) { var a = r.int(40, 100), b = r.int(40, 100), c = r.int(40, 100); c += (3 - (a + b + c) % 3) % 3; if (c > 100) c -= 3; return [a, b, c]; }, tx: function (n, a) { return a + ' scored ' + n[0] + ', ' + n[1] + ' and ' + n[2] + ' points in three games. What is the average score per game?'; } },
    { id: 'disc', g: 6, mk: function (r) { return [20 * r.int(1, 12), r.pick([10, 20, 25, 50])]; }, tx: function (n) { return 'A bag costs $' + n[0] + '. It is on sale for ' + n[1] + '% off. What is the sale price in dollars?'; }, u: '$' }
  ];
  function wordAns(id, n) {
    switch (id) {
      case 'add': return n[0] + n[1];
      case 'sub': case 'more': return n[0] - n[1];
      case 'groups': return n[0] * n[1];
      case 'share': return n[0] / n[1];
      case 'three': return n[0] + n[1] + n[2];
      case 'boxes': return n[0] * n[1] + n[2];
      case 'ticket': return n[0] * n[1];
      case 'change': return n[1] - n[0];
      case 'perim': return 2 * (n[0] + n[1]);
      case 'area': return n[0] * n[1];
      case 'fracof': return n[0] / n[2];
      case 'speed': return n[0] * n[1];
      case 'buy2': return n[2] - n[0] * n[1];
      case 'avg': return (n[0] + n[1] + n[2]) / 3;
      case 'disc': return n[0] - n[0] * n[1] / 100;
    }
  }
  function gWord(r, g) {
    var pool = WT.filter(function (t) { return t.g <= g; }), t = r.pick(pool), n = t.mk(r, g);
    var a = r.pick(NAMES), b; do { b = r.pick(NAMES); } while (b === a);
    var it = r.pick(ITEMS), ans = wordAns(t.id, n), s = String(ans);
    if (t.u === '$') s = '$' + s; else if (t.u) s = s + t.u;
    return { q: t.tx(n, a, b, it), a: s, word: true };
  }

  /* ---------- telling time as numbers ---------- */
  function gTime(r, g) {
    var kinds = ['words'], kind, h, m, s, e;
    if (g >= 3) kinds.push('add');
    if (g >= 4) kinds.push('elapsed');
    if (g >= 5) kinds.push('conv');
    kind = r.pick(kinds);
    if (kind === 'words') {
      h = r.int(1, 12);
      var forms = g === 1 ? ['oclock', 'half'] : ['oclock', 'half', 'qpast', 'qto', 'past', 'to'], f = r.pick(forms), prev = h === 1 ? 12 : h - 1;
      if (f === 'oclock') return { q: 'Write "' + h + ' o\'clock" as a digital time: ___', a: fmtT(h, 0) };
      if (f === 'half') return { q: 'Write "half past ' + h + '" as a digital time: ___', a: fmtT(h, 30) };
      if (f === 'qpast') return { q: 'Write "quarter past ' + h + '" as a digital time: ___', a: fmtT(h, 15) };
      if (f === 'qto') return { q: 'Write "quarter to ' + h + '" as a digital time: ___', a: fmtT(prev, 45) };
      m = r.pick([5, 10, 20, 25]);
      if (f === 'past') return { q: 'Write "' + m + ' minutes past ' + h + '" as a digital time: ___', a: fmtT(h, m) };
      return { q: 'Write "' + m + ' minutes to ' + h + '" as a digital time: ___', a: fmtT(prev, 60 - m) };
    }
    if (kind === 'add') {
      h = r.int(1, 12); m = g === 3 ? 5 * r.int(0, 11) : r.int(0, 59);
      var add = g === 3 ? 5 * r.int(1, 18) : r.int(1, 150), tot = (h % 12) * 60 + m + add, hh = Math.floor(tot / 60) % 12;
      return { q: 'What time is it ' + add + ' minutes after ' + fmtT(h, m) + '? (12-hour clock) ___', a: fmtT(hh === 0 ? 12 : hh, tot % 60) };
    }
    if (kind === 'elapsed') {
      s = r.int(6 * 12, 17 * 12) * 5; var d = g === 4 ? 5 * r.int(3, 36) : r.int(15, 240); e = s + d;
      return { q: 'A film starts at ' + t12(s) + ' and ends at ' + t12(e) + '. How many minutes long is it? ___', a: String(d) };
    }
    h = r.int(0, 23); m = r.int(0, 59);
    if (r.f() < 0.5) return { q: 'Write ' + pad2(h) + ':' + pad2(m) + ' in 12-hour time (am or pm): ___', a: t12(h * 60 + m) };
    return { q: 'Write ' + t12(h * 60 + m) + ' in 24-hour time: ___', a: pad2(h) + ':' + pad2(m) };
  }
  function t12(mins) { var h = Math.floor(mins / 60) % 24, m = mins % 60; return fmtT(h % 12 === 0 ? 12 : h % 12, m) + (h < 12 ? ' am' : ' pm'); }

  /* ---------- number patterns ---------- */
  function gPattern(r, g) {
    var kinds = ['arith'], kind, seq, ans, i, blank;
    if (g >= 3) kinds.push('arith', 'mid');
    if (g >= 4) kinds.push('geo');
    if (g >= 5) kinds.push('sq', 'fib');
    if (g >= 6) kinds.push('diff2');
    kind = r.pick(kinds);
    if (kind === 'arith' || kind === 'mid') {
      var steps = { 1: [1, 2, 5, 10], 2: [2, 3, 4, 5, 10], 3: [2, 3, 4, 5, 6, 7, 8, 9, 10, 25], 4: [3, 6, 7, 8, 9, 11, 12, 15, 25, 50], 5: [12, 15, 17, 25, 35, 50, 75, 125], 6: [13, 19, 24, 45, 60, 125, 250] }[g];
      var st = r.pick(steps), down = g >= 2 && r.f() < 0.4, len = kind === 'mid' ? 5 : 5, start;
      start = down ? st * len + r.int(0, 3 * st) : r.int(0, g === 1 ? 20 : 10 * st);
      seq = []; for (i = 0; i < len; i++) seq.push(start + (down ? -st : st) * i);
      blank = kind === 'mid' ? r.int(1, 3) : len - 1;
    } else if (kind === 'geo') {
      var half = g >= 5 && r.f() < 0.4;
      if (half) { var s0 = 16 * r.int(1, 10); seq = [s0, s0 / 2, s0 / 4, s0 / 8, s0 / 16]; }
      else { var rt = r.int(2, g === 4 ? 3 : 5), a0 = r.int(1, 5); seq = [a0, a0 * rt, a0 * rt * rt, a0 * rt * rt * rt, a0 * rt * rt * rt * rt]; }
      blank = 4;
    } else if (kind === 'sq') {
      var k = r.int(1, 9), cube = g >= 6 && r.f() < 0.4; if (cube) k = r.int(1, 6);
      seq = []; for (i = 0; i < 5; i++) seq.push(cube ? Math.pow(k + i, 3) : (k + i) * (k + i));
      blank = 4;
    } else if (kind === 'fib') {
      seq = [r.int(1, 9), r.int(1, 9)]; for (i = 2; i < 6; i++) seq.push(seq[i - 1] + seq[i - 2]);
      blank = 5;
    } else {
      var s1 = r.int(1, 20), d1 = r.int(1, 6), d2 = r.int(1, 3);
      seq = []; for (i = 0; i < 6; i++) seq.push(s1 + d1 * i + d2 * i * (i - 1) / 2);
      blank = 5;
    }
    ans = seq[blank];
    var shown = seq.slice(0, kind === 'mid' ? 5 : blank + 1).map(function (v, j) { return j === blank ? '___' : String(v); });
    return { q: shown.join(',  ') + (kind === 'mid' ? '' : ''), a: String(ans), m: { k: kind, seq: seq, blank: blank } };
  }

  /* ---------- topics ---------- */
  var TOPICS = [
    { id: 'add', label: 'Addition', gen: gAdd, instr: 'Add. Write each answer on the line.' },
    { id: 'sub', label: 'Subtraction', gen: gSub, instr: 'Subtract. Write each answer on the line.' },
    { id: 'mul', label: 'Multiplication', gen: gMul, instr: 'Multiply. Write each answer on the line.' },
    { id: 'div', label: 'Division', gen: gDiv, instr: 'Divide. Every answer is a whole number with nothing left over.' },
    { id: 'mixed', label: 'Mixed operations', gen: gMixed, instr: 'Look at each sign carefully, then work out the answer.' },
    { id: 'place', label: 'Place value', gen: gPlace, instr: 'Answer each place value question.' },
    { id: 'round', label: 'Rounding', gen: gRound, instr: 'Round each number. A number exactly halfway rounds up.' },
    { id: 'frac', label: 'Fractions (add, compare, simplify)', gen: gFrac, instr: 'Write <, > or = to compare, add fractions, or simplify. Give answers in simplest form (use a mixed number if the answer is more than 1).' },
    { id: 'dec', label: 'Decimals', gen: gDec, instr: 'Work out each decimal calculation.' },
    { id: 'pct', label: 'Percentages', gen: gPct, instr: 'Work out each percentage question.' },
    { id: 'eq', label: 'Simple equations', gen: gEq, instr: 'Find the missing number in each equation.' },
    { id: 'word', label: 'Word problems', gen: gWord, instr: 'Read each problem, work it out, and write the answer on the line.', one: true },
    { id: 'time', label: 'Telling time as numbers', gen: gTime, instr: 'Answer each time question. Write times like 3:45.' },
    { id: 'pattern', label: 'Number patterns', gen: gPattern, instr: 'Find the rule and fill in the missing number.' }
  ];
  function topicById(id) { for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].id === id) return TOPICS[i]; return null; }

  function makeSheet(topicId, grade, count, seed) {
    var t = topicById(topicId), r = mkRng(seed + '|' + topicId + '|' + grade), items = [], seen = {}, tries = 0, p;
    grade = Math.max(1, Math.min(6, grade | 0));
    while (items.length < count) {
      p = t.gen(r, grade); tries++;
      if (seen[p.q] && tries < count * 30) continue;
      seen[p.q] = 1; items.push(p);
    }
    return { topic: t, grade: grade, items: items };
  }

  var api = { makeSheet: makeSheet, TOPICS: TOPICS, mkRng: mkRng, roundInt: roundInt, fmtDec: fmtDec, wordAns: wordAns };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  /* ---------- page ---------- */
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function fr(s) { return esc(s).replace(/(\d+)\/(\d+)/g, '<span class="fr"><sup>$1</sup>&#8260;<sub>$2</sub></span>'); }
  var CHARTS = [
    { id: 'chart-mult', label: 'Chart: multiplication table 1 to 12' },
    { id: 'chart-multblank', label: 'Chart: multiplication table to fill in' },
    { id: 'chart-100blank', label: 'Chart: blank 100 chart' },
    { id: 'chart-100', label: 'Chart: 100 chart (filled in)' }
  ];
  var cur = { code: '' };

  function newCode() {
    var c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '', i;
    for (i = 0; i < 6; i++) s += c.charAt(Math.floor(Math.random() * c.length));
    return s;
  }
  function multTable(fill) {
    var h = '<table class="ws-chart"><tr><th>&times;</th>', i, j;
    for (i = 1; i <= 12; i++) h += '<th>' + i + '</th>';
    h += '</tr>';
    for (i = 1; i <= 12; i++) {
      h += '<tr><th>' + i + '</th>';
      for (j = 1; j <= 12; j++) h += '<td>' + (fill ? i * j : '') + '</td>';
      h += '</tr>';
    }
    return h + '</table>';
  }
  function hundred(fill) {
    var h = '<table class="ws-chart h100">', i, j;
    for (i = 0; i < 10; i++) { h += '<tr>'; for (j = 1; j <= 10; j++) h += '<td>' + (fill ? i * 10 + j : '') + '</td>'; h += '</tr>'; }
    return h + '</table>';
  }
  function head(title, sub) {
    return '<div class="ws-top"><span>Name: <i class="ws-line"></i></span><span>Date: <i class="ws-line s"></i></span><span>Score: <i class="ws-line s"></i> / <b id="ws-tot"></b></span></div><h2 class="ws-title">' + esc(title) + '</h2>' + (sub ? '<p class="ws-instr">' + esc(sub) + '</p>' : '');
  }

  function render() {
    var topic = $('topic').value, isChart = topic.indexOf('chart') === 0, grade = +$('grade').value, count = +$('count').value;
    var seedBox = $('seed').value.trim(), seed = seedBox || cur.code;
    if (!seed) { seed = cur.code = newCode(); }
    var sheet = $('sheet'), key = $('key'), h, k;
    document.body.classList.toggle('ischart', isChart);
    $('gradeRow').hidden = isChart; $('countRow').hidden = isChart;
    if (isChart) {
      var title = CHARTS.filter(function (c) { return c.id === topic; })[0].label.replace('Chart: ', '');
      var fill = topic === 'chart-mult' || topic === 'chart-100';
      h = head(title.charAt(0).toUpperCase() + title.slice(1), topic.indexOf('mult') > -1 ? 'Find a number on the top and one on the side. Where they meet is the product.' : 'Fill in the numbers 1 to 100.');
      h += topic.indexOf('mult') > -1 ? multTable(fill) : hundred(fill);
      sheet.innerHTML = h.replace('<b id="ws-tot"></b>', '100');
      if (topic === 'chart-multblank') { key.innerHTML = head('Answer key: multiplication table', '') + multTable(true); }
      else if (topic === 'chart-100blank') { key.innerHTML = head('Answer key: 100 chart', '') + hundred(true); }
      else key.innerHTML = '<p class="ws-instr">This chart is already filled in. There is no separate answer key.</p>';
      key.innerHTML = key.innerHTML.replace('<b id="ws-tot"></b>', '');
      $('code').textContent = '';
      return;
    }
    var S = makeSheet(topic, grade, count, seed), t = S.topic;
    var tpl = 'Grade ' + grade + ': ' + t.label;
    h = head(tpl, t.instr) + '<ol class="ws-list' + (t.one ? ' one' : '') + '">';
    S.items.forEach(function (it, i) {
      h += '<li><b class="ws-n">' + (i + 1) + '.</b> <span class="ws-q">' + fr(it.q).replace('___', '<i class="ws-blank"></i>') + (it.word ? '<br><span class="ws-ans">Answer: <i class="ws-blank"></i></span>' : '') + '</span></li>';
    });
    h += '</ol><p class="ws-code">Sheet code ' + esc(seed) + ' &middot; Grade ' + grade + ' &middot; ' + count + ' problems</p>';
    sheet.innerHTML = h.replace('<b id="ws-tot"></b>', count);
    k = '<h2 class="ws-title">Answer key</h2><p class="ws-instr">' + esc(tpl) + ' &middot; Sheet code ' + esc(seed) + '</p><div class="ws-keys">';
    S.items.forEach(function (it, i) { k += '<div><b>' + (i + 1) + '.</b> ' + fr(it.a) + '</div>'; });
    key.innerHTML = k + '</div>';
    $('code').textContent = 'Sheet code: ' + seed + '. Type this code in the "Sheet code" box and press Make sheet to get the same worksheet again.';
    try { history.replaceState(null, '', '#t=' + topic + '&g=' + grade + '&n=' + count + '&s=' + encodeURIComponent(seed)); } catch (e) { }
  }

  function init() {
    var tsel = $('topic'), i;
    TOPICS.forEach(function (t) { var o = document.createElement('option'); o.value = t.id; o.textContent = t.label; tsel.appendChild(o); });
    CHARTS.forEach(function (c) { var o = document.createElement('option'); o.value = c.id; o.textContent = c.label; tsel.appendChild(o); });
    var m = /#(.*)$/.exec(location.hash || ''), q = {};
    if (m) m[1].split('&').forEach(function (kv) { var p = kv.split('='); q[p[0]] = decodeURIComponent(p[1] || ''); });
    if (q.t && topicById(q.t)) tsel.value = q.t;
    if (q.g >= 1 && q.g <= 6) $('grade').value = q.g;
    if (q.n === '10' || q.n === '20' || q.n === '30') $('count').value = q.n;
    if (q.s && /^[\w-]{1,30}$/.test(q.s)) cur.code = q.s;
    ['topic', 'grade', 'count'].forEach(function (id) { $(id).addEventListener('change', render); });
    $('make').addEventListener('click', function () { if (!$('seed').value.trim()) cur.code = newCode(); render(); });
    $('seed').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); render(); } });
    $('newsheet').addEventListener('click', function () { $('seed').value = ''; cur.code = newCode(); render(); });
    $('showkey').addEventListener('change', function () { document.body.classList.toggle('show-key', this.checked); });
    $('inckey').addEventListener('change', function () { document.body.classList.toggle('inc-key', this.checked); });
    $('print').addEventListener('click', function () { document.body.classList.toggle('inc-key', $('inckey').checked); window.print(); });
    document.body.classList.add('inc-key');
    render();
  }
  init();
})();
