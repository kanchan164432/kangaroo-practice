/* Builds the printable-worksheet landing pages in ./sheets/.
   Run: node gen-sheet-pages.js [manifestPath]
   Reads: worksheets.js (generator logic), gen-sheet-content.js (hand-written text).
   Writes: sheets/index.html, sheets/<slug>.html, sheets/<slug>-grade-<n>.html and a manifest of URL paths.
   Every sample answer is produced by worksheets.js and then re-checked by an independent parser below. */
'use strict';
var fs = require('fs'), path = require('path');
var WS = require('./worksheets.js');
var TOPICS = require('./gen-sheet-content.js').TOPICS;
var EXTRA = require('./gen-sheet-extra.js'), WORKED = require('./gen-sheet-worked.js');
var TBYID = {}; TOPICS.forEach(function (t) { TBYID[t.id] = t; });
var workErrors = [];

var ROOT = __dirname, OUT = path.join(ROOT, 'sheets');
var BASE = 'https://kangaroo.kanchankumari.com/';
var MANIFEST = process.argv[2] || '/private/tmp/claude-501/s/416298813150/scratchpad/manifest_sheets.txt';

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function frac(s) { return esc(s).replace(/(\d+)\/(\d+)/g, '<span class="fr"><sup>$1</sup>&#8260;<sub>$2</sub></span>'); }
function lc(s) { return s.toLowerCase(); }

