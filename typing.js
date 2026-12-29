/* Typing practice: lessons, speed test, on-screen keyboard. Pure maths first (testable in Node). */
(function () {
  'use strict';

  /* ---------- scoring (exported for tests) ---------- */
  function calcWpm(correctChars, seconds) { return seconds > 0 ? Math.round(correctChars / 5 / (seconds / 60)) : 0; }
  function calcAcc(total, errors) { return total > 0 ? Math.round(100 * (total - errors) / total) : 100; }
  function countCorrect(typed, target) { var n = 0; for (var i = 0; i < typed.length && i < target.length; i++) if (typed.charAt(i) === target.charAt(i)) n++; return n; }

  /* ---------- text sources ---------- */
  var WORDS = ('add sad dad fad ads fads dads as ad all fall ask flask lad lads salad alfalfa half hall gas gal flag glad sag shall had has his hid dash flash slash jag ' +
    'kid lid slid jilt skill fill hill silk ill kill dill sill lift gift fish dish wish if is it in off elf self shelf life file fail ' +
    'the and for are but not you all can had her was one our out day get has him his how man new now old see two way who boy did its let put say she too use ' +
    'about after again air also animal answer any around away back because been before began best better big black blue book both boy bring brown build call came car carry change child city class clean close cold color come could country cut dark deep does dog done door down draw dream drink drive during each early earth east easy eat end enough even every example eye face fall family far farm fast father feel feet few field find fire first five food foot found four friend from front fruit full game gave girl give glass good great green grow hand happy hard head hear heart help here high hold home hope horse house idea important inside island jump keep kind king know land large last late laugh learn leave left letter light like line list little live long look love made make many may mean might mile mind miss money month moon more morning most mother mountain move much music must name near need never next night north note number ocean often open order other over page paper part pass past people picture place plant play point power pretty problem pull quick quiet rain reach read ready real red rest right river road rock room round run safe same sand school sea second seem sentence set seven shape share ship short should show side simple sing sister sit six sleep slow small snow some song soon sound south space speak spell start state stay step stop story street strong study such sun sure table take talk tall tell ten test than thank their them then there these they thing think third this those thought three through time together told took top toward town tree try turn under until upon very visit voice wait walk want warm watch water week well went were west what when where which while white whole why will wind window winter with without woman wonder word work world would write year yellow young zebra zoo box quiz jazz fox wax vex mix next exit expert extra quit quite queen quest quick quilt vivid vase vine van vote value very oven').split(/\s+/);
  var SENT = [
    'The quick brown fox jumps over the lazy dog.', 'Today is a good day to learn something new.', 'My cat sleeps on the warm window sill.',
    'We ate rice and beans for lunch.', 'Can you help me find my red hat?', 'The moon is bright and the stars are out.',
    'Please close the door when you leave.', 'Our team won the game on Friday!', 'Maya reads a book before she goes to bed.',
    'Where did you put the blue pencil?', 'It is cold outside, so wear a coat.', 'Jack and Lily built a tall tower of blocks.',
    'The bus arrives at eight in the morning.', 'What a wonderful surprise!', 'Birds sing early in the spring.',
    'Our school has a big garden with many flowers.', 'Do you want tea, milk, or juice?', 'Kenji drew a map of the island.',
    'Practice a little every day and you will get faster.', 'Zara painted a green dragon, a purple lake, and a tiny boat.',
    'The train to Delhi leaves at noon.', 'Wow, that was a really long jump!', 'Sit up straight and keep your wrists relaxed.',
    'A small stream runs behind the old mill.', 'Never give up, because every expert was once a beginner.', 'Is it raining, or is the sun shining?'
  ];
  var NUMSENT = [
    ['I have ', ' red marbles.'], ['There are ', ' pages in my book.'], ['The room number is ', '.'], ['A bus ride costs ', ' coins.'],
    ['We walked ', ' steps to the park.'], ['My locker code is ', '.'], ['The farm has ', ' hens.'], ['She scored ', ' points today.']
  ];
  var PASSAGES = [
    'A good typist does not look at the keys. Rest your fingers on the home row, keep your wrists loose, and let each finger reach for its own keys. Go slowly at first, because accuracy comes before speed. Speed grows by itself when your fingers know where to go.',
    'Every morning the baker gets up before the sun. She mixes the dough, shapes the loaves, and waits for the oven to heat. By seven o\'clock the whole street smells of fresh bread, and the first customers are already lining up at the door.',
    'The river begins as a tiny spring high in the hills. It trickles over stones, joins other streams, and grows wider with every mile. By the time it reaches the sea, it is deep and slow, and it carries a little piece of the mountain with it.'
  ];

  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chunk(keys) { var n = rint(2, 5), s = ''; for (var i = 0; i < n; i++) s += keys.charAt(rint(0, keys.length - 1)); return s; }
  function drill(keys, len) {
    var ok = WORDS.filter(function (w) { for (var i = 0; i < w.length; i++) if (keys.indexOf(w.charAt(i)) < 0) return false; return true; });
    var out = [], n = 0;
    while (n < len) {
      var t = ok.length >= 3 && Math.random() < 0.6 ? pick(ok) : chunk(keys);
      out.push(t); n += t.length + 1;
    }
    return out.join(' ');
  }
  function words(n, caps) { var o = []; for (var i = 0; i < n; i++) { var w = pick(WORDS); o.push(caps && Math.random() < 0.3 ? w.charAt(0).toUpperCase() + w.slice(1) : w); } return o.join(' '); }
  function sentences(n) { var pool = SENT.slice(), o = []; while (n-- > 0 && pool.length) o.push(pool.splice(rint(0, pool.length - 1), 1)[0]); return o.join(' '); }
  function nums(n, digits) { var o = []; for (var i = 0; i < n; i++) { var d = rint(digits[0], digits[1]), s = String(rint(1, 9)); while (s.length < d) s += rint(0, 9); o.push(s); } return o.join(' '); }
  function numSent(n) { var o = []; for (var i = 0; i < n; i++) { var t = pick(NUMSENT); o.push(t[0] + nums(1, [1, 4]) + t[1]); } return o.join(' '); }
  function punct() {
    var marks = ['.', ',', '?', '!', "'", '"'], o = [];
    for (var i = 0; i < 7; i++) {
      var w = pick(WORDS), m = pick(marks);
      if (m === '"') o.push('"' + w + '"'); else if (m === "'") o.push(w + "'s"); else o.push(w + m);
    }
    return o.join(' ') + ' ' + sentences(2);
  }
  function symbols() {
    var parts = ['(' + words(2) + ')', rint(5, 95) + '% off', pick(WORDS) + '-' + pick(WORDS), '$' + rint(2, 99) + '.' + rint(10, 99), rint(2, 9) + ' + ' + rint(2, 9) + ' = ' + rint(10, 18), pick(WORDS) + ': ' + pick(WORDS) + '; ' + pick(WORDS), 'a/b', '#' + rint(1, 99), 'me@' + pick(WORDS) + '.com', '[' + pick(WORDS) + ']', '5 * 4', pick(WORDS) + '_' + pick(WORDS)];
    var o = []; for (var i = 0; i < 9; i++) o.push(parts.splice(rint(0, parts.length - 1), 1)[0]);
    return o.join('  ');
  }

  var LESSONS = [
    { id: 'l01', t: 'Home row: left hand', d: 'Keys a s d f', gen: function () { return drill('asdf', 110); } },
    { id: 'l02', t: 'Home row: right hand', d: 'Keys j k l ;', gen: function () { return drill('jkl;', 110); } },
    { id: 'l03', t: 'Home row together', d: 'Keys a s d f j k l ;', gen: function () { return drill('asdfjkl;', 130); } },
    { id: 'l04', t: 'Home row with g and h', d: 'Add g and h', gen: function () { return drill('asdfghjkl', 130); } },
    { id: 'l05', t: 'Top row: left side', d: 'Keys q w e r t', gen: function () { return drill('asdfjkl' + 'qwert', 130); } },
    { id: 'l06', t: 'Top row: right side', d: 'Keys y u i o p', gen: function () { return drill('asdfghjkl' + 'yuiop', 130); } },
    { id: 'l07', t: 'Whole top row', d: 'q to p with the home row', gen: function () { return drill('asdfghjklqwertyuiop', 140); } },
    { id: 'l08', t: 'Bottom row: left side', d: 'Keys z x c v b', gen: function () { return drill('asdfghjklqwertyuiop' + 'zxcvb', 140); } },
    { id: 'l09', t: 'Bottom row: right side', d: 'Keys n m , .', gen: function () { return drill('asdfghjklqwertyuiopnm', 140); } },
    { id: 'l10', t: 'All the letters', d: 'Short words from every row', gen: function () { return words(24); } },
    { id: 'l11', t: 'Capital letters', d: 'Hold Shift with the other hand', gen: function () { return words(22, true); } },
    { id: 'l12', t: 'The number row', d: 'Numbers 0 to 9', gen: function () { return nums(24, [1, 4]); } },
    { id: 'l13', t: 'Numbers in sentences', d: 'Letters and numbers together', gen: function () { return numSent(4); } },
    { id: 'l14', t: 'Full stops, commas and more', d: '. , ? ! \' "', gen: punct },
    { id: 'l15', t: 'Sentences', d: 'Capitals and punctuation', gen: function () { return sentences(3); } },
    { id: 'l16', t: 'Symbols', d: '( ) % $ - : ; / # @ [ ] + = * _', gen: symbols },
    { id: 'l17', t: 'Common words, faster', d: 'Build your rhythm', gen: function () { return words(45); } },
    { id: 'l18', t: 'Paragraph challenge', d: 'A longer passage', gen: function () { return pick(PASSAGES); } }
  ];

  /* ---------- keyboard model ---------- */
  var SHIFTED = { '~': '`', '!': '1', '@': '2', '#': '3', '$': '4', '%': '5', '^': '6', '&': '7', '*': '8', '(': '9', ')': '0', '_': '-', '+': '=', '{': '[', '}': ']', '|': '\\', ':': ';', '"': "'", '<': ',', '>': '.', '?': '/' };
  var LEFT = '`12345qwertasdfgzxcvb';
  function keyFor(ch) {
    if (ch === ' ') return { key: ' ', shift: null };
    var base = ch, shift = false;
    if (SHIFTED[ch]) { base = SHIFTED[ch]; shift = true; }
    else if (ch >= 'A' && ch <= 'Z') { base = ch.toLowerCase(); shift = true; }
    return { key: base, shift: shift ? (LEFT.indexOf(base) >= 0 ? 'R' : 'L') : null };
  }
  var ROWS = [
    ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Back'],
    ['Tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
    ['Caps', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'Enter'],
    ['ShiftL', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'ShiftR'],
    [' ']
  ];
  var FINGERS = ['`1qaz', '2wsx', '3edc', '45rtfgvb', ' ', '67yhujnm', '8ik,', '9ol.', "0p;/-=[]'\\"];

  var api = { calcWpm: calcWpm, calcAcc: calcAcc, countCorrect: countCorrect, LESSONS: LESSONS, WORDS: WORDS, words: words, keyFor: keyFor, SHIFTED: SHIFTED, ROWS: ROWS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  /* ---------- page ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var S = { mode: 'lesson', lesson: 0, limit: 0, target: '', typed: '', started: false, t0: 0, total: 0, errs: 0, done: false, timer: 0 };
  var inp = $('hid'), box = $('tbox'), txt = $('text'), kb = $('kb'), kmap = {};

  function load(key) { try { return JSON.parse(localStorage.getItem('kc.typing.' + key)); } catch (e) { return null; } }
  function save(key, v) { try { localStorage.setItem('kc.typing.' + key, JSON.stringify(v)); } catch (e) { } }

  function buildKeyboard() {
    var h = '';
    ROWS.forEach(function (row) {
      h += '<div class="kr">';
      row.forEach(function (k) {
        var label = k === ' ' ? 'space' : k === 'ShiftL' || k === 'ShiftR' ? 'Shift' : k, f = 'x', i;
        for (i = 0; i < FINGERS.length; i++) if (FINGERS[i].indexOf(k) >= 0 && k.length === 1) f = i;
        h += '<span class="k kw-' + (k.length > 1 ? k : k === ' ' ? 'Space' : '1') + '" data-k="' + (k === ' ' ? 'sp' : k.replace('"', '')) + '" data-f="' + f + '">' + label + '</span>';
      });
      h += '</div>';
    });
    kb.innerHTML = h;
    var els = kb.querySelectorAll('.k');
    for (var i = 0; i < els.length; i++) kmap[els[i].getAttribute('data-k')] = els[i];
  }
  var lastHi = [];
  function highlight() {
    lastHi.forEach(function (e) { e.classList.remove('next'); });
    lastHi = [];
    if (S.done || S.typed.length >= S.target.length) return;
    var kf = keyFor(S.target.charAt(S.typed.length)), e = kmap[kf.key === ' ' ? 'sp' : kf.key];
    if (e) { e.classList.add('next'); lastHi.push(e); }
    if (kf.shift) { var s = kmap['Shift' + kf.shift]; if (s) { s.classList.add('next'); lastHi.push(s); } }
  }
  function esc(c) { return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c; }
  function draw() {
    var h = '', i, t = S.typed, g = S.target;
    for (i = 0; i < g.length; i++) {
      var cls = i < t.length ? (t.charAt(i) === g.charAt(i) ? 'ok' : 'bad') : (i === t.length ? 'cur' : '');
      h += '<span' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(g.charAt(i)) + '</span>';
    }
    txt.innerHTML = h;
    var c = txt.children[Math.min(t.length, g.length - 1)];
    if (c) box.scrollTop = Math.max(0, c.offsetTop - box.clientHeight / 3);
    highlight();
  }
  function elapsed() { return S.started ? (Date.now() - S.t0) / 1000 : 0; }
  function liveStats() {
    var e = elapsed(), c = countCorrect(S.typed, S.target);
    if (S.mode === 'speed') $('stTime').textContent = Math.max(0, Math.ceil(S.limit - e)) + ' s';
    else $('stTime').textContent = Math.floor(e) + ' s';
    $('stWpm').textContent = e >= 1 ? calcWpm(c, e) : 0;
    $('stAcc').textContent = calcAcc(S.total, S.errs) + '%';
  }
  function stopTimer() { if (S.timer) { clearInterval(S.timer); S.timer = 0; } }

  function start(mode, arg) {
    stopTimer();
    S.mode = mode; S.typed = ''; S.started = false; S.total = 0; S.errs = 0; S.done = false;
    if (mode === 'speed') {
      S.limit = arg; S.target = words(260); $('title').textContent = arg + ' second speed test';
      $('desc').textContent = 'Type as many words as you can. The timer starts when you press your first key.';
    } else {
      S.lesson = arg; var L = LESSONS[arg]; S.target = L.gen().trim(); S.limit = 0;
      $('title').textContent = 'Lesson ' + (arg + 1) + ': ' + L.t; $('desc').textContent = L.d + '. Type the text above; correct letters turn green, mistakes turn red.';
    }
    inp.value = ''; $('res').hidden = true; $('stTime').textContent = mode === 'speed' ? arg + ' s' : '0 s'; $('stWpm').textContent = '0'; $('stAcc').textContent = '100%';
    box.scrollTop = 0; box.classList.remove('done'); inp.disabled = false;
    markActive(); draw();
    try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); }
  }
  function markActive() {
    var b = document.querySelectorAll('[data-act]'), i;
    for (i = 0; i < b.length; i++) {
      var on = b[i].getAttribute('data-act') === (S.mode === 'speed' ? 's' + S.limit : 'l' + S.lesson);
      b[i].classList.toggle('on', on); b[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }
  function finish() {
    if (S.done) return;
    S.done = true; stopTimer(); inp.blur(); box.classList.add('done');
    var e = S.mode === 'speed' ? S.limit : Math.max(1, elapsed()), c = countCorrect(S.typed, S.target), w = calcWpm(c, e), a = calcAcc(S.total, S.errs);
    var key = S.mode === 'speed' ? 'speed.' + S.limit : 'lesson.' + LESSONS[S.lesson].id, best = load(key), isBest = !best || w > best.w || (w === best.w && a > best.a);
    if (isBest) save(key, { w: w, a: a, d: new Date().toISOString().slice(0, 10) });
    var msg = w < 10 ? 'Good start. Slow and accurate wins.' : w < 25 ? 'Nice work. Keep practising a little each day.' : w < 40 ? 'Great typing, well above average for beginners!' : 'Excellent speed!';
    $('resBody').innerHTML = '<p class="big"><b>' + w + '</b> words per minute &middot; <b>' + a + '%</b> accuracy</p><p class="muted">' + c + ' correct characters in ' + Math.round(e) + ' seconds. ' + (isBest ? '<span class="ok-t">New best score!</span> ' : '') + msg + '</p>';
    $('next').hidden = S.mode === 'speed' || S.lesson >= LESSONS.length - 1;
    $('res').hidden = false; liveStats(); showBests();
    $('stWpm').textContent = w; $('stAcc').textContent = a + '%';
    $('res').scrollIntoView({ block: 'nearest' });
  }
  function onInput() {
    if (S.done) { inp.value = S.typed; return; }
    var v = inp.value;
    if (v.length > S.target.length) { v = v.slice(0, S.target.length); inp.value = v; }
    if (!S.started && v.length) {
      S.started = true; S.t0 = Date.now(); S.timer = setInterval(function () { liveStats(); if (S.mode === 'speed' && elapsed() >= S.limit) finish(); }, 200);
    }
    for (var i = S.typed.length; i < v.length; i++) { S.total++; if (v.charAt(i) !== S.target.charAt(i)) S.errs++; }
    S.typed = v; draw(); liveStats();
    if (v.length >= S.target.length) finish();
  }

  function showBests() {
    var b = document.querySelectorAll('[data-act]'), i;
    for (i = 0; i < b.length; i++) {
      var a = b[i].getAttribute('data-act'), key = a.charAt(0) === 's' ? 'speed.' + a.slice(1) : 'lesson.' + LESSONS[+a.slice(1)].id, v = load(key), sp = b[i].querySelector('.bst');
      if (sp) sp.textContent = v ? v.w + ' wpm, ' + v.a + '%' : '';
    }
  }
  function init() {
    var h = '';
    LESSONS.forEach(function (L, i) {
      h += '<button type="button" class="les" data-act="l' + i + '" aria-pressed="false"><span class="ln">' + (i + 1) + '</span><span class="lt"><b>' + L.t + '</b><br><small>' + L.d + '</small></span><span class="bst"></span></button>';
    });
    $('lessons').innerHTML = h;
    [30, 60].forEach(function (s) { var b = document.querySelector('[data-act="s' + s + '"]'); });
    buildKeyboard(); showBests();
    document.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!b) return;
      var a = b.getAttribute('data-act');
      start(a.charAt(0) === 's' ? 'speed' : 'lesson', +a.slice(1));
      $('practice').scrollIntoView({ block: 'start' });
    });
    inp.addEventListener('input', onInput);
    inp.addEventListener('paste', function (e) { e.preventDefault(); });
    inp.addEventListener('drop', function (e) { e.preventDefault(); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); start(S.mode, S.mode === 'speed' ? S.limit : S.lesson); }
      else if (e.key === 'Tab' && !e.shiftKey && !S.started) { /* let focus move */ }
    });
    inp.addEventListener('focus', function () { box.classList.add('focus'); });
    inp.addEventListener('blur', function () { box.classList.remove('focus'); });
    $('restart').addEventListener('click', function () { start(S.mode, S.mode === 'speed' ? S.limit : S.lesson); });
    $('again').addEventListener('click', function () { start(S.mode, S.mode === 'speed' ? S.limit : S.lesson); });
    $('next').addEventListener('click', function () { start('lesson', S.lesson + 1); });
    start('lesson', 0);
    inp.blur();
  }
  init();
})();