/* ---------- independent answer checker (parses the question text, does not reuse generator code) ---------- */
function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
function num(s) { return parseFloat(String(s).replace(/,/g, '')); }
function near(a, b) { return Math.abs(a - b) < 1e-9; }
function parseT12(s) { var m = /^(\d+):(\d\d) (am|pm)$/.exec(s); var h = +m[1] % 12; if (m[3] === 'pm') h += 12; return h * 60 + +m[2]; }
function digitalOf(mins) { mins = ((mins % 1440) + 1440) % 1440; var h = Math.floor(mins / 60) % 12 || 12, m = mins % 60; return h + ':' + (m < 10 ? '0' + m : m); }
/* returns true (verified), false (WRONG) or null (no checker for this question shape) */
function verify(topic, g, it) {
  var q = it.q, a = it.a, m, x;
  if (topic === 'add' || topic === 'sub' || topic === 'mul' || topic === 'div' || topic === 'mixed' || topic === 'dec') {
    m = /^([\d.,]+) ([+\u2212\u00d7\u00f7]) ([\d.,]+) = ___$/.exec(q);
    if (!m) return null;
    var A = num(m[1]), B = num(m[3]);
    x = m[2] === '+' ? A + B : m[2] === '\u2212' ? A - B : m[2] === '\u00d7' ? A * B : A / B;
    if (m[2] === '\u2212' && x < 0) return false;
    if (m[2] === '\u00f7' && !near(x, Math.round(x)) && topic !== 'dec') return false;
    return near(x, num(a));
  }
  if (topic === 'eq') {
    if ((m = /^[?x] \+ (\d+) = (\d+)$/.exec(q))) return +a === m[2] - m[1];
    if ((m = /^[?x] \u2212 (\d+) = (\d+)$/.exec(q))) return +a === +m[2] + +m[1];
    if ((m = /^(\d+) \u00d7 [?x] = (\d+)$/.exec(q))) return +a * m[1] === +m[2];
    if ((m = /^[?x] \u00f7 (\d+) = (\d+)$/.exec(q))) return +a / m[1] === +m[2];
    if ((m = /^(\d+)[?x] \+ (\d+) = (\d+)$/.exec(q))) return +a * m[1] + +m[2] === +m[3];
    if ((m = /^(\d+)[?x] \u2212 (\d+) = (\d+)$/.exec(q))) return +a * m[1] - m[2] === +m[3];
    return null;
  }
  if (topic === 'pct') {
    if ((m = /^What is (\d+)% of (\d+)\? ___$/.exec(q))) return near(+m[1] * m[2] / 100, +a);
    if ((m = /^(\d+) is what percent of (\d+)\? ___ %$/.exec(q))) return near(+m[1] * 100 / m[2], +a);
    if ((m = /^(Increase|Decrease) (\d+) by (\d+)%\. ___$/.exec(q))) return near(+m[2] + (m[1] === 'Increase' ? 1 : -1) * m[2] * m[3] / 100, +a);
    return null;
  }
  if (topic === 'frac') {
    if ((m = /^(\d+)\/(\d+) ___ (\d+)\/(\d+)$/.exec(q))) { var l = m[1] * m[4], r = m[3] * m[2]; return a === (l > r ? '>' : l < r ? '<' : '='); }
    if ((m = /^(\d+)\/(\d+) \+ (\d+)\/(\d+) = ___$/.exec(q))) {
      var N = m[1] * m[4] + m[3] * m[2], D = m[2] * m[4], v = N / D, mm = /^(?:(\d+) )?(\d+)(?:\/(\d+))?$/.exec(a);
      if (!mm) return false;
      var w = mm[1] ? +mm[1] : (mm[3] ? 0 : +mm[2]), fn = mm[1] ? +mm[2] : (mm[3] ? +mm[2] : 0), fd = mm[3] ? +mm[3] : 1;
      if (mm[3] && gcd(fn, fd) !== 1) return false;
      if (mm[3] && fn >= fd) return false;
      return near(w + fn / fd, v);
    }
    if ((m = /^Simplify (\d+)\/(\d+) = ___$/.exec(q))) { var s = /^(\d+)\/(\d+)$/.exec(a); return !!s && gcd(+s[1], +s[2]) === 1 && s[1] * m[2] === s[2] * m[1]; }
    return null;
  }
  if (topic === 'round') {
    if ((m = /^Round ([\d,]+) to the nearest (ten|hundred|thousand|ten thousand|hundred thousand)\. ___$/.exec(q))) {
      var p = { 'ten': 10, 'hundred': 100, 'thousand': 1000, 'ten thousand': 10000, 'hundred thousand': 100000 }[m[2]], n = num(m[1]);
      return num(a) === Math.floor((n + p / 2) / p) * p;
    }
    if ((m = /^Round ([\d.]+) to the nearest (whole number|tenth)\. ___$/.exec(q))) {
      var h = Math.round(parseFloat(m[1]) * 100), pp = m[2] === 'tenth' ? 10 : 100;
      return near(num(a) * 100, Math.floor((h + pp / 2) / pp) * pp);
    }
    return null;
  }
  if (topic === 'place') {
    if ((m = /^What is the value of the digit (\d) in ([\d,]+)\? ___$/.exec(q))) {
      var ds = m[2].replace(/,/g, ''), i = ds.indexOf(m[1]);
      if (i < 0 || ds.indexOf(m[1], i + 1) >= 0) return false;
      return num(a) === +m[1] * Math.pow(10, ds.length - 1 - i);
    }
    if ((m = /^Which digit is in the (.+?)s place of ([\d,]+)\? ___$/.exec(q))) {
      var names = ['one', 'ten', 'hundred', 'thousand', 'ten thousand', 'hundred thousand', 'million'], d2 = m[2].replace(/,/g, ''), k = names.indexOf(m[1]);
      return k >= 0 && a === d2.charAt(d2.length - 1 - k);
    }
    if ((m = /^Write as a number: (.+) = ___$/.exec(q))) {
      var tot = 0, ok = true;
      m[1].split(' + ').forEach(function (part) {
        var mp = /^(\d) (one|ten|hundred|thousand|ten thousand|ones|tens|hundreds|thousands|ten thousands)$/.exec(part);
        if (!mp) { ok = false; return; }
        var pw = { one: 1, ones: 1, ten: 10, tens: 10, hundred: 100, hundreds: 100, thousand: 1000, thousands: 1000, 'ten thousand': 10000, 'ten thousands': 10000 }[mp[2]];
        tot += +mp[1] * pw;
      });
      return ok && num(a) === tot;
    }
    return null;
  }
  if (topic === 'time') {
    if ((m = /^Write "(\d+) o'clock" as a digital time: ___$/.exec(q))) return a === m[1] + ':00';
    if ((m = /^Write "half past (\d+)" as a digital time: ___$/.exec(q))) return a === m[1] + ':30';
    if ((m = /^Write "quarter past (\d+)" as a digital time: ___$/.exec(q))) return a === m[1] + ':15';
    if ((m = /^Write "quarter to (\d+)" as a digital time: ___$/.exec(q))) return a === (m[1] === '1' ? 12 : m[1] - 1) + ':45';
    if ((m = /^Write "(\d+) minutes past (\d+)" as a digital time: ___$/.exec(q))) return a === m[2] + ':' + (m[1] < 10 ? '0' : '') + m[1];
    if ((m = /^Write "(\d+) minutes to (\d+)" as a digital time: ___$/.exec(q))) return a === (m[2] === '1' ? 12 : m[2] - 1) + ':' + (60 - m[1]);
    if ((m = /^What time is it (\d+) minutes after (\d+):(\d\d)\? \(12-hour clock\) ___$/.exec(q))) return a === digitalOf((+m[2] % 12) * 60 + +m[3] + +m[1]);
    if ((m = /^A film starts at (.+) and ends at (.+)\. How many minutes long is it\? ___$/.exec(q))) return +a === parseT12(m[2]) - parseT12(m[1]);
    if ((m = /^Write (\d\d):(\d\d) in 12-hour time \(am or pm\): ___$/.exec(q))) { var tt = +m[1] * 60 + +m[2]; return a === digitalOf(tt) + (tt < 720 ? ' am' : ' pm'); }
    if ((m = /^Write (.+ (?:am|pm)) in 24-hour time: ___$/.exec(q))) { var t3 = parseT12(m[1]); return a === (Math.floor(t3 / 60) < 10 ? '0' : '') + Math.floor(t3 / 60) + ':' + (t3 % 60 < 10 ? '0' : '') + t3 % 60; }
    return null;
  }
  if (topic === 'pattern') {
    var parts = q.split(/,\s+/), blank = parts.indexOf('___');
    if (blank < 0) return false;
    var seq = parts.map(function (s) { return s === '___' ? +a : +s; });
    /* mid-blank sequences show five terms; end-blank ones stop at the blank. Both are checked as complete sequences. */
    var okRule = false, n = seq.length, i2, d = seq[1] - seq[0], rr;
    var cd = seq.every(function (v, j) { return j === 0 || v - seq[j - 1] === d; });
    var cr = seq[0] !== 0 && seq.every(function (v, j) { return j === 0 || (v * 1 === seq[j - 1] * (seq[1] / seq[0])); });
    var sq = seq.every(function (v, j) { return Math.round(Math.sqrt(v)) === Math.round(Math.sqrt(seq[0])) + j && Math.pow(Math.round(Math.sqrt(v)), 2) === v; });
    var cu = seq.every(function (v, j) { return Math.pow(Math.round(Math.cbrt(seq[0])) + j, 3) === v; });
    var fb = n >= 4 && seq.every(function (v, j) { return j < 2 || v === seq[j - 1] + seq[j - 2]; });
    var dd = n >= 4 ? seq.slice(1).map(function (v, j) { return v - seq[j]; }) : [], c2 = dd.length >= 3 && dd.every(function (v, j) { return j === 0 || v - dd[j - 1] === dd[1] - dd[0]; });
    okRule = cd || cr || sq || cu || fb || c2;
    return okRule;
  }
  if (topic === 'word') {
    var dol = function (v) { return '$' + v; };
    if ((m = /has (\d+) [a-z ]+\. \w+ gives \w+ (\d+) more\./.exec(q))) return a === String(+m[1] + +m[2]);
    if ((m = /had (\d+) [a-z ]+ and gave away (\d+)\./.exec(q))) return a === String(m[1] - m[2]);
    if ((m = /has (\d+) [a-z ]+\. \w+ has (\d+)\. How many more/.exec(q))) return a === String(m[1] - m[2]);
    if ((m = /There are (\d+) bags with (\d+) [a-z ]+ in each bag/.exec(q))) return a === String(m[1] * m[2]);
    if ((m = /^(\d+) [a-z ]+ are shared equally among (\d+) friends/.exec(q))) return a === String(m[1] / m[2]);
    if ((m = /read (\d+) pages on Monday, (\d+) pages on Tuesday and (\d+) pages on Wednesday/.exec(q))) return a === String(+m[1] + +m[2] + +m[3]);
    if ((m = /A box holds (\d+) [a-z ]+\. \w+ has (\d+) full boxes and (\d+) extra/.exec(q))) return a === String(m[1] * m[2] + +m[3]);
    if ((m = /One ticket costs \$(\d+)\. How many dollars do (\d+) tickets cost/.exec(q))) return a === dol(m[1] * m[2]);
    if ((m = /buys a toy for \$(\d+) and pays with \$(\d+)\./.exec(q))) return a === dol(m[2] - m[1]);
    if ((m = /rectangle is (\d+) cm long and (\d+) cm wide/.exec(q))) return a === 2 * (+m[1] + +m[2]) + ' cm';
    if ((m = /garden is (\d+) m long and (\d+) m wide/.exec(q))) return a === m[1] * m[2] + ' sq m';
    if ((m = /has (\d+) [a-z ]+ and gives away 1\/(\d+) of them/.exec(q))) return a === String(m[1] / m[2]);
    if ((m = /rides a bike (\d+) km each hour for (\d+) hours/.exec(q))) return a === m[1] * m[2] + ' km';
    if ((m = /buys (\d+) [a-z ]+ for \$(\d+) each and pays with \$(\d+)\./.exec(q))) return a === dol(m[3] - m[1] * m[2]);
    if ((m = /scored (\d+), (\d+) and (\d+) points/.exec(q))) return a === String((+m[1] + +m[2] + +m[3]) / 3) && (+m[1] + +m[2] + +m[3]) % 3 === 0;
    if ((m = /costs \$(\d+)\. It is on sale for (\d+)% off/.exec(q))) return a === dol(m[1] - m[1] * m[2] / 100);
    return null;
  }
  return null;
}

/* ---------- samples ---------- */
var stats = { verified: 0, unverified: 0, wrong: [] };
function sample(tp, g, n, seed) {
  var S = WS.makeSheet(tp.id, g, n, seed);
  S.items.forEach(function (it) {
    var v = verify(tp.id, g, it);
    if (v === true) stats.verified++;
    else if (v === null) { stats.unverified++; stats.wrong.push('NOCHECK ' + tp.id + ' g' + g + ': ' + it.q); }
    else stats.wrong.push('WRONG ' + tp.id + ' g' + g + ': ' + it.q + ' -> ' + it.a);
  });
  return S.items;
}

/* ---------- shared page pieces ---------- */
var CSS = '.wx{background:#fff;border-radius:12px;padding:4px 16px 10px;margin:10px 0;box-shadow:0 2px 8px #0002;overflow-wrap:anywhere}.wx h3{margin:.7em 0 .3em;font-size:1.05em}.wx ol{padding-left:22px;margin:.3em 0}.wx li{margin:5px 0}.wx p.ans{margin:.4em 0 0;font-weight:700;color:#2b8a3e}.nx{padding-left:20px}.nx li{margin:8px 0}' +
  '.cr{font-size:.92em;color:#555;margin:6px 0}.cr a{color:#364fc7;display:inline-block;padding:10px 2px;min-height:44px}.cr span{margin:0 4px}' +
  '.btn,.pill,a.pill{min-height:48px;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}' +
  '.cta{background:#fff;border-radius:16px;padding:16px;box-shadow:0 2px 8px #0002;margin:14px 0}.cta .btn{font-size:1.1em}' +
  '.pills{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0;padding:0;list-style:none}.pills li{margin:0}.pills a{padding:8px 16px}' +
  '.st{width:100%;border-collapse:collapse;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px #0002;font-size:16px}' +
  '.st th,.st td{padding:10px 12px;text-align:left;border-bottom:1px solid #e3e8ff;vertical-align:top;overflow-wrap:anywhere}.st th{background:#e9ecff;color:#364fc7}' +
  '.st td.n{width:2.2em;font-weight:700}.st td.a{font-weight:700;color:#2b8a3e;white-space:nowrap}' +
  '.fr{display:inline-block;vertical-align:middle;font-size:.9em;white-space:nowrap}.fr sup,.fr sub{font-size:.8em;line-height:1}' +
  '.tipbox{background:#fff;border-left:5px solid #5f7dff;padding:10px 14px;border-radius:8px;margin:10px 0}' +
  '.pn{background:#fff9db;border-left:5px solid #f08c00;padding:10px 14px;border-radius:8px;margin:10px 0}' +
  '.sm li{margin:4px 0}.sm ul.plain{padding-left:20px}' +
  '.tw{overflow-x:auto}.gl a{color:#364fc7}.gl td a,.gl th a{display:inline-block;padding:8px 0;min-height:44px}' +
  'details.dg{background:#fff;border-radius:12px;padding:4px 14px;margin:8px 0;box-shadow:0 2px 8px #0002}details.dg summary{min-height:48px;display:flex;align-items:center;font-weight:700;cursor:pointer}';

function head(o) {
  var url = BASE + o.path, t = esc(o.title), d = esc(o.desc);
  return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
    '<title>' + t + '</title>\n<meta name="description" content="' + d + '">\n<link rel="canonical" href="' + url + '">\n' +
    '<meta property="og:site_name" content="Kangaroo Corner"><meta property="og:title" content="' + t + '"><meta property="og:description" content="' + d + '"><meta property="og:type" content="website"><meta property="og:url" content="' + url + '"><meta property="og:image" content="' + BASE + 'og-image.png?v=2"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + t + '"><meta name="twitter:description" content="' + d + '"><meta name="twitter:image" content="' + BASE + 'og-image.png?v=2">\n' +
    '<link rel="stylesheet" href="../site.css">\n<style>' + CSS + '</style>\n' +
    '<script type="application/ld+json">' + JSON.stringify(o.ld).replace(/</g, '\\u003c') + '</script>\n</head>\n<body>\n' +
    '<header class="sh"><a class="brand" href="../index.html">\uD83E\uDD98 Kangaroo Corner</a><a href="../kids.html">\uD83C\uDFAE Fun Zone</a><a href="../study.html">\uD83D\uDCDA Study</a><a href="../tools.html">\uD83E\uDDEE Tools</a><a href="../coding.html">\uD83D\uDCBB Coding</a><a href="../create.html">\uD83C\uDFA8 Create</a><a href="../index.html#maths">\uD83C\uDFC6 Maths Club</a></header>\n<main class="sm">\n';
}
var FOOT = '</main>\n<div class="sf"><a href="../index.html">All sections</a><a href="../about.html">About</a><a href="../privacy.html">Privacy</a><a href="../contact.html">Contact</a></div>\n<script src="../config.js"></script><script src="../stats.js"></script>\n<script src="../translate-widget.js"></script></body>\n</html>\n';

function crumbs(list) { /* list of [label, href|null] */
  var h = '<nav class="cr" aria-label="Breadcrumb">', i;
  for (i = 0; i < list.length; i++) {
    if (i) h += '<span aria-hidden="true">\u203a</span>';
    h += list[i][1] ? '<a href="' + list[i][1] + '">' + esc(list[i][0]) + '</a>' : '<span aria-current="page">' + esc(list[i][0]) + '</span>';
  }
  return h + '</nav>\n';
}
function bcLd(list, pathHere) {
  return { '@type': 'BreadcrumbList', itemListElement: list.map(function (c, i) {
    var href = c[1] ? new URL(c[1], BASE + pathHere).href : BASE + pathHere;
    return { '@type': 'ListItem', position: i + 1, name: c[0], item: href };
  }) };
}
function sampleTable(items, caption) {
  var h = '<div class="tw"><table class="st"><caption class="muted" style="text-align:left;padding:6px 0">' + esc(caption) + '</caption><thead><tr><th scope="col">#</th><th scope="col">Problem</th><th scope="col">Answer</th></tr></thead><tbody>';
  items.forEach(function (it, i) { h += '<tr><td class="n">' + (i + 1) + '</td><td>' + frac(it.q).replace('___', '&nbsp;_____') + '</td><td class="a">' + frac(it.a) + '</td></tr>'; });
  return h + '</tbody></table></div>\n';
}
function hashFor(tp, g, n) { return '../worksheets.html#t=' + tp.id + (g ? '&g=' + g : '') + (n ? '&n=' + n : ''); }

/* ---------- print notes (short, tied to grade band and topic) ---------- */
var PRINT_TOPIC = {
  add: 'Column sums need room to write carries, so leave the margin free when you print.',
  sub: 'Subtraction answers are never negative, so you can hand the sheet out without checking it first.',
  mul: 'Long multiplication needs scrap space, so have plain paper ready beside the sheet.',
  div: 'Every division answer is a whole number, which keeps the answer key short and quick to mark.',
  mixed: 'The sign changes from line to line, so a coloured pencil for circling signs is useful.',
  place: 'Answers are single digits or whole numbers with commas, which are quick to check against the key.',
  round: 'Halfway numbers round up on every sheet, so tell your learners that rule before they start.',
  frac: 'Fractions print with the top number above the line, so they stay clear in black and white.',
  dec: 'Ask learners to keep the decimal points in a straight line down the page.',
  pct: 'A calculator is not needed; all the numbers are chosen to give exact answers.',
  eq: 'Learners can write the check (the answer put back in the equation) next to each line.',
  word: 'Word problems run one per row and take more space, so 10 or 20 problems is usually plenty.',
  time: 'No clock faces are printed. Put a real clock on the table as well.',
  pattern: 'Each pattern is a single line of numbers with one blank, so the page stays light and uncluttered.'
};
function printNote(tp, g) {
  var band = g <= 2 ? 'Choose 10 problems for a grade ' + g + ' sheet so each line is easy to write on.' :
    g <= 4 ? 'Twenty problems is a good default for grade ' + g + ' and prints neatly on one page.' :
      'Grade ' + g + ' pupils can manage 20 or 30 problems, so pick the length that suits your lesson.';
  return 'The worksheet page prints Name, Date and Score lines, and the answer key goes on its own second page, which you can leave out with one tick box. ' + band + ' ' + PRINT_TOPIC[tp.id];
}


/* ---------- extra sections (learning goals, worked examples, mistakes, tips, next steps) ---------- */
function cleanQ(q) {
  var m;
  if ((m = /^(\d+\/\d+) ___ (\d+\/\d+)$/.exec(q))) return 'Which sign goes between ' + m[1] + ' and ' + m[2] + '? Choose <, > or =.';
  return q.replace(/ ?___( %)?$/, '').replace(/ = $/, '');
}
function lowerFirst(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
function goalSection(tp, g, c) {
  var x = EXTRA[tp.id], prev = g > 1 ? tp.cells[g - 2][1] : null, next = g < 6 ? tp.cells[g][1] : null;
  var h = '<h2>What children learn at grade ' + g + '</h2>\n<p>By the end of grade ' + g + ', a child working on ' + esc(lc(tp.name)) + ' should be able to ' + esc(x.goals[g - 1]) + '.</p>\n';
  h += '<p>' + (prev ? 'This builds on grade ' + (g - 1) + ', where the sheet covers: ' + esc(lowerFirst(prev)) + '. ' : 'This is the starting point for ' + esc(lc(tp.name)) + ' in this set, so there is nothing to catch up on first. ') +
    (next ? 'The next step, grade ' + (g + 1) + ', covers: ' + esc(lowerFirst(next)) + '.' : 'It is the last grade in this set, so children who finish it comfortably have covered the whole range from grade 1 to grade 6.') + '</p>\n';
  return h;
}
function workedSection(tp, g) {
  var r = WORKED.pick(WS, tp, g, 'worked-' + tp.id + '-' + g, 3);
  r.errors.forEach(function (e) { workErrors.push(tp.id + ' g' + g + ': ' + e); });
  if (r.examples.length < 2) workErrors.push('too few worked examples for ' + tp.id + ' g' + g);
  var h = '<h2>Worked examples</h2>\n<p>These ' + r.examples.length + ' questions are the kind a grade ' + g + ' ' + esc(lc(tp.name)) + ' sheet gives. The working is shown one step at a time, so you can talk it through with your child and then try a fresh sheet.</p>\n';
  r.examples.forEach(function (ex, i) {
    h += '<div class="wx"><h3>Example ' + (i + 1) + ': ' + frac(cleanQ(ex.q)) + '</h3><ol>' + ex.steps.map(function (st) { return '<li>' + frac(st) + '</li>'; }).join('') + '</ol><p class="ans">Answer: ' + frac(ex.a) + '</p></div>\n';
  });
  return { html: h, examples: r.examples };
}
function mistakeSection(tp, g) {
  var x = EXTRA[tp.id], app = x.mist.filter(function (m) { return g >= m[0] && g <= m[1]; });
  var n = Math.min(3, app.length), start = app.length > 3 ? (g * 2) % app.length : 0, out = [], i;
  for (i = 0; i < n; i++) out.push(app[(start + i) % app.length][2]);
  var h = '<h2>Common mistakes to watch for</h2>\n<p>When you mark a grade ' + g + ' sheet, these are the slips most worth looking for.</p>\n<ul class="plain">';
  out.forEach(function (t) { h += '<li>' + esc(t) + '</li>'; });
  return h + '</ul>\n';
}
function tipSection(tp, g, c) {
  var x = EXTRA[tp.id], band = g <= 3 ? 0 : 1;
  var tips = [c[2], x.tipsA[band], x.tipsB[band]];
  var h = '<h2>Three practice tips for parents and teachers</h2>\n<ol class="plain">';
  tips.forEach(function (t) { h += '<li>' + esc(t) + '</li>'; });
  return h + '</ol>\n';
}
function nextSection(tp, g) {
  var x = EXTRA[tp.id];
  var h = '<h2>What to do next</h2>\n<p>' + (g < 6 ? 'When your child can do most of a sheet without help, move up to <a href="' + gradeFile(tp, g + 1) + '">grade ' + (g + 1) + ' ' + esc(lc(tp.name)) + '</a>. ' : 'Grade 6 is the top of this set, so once it feels comfortable, use mixed practice to keep the skills fresh. ') +
    (g > 1 ? 'If it feels too hard, step back to <a href="' + gradeFile(tp, g - 1) + '">grade ' + (g - 1) + '</a> and come back in a week or two.' : 'If a sheet feels too hard, use counters or drawings for a few days and try it again.') + '</p>\n<ul class="nx">';
  x.next.forEach(function (n) {
    var o = TBYID[n[0]];
    h += '<li><a href="' + gradeFile(o, g) + '">Grade ' + g + ' ' + esc(lc(o.name)) + '</a>: ' + esc(n[1]) + '</li>';
  });
  return h + '</ul>\n';
}

/* ---------- build ---------- */
var pages = [];
function addPage(p, html) { pages.push({ path: p, html: html }); }
function gradePath(tp, g) { return 'sheets/' + tp.slug + '-grade-' + g + '.html'; }
function gradeFile(tp, g) { return tp.slug + '-grade-' + g + '.html'; }
function gradeWord(g) { return 'Grade ' + g; }

TOPICS.forEach(function (tp, ti) {
  /* ---- 6 grade pages ---- */
  for (var g = 1; g <= 6; g++) {
    (function (g) {
      var c = tp.cells[g - 1], p = gradePath(tp, g), items = sample(tp, g, 5, 'sheet-' + tp.id + '-' + g);
      var title = 'Grade ' + g + ' ' + tp.name + ' Worksheets, Printable | Kangaroo Corner';
      var core = 'Free printable grade ' + g + ' ' + lc(tp.name) + ' worksheet with answer key. Covers: ' + lc(c[1].charAt(0)) + c[1].slice(1) + '.';
      var desc = [' Make a fresh sheet in one click.', ' New sheet in one click.', ''].map(function (t) { return core + t; }).filter(function (x) { return x.length < 160; })[0];
      var cl = [['Home', '../index.html'], ['Worksheets', 'index.html'], [tp.name, tp.slug + '.html'], [gradeWord(g), null]];
      var ld = { '@context': 'https://schema.org', '@graph': [
        bcLd(cl, p),
        { '@type': 'LearningResource', name: 'Grade ' + g + ' ' + tp.name + ' printable worksheet', description: c[0], url: BASE + p, learningResourceType: 'Worksheet', educationalLevel: 'Grade ' + g, teaches: tp.name, isAccessibleForFree: true, inLanguage: 'en', isPartOf: { '@type': 'CollectionPage', name: tp.name + ' worksheets', url: BASE + 'sheets/' + tp.slug + '.html' } }
      ] };
      var h = head({ path: p, title: title, desc: desc, ld: ld });
      h += crumbs(cl);
      h += '<h1>Grade ' + g + ' ' + esc(tp.name) + ' Worksheets</h1>\n<p class="lead">' + esc(c[0]) + '</p>\n';
      h += '<section class="cta" aria-labelledby="mk"><h2 id="mk" style="margin-top:0">Make this worksheet</h2><p style="margin-top:0">One click opens the generator already set to grade ' + g + ' ' + esc(lc(tp.name)) + '. You get new questions and an answer key every time.</p>' +
        '<div class="row"><a class="btn ok" href="' + hashFor(tp, g, 20) + '">Make this worksheet</a></div>' +
        '<p class="muted" style="margin-bottom:0">Or choose the length: <a class="pill" href="' + hashFor(tp, g, 10) + '">10 problems</a> <a class="pill" href="' + hashFor(tp, g, 30) + '">30 problems</a></p></section>\n';
      h += '<h2>What a grade ' + g + ' sheet contains</h2>\n<p>' + esc(c[1]) + '. The questions are made on your device each time you press the button, so every sheet is different, and the same sheet can be made again with its code.</p>\n';
      h += '<h2>Five sample problems with answers</h2>\n' + sampleTable(items, 'A sample of what grade ' + g + ' ' + lc(tp.name) + ' questions look like. Your own sheet will have different ones.');
      h += goalSection(tp, g, c);
      h += workedSection(tp, g).html;
      h += mistakeSection(tp, g);
      h += tipSection(tp, g, c);
      h += nextSection(tp, g);
      h += '<h2>Print-friendly</h2>\n<div class="pn"><p style="margin:0">' + esc(printNote(tp, g)) + '</p></div>\n';
      h += '<h2>More worksheets</h2>\n<p>Other grades in ' + esc(lc(tp.name)) + ':</p>\n<ul class="pills">';
      for (var k = 1; k <= 6; k++) h += '<li>' + (k === g ? '<span class="pill on" aria-current="page">Grade ' + k + '</span>' : '<a class="pill" href="' + gradeFile(tp, k) + '">Grade ' + k + '</a>') + '</li>';
      h += '</ul>\n<p>Other grade ' + g + ' topics:</p>\n<ul class="pills">';
      TOPICS.forEach(function (o) { if (o !== tp) h += '<li><a class="pill" href="' + gradeFile(o, g) + '">' + esc(o.name) + '</a></li>'; });
      h += '</ul>\n<h2>Related pages</h2>\n<ul class="plain">';
      h += '<li><a href="' + tp.slug + '.html">All ' + esc(lc(tp.name)) + ' worksheets, grades 1 to 6</a></li>';
      if (g > 1) h += '<li><a href="' + gradeFile(tp, g - 1) + '">Easier: grade ' + (g - 1) + ' ' + esc(lc(tp.name)) + '</a></li>';
      if (g < 6) h += '<li><a href="' + gradeFile(tp, g + 1) + '">Harder: grade ' + (g + 1) + ' ' + esc(lc(tp.name)) + '</a></li>';
      h += '<li><a href="index.html">All printable worksheets by topic and grade</a></li><li><a href="../worksheets.html">The full worksheet generator, with multiplication and 100 charts</a></li><li><a href="../study.html">Free study games and quizzes</a></li><li><a href="../index.html">Kangaroo Corner home</a></li></ul>\n';
      h += FOOT;
      addPage(p, h);
    })(g);
  }

  /* ---- topic page ---- */
  (function () {
    var p = 'sheets/' + tp.slug + '.html';
    var title = tp.name + ' Worksheets, Grades 1-6 | Kangaroo Corner';
    var desc = 'Free printable ' + lc(tp.name) + ' worksheets for grades 1 to 6 with answer keys. See what each grade covers, try sample problems and make a new sheet.';
    var cl = [['Home', '../index.html'], ['Worksheets', 'index.html'], [tp.name, null]];
    var ld = { '@context': 'https://schema.org', '@graph': [
      bcLd(cl, p),
      { '@type': 'CollectionPage', name: 'Printable ' + tp.name + ' worksheets, grades 1 to 6', description: tp.blurb, url: BASE + p, inLanguage: 'en', isAccessibleForFree: true,
        hasPart: [1, 2, 3, 4, 5, 6].map(function (g) { return { '@type': 'LearningResource', name: 'Grade ' + g + ' ' + tp.name + ' worksheet', url: BASE + gradePath(tp, g), educationalLevel: 'Grade ' + g }; }) }
    ] };
    var h = head({ path: p, title: title, desc: desc, ld: ld });
    h += crumbs(cl);
    h += '<h1>Printable ' + esc(tp.name) + ' Worksheets, Grades 1 to 6</h1>\n<p class="lead">' + esc(tp.blurb) + '</p>\n';
    h += '<section class="cta" aria-labelledby="mk"><h2 id="mk" style="margin-top:0">Make this worksheet</h2><p style="margin-top:0">Pick a grade to open the generator set to ' + esc(lc(tp.name)) + '.</p><ul class="pills">';
    for (var g = 1; g <= 6; g++) h += '<li><a class="btn ok" href="' + hashFor(tp, g, 20) + '">Grade ' + g + '</a></li>';
    h += '</ul></section>\n<h2>How ' + esc(lc(tp.name)) + ' grows from grade 1 to grade 6</h2>\n<p>' + esc(tp.progress) + '</p>\n';
    h += '<div class="tw"><table class="st gl"><thead><tr><th scope="col">Grade</th><th scope="col">What the sheet covers</th></tr></thead><tbody>';
    for (g = 1; g <= 6; g++) h += '<tr><th scope="row"><a href="' + gradeFile(tp, g) + '">Grade ' + g + '</a></th><td>' + esc(tp.cells[g - 1][1]) + '</td></tr>';
    h += '</tbody></table></div>\n<h2>What children should be able to do, grade by grade</h2>\n<ul class="plain">';
    for (g = 1; g <= 6; g++) h += '<li><strong>Grade ' + g + ':</strong> ' + esc(EXTRA[tp.id].goals[g - 1].charAt(0).toUpperCase() + EXTRA[tp.id].goals[g - 1].slice(1)) + '.</li>';
    h += '</ul>\n<h2>Mistakes to watch for with ' + esc(lc(tp.name)) + '</h2>\n<ul class="plain">';
    EXTRA[tp.id].mist.slice(0, 4).forEach(function (m) { h += '<li>' + esc(m[2]) + '</li>'; });
    h += '</ul>\n<h2>Pairs well with</h2>\n<ul class="plain">';
    EXTRA[tp.id].next.forEach(function (n) { h += '<li><a href="' + TBYID[n[0]].slug + '.html">' + esc(TBYID[n[0]].name) + '</a>: ' + esc(n[1]) + '</li>'; });
    h += '</ul>\n<h2>One problem from each grade</h2>\n<div class="tw"><table class="st"><caption class="muted" style="text-align:left;padding:6px 0">A single sample per grade. Answers are in the right-hand column.</caption><thead><tr><th scope="col">Grade</th><th scope="col">Problem</th><th scope="col">Answer</th></tr></thead><tbody>';
    for (g = 1; g <= 6; g++) { var one = sample(tp, g, 1, 'range-' + tp.id + '-' + g)[0]; h += '<tr><td class="n">' + g + '</td><td>' + frac(one.q).replace('___', '&nbsp;_____') + '</td><td class="a">' + frac(one.a) + '</td></tr>'; }
    h += '</tbody></table></div>\n<h2>For teachers and parents</h2>\n<div class="tipbox"><p style="margin:0">' + esc(tp.teacher) + '</p></div>\n';
    h += '<h2>More worksheets</h2>\n<ul class="pills">';
    TOPICS.forEach(function (o) { if (o !== tp) h += '<li><a class="pill" href="' + o.slug + '.html">' + esc(o.name) + '</a></li>'; });
    h += '</ul>\n<h2>Related pages</h2>\n<ul class="plain"><li><a href="index.html">All printable worksheets by topic and grade</a></li><li><a href="../worksheets.html#t=' + tp.id + '">Worksheet generator (all topics, plus charts)</a></li><li><a href="../study.html">Free study games and quizzes</a></li><li><a href="../index.html">Kangaroo Corner home</a></li></ul>\n';
    h += FOOT;
    addPage(p, h);
  })();
});

/* ---- hub ---- */
(function () {
  var p = 'sheets/index.html', title = 'Printable Maths Worksheets by Topic and Grade | Kangaroo Corner';
  var desc = 'Free printable maths worksheets for grades 1 to 6: 14 topics from addition to number patterns, 84 grade pages, each with answer key and sample problems.';
  var cl = [['Home', '../index.html'], ['Worksheets', null]];
  var ld = { '@context': 'https://schema.org', '@graph': [
    bcLd(cl, p),
    { '@type': 'CollectionPage', name: 'Printable maths worksheets by topic and grade', description: desc, url: BASE + p, inLanguage: 'en', isAccessibleForFree: true,
      mainEntity: { '@type': 'ItemList', numberOfItems: TOPICS.length, itemListElement: TOPICS.map(function (t, i) { return { '@type': 'ListItem', position: i + 1, name: t.name + ' worksheets', url: BASE + 'sheets/' + t.slug + '.html' }; }) } }
  ] };
  var h = head({ path: p, title: title, desc: desc, ld: ld });
  h += crumbs(cl);
  h += '<h1>Printable Maths Worksheets by Topic and Grade</h1>\n<p class="lead">Choose a topic, then a grade from 1 to 6. Each page explains what children practise at that level, shows five sample problems with answers, and opens the worksheet generator already set up.</p>\n';
  h += '<p>The worksheets are made in your browser from a built-in generator, so there is nothing to download or sign up for. Every sheet has a matching answer key. If you want a topic that is not listed here, such as a multiplication table chart or a blank 100 chart, use the <a href="../worksheets.html">full worksheet generator</a>.</p>\n';
  h += '<h2>Pick a topic</h2>\n';
  TOPICS.forEach(function (tp) {
    h += '<section aria-labelledby="t-' + tp.id + '"><h3 id="t-' + tp.id + '" style="margin:1em 0 .2em"><a href="' + tp.slug + '.html">' + esc(tp.name) + '</a></h3><p style="margin:.2em 0">' + esc(tp.blurb.split('. ')[0] + '.') + '</p><ul class="pills">';
    for (var g = 1; g <= 6; g++) h += '<li><a class="pill" href="' + gradeFile(tp, g) + '" aria-label="Grade ' + g + ' ' + esc(tp.name) + ' worksheet">Grade ' + g + '</a></li>';
    h += '</ul></section>\n';
  });
  h += '<h2>Browse by grade</h2>\n';
  for (var g = 1; g <= 6; g++) {
    h += '<details class="dg"><summary>Grade ' + g + ' worksheets (14 topics)</summary><ul class="pills">';
    TOPICS.forEach(function (tp) { h += '<li><a class="pill" href="' + gradeFile(tp, g) + '">' + esc(tp.name) + '</a></li>'; });
    h += '</ul></details>\n';
  }
  h += '<h2>Printing</h2>\n<div class="pn"><p style="margin:0">Each worksheet prints with Name, Date and Score lines, and the answer key can go on a separate page or be left out. Use the Print button on the generator page and, if your browser offers it, turn off headers and footers.</p></div>\n';
  h += '<h2>Related pages</h2>\n<ul class="plain"><li><a href="../worksheets.html">Worksheet generator with charts and same-sheet codes</a></li><li><a href="../study.html">Free study games and quizzes</a></li><li><a href="../index.html">Kangaroo Corner home</a></li></ul>\n';
  h += FOOT;
  addPage(p, h);
})();

/* ---------- write ---------- */
fs.mkdirSync(OUT, { recursive: true });
fs.readdirSync(OUT).forEach(function (f) { if (/\.html$/.test(f)) fs.unlinkSync(path.join(OUT, f)); });
pages.forEach(function (pg) { fs.writeFileSync(path.join(ROOT, pg.path), pg.html); });
fs.writeFileSync(MANIFEST, pages.map(function (p) { return p.path; }).join('\n') + '\n');
console.log('pages written: ' + pages.length);
if (workErrors.length) { console.log('WORKED EXAMPLE PROBLEMS: ' + workErrors.length); workErrors.forEach(function (e) { console.log(e); }); process.exitCode = 1; }
console.log('sample answers verified by independent parser: ' + stats.verified + ', no checker: ' + stats.unverified + ', mismatches: ' + stats.wrong.filter(function (s) { return s.indexOf('WRONG') === 0; }).length);
stats.wrong.forEach(function (s) { console.log(s); });
