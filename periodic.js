// Periodic table explorer and quizzes. Data: periodic_data.js. Everything runs in the browser; best scores are saved on this device only.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const EL = window.PT_RAW.map(r => { const a = r.split('|'); return { z: +a[0], s: a[1], n: a[2], m: a[3], f: a[4] }; });
  const sets = (a, z) => a.indexOf(z) >= 0;
  const CAT = { alkali: ['Alkali metals', '#ff8787'], earth: ['Alkaline earth metals', '#ffc078'], trans: ['Transition metals', '#ffe066'], post: ['Other metals', '#a9e34b'], meta: ['Metalloids', '#63e6be'],
    non: ['Nonmetals', '#74c0fc'], hal: ['Halogens', '#b197fc'], noble: ['Noble gases', '#f783ac'], lan: ['Lanthanides', '#99e9f2'], act: ['Actinides', '#d0bfff'] };
  function catOf(z) {
    if (sets([3, 11, 19, 37, 55, 87], z)) return 'alkali'; if (sets([4, 12, 20, 38, 56, 88], z)) return 'earth';
    if (sets([2, 10, 18, 36, 54, 86, 118], z)) return 'noble'; if (sets([9, 17, 35, 53, 85, 117], z)) return 'hal';
    if (sets([5, 14, 32, 33, 51, 52], z)) return 'meta'; if (sets([1, 6, 7, 8, 15, 16, 34], z)) return 'non';
    if (z >= 57 && z <= 71) return 'lan'; if (z >= 89 && z <= 103) return 'act';
    if (sets([13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116], z)) return 'post';
    return 'trans';
  }
  function pos(z) { // [column 1-18, row 1-7] on the main table; lanthanides and actinides go in two extra rows
    if (z === 1) return [1, 1]; if (z === 2) return [18, 1];
    if (z <= 4) return [z - 2, 2]; if (z <= 10) return [z + 8, 2];
    if (z <= 12) return [z - 10, 3]; if (z <= 18) return [z, 3];
    if (z <= 36) return [z - 18, 4]; if (z <= 54) return [z - 36, 5];
    if (z <= 56) return [z - 54, 6]; if (z <= 71) return [z - 57 + 3, 9];
    if (z <= 86) return [z - 68, 6]; if (z <= 88) return [z - 86, 7];
    if (z <= 103) return [z - 89 + 3, 10]; return [z - 100, 7];
  }
  const GAS = [1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86], LIQ = [35, 80];
  const state = z => GAS.indexOf(z) >= 0 ? 'Gas' : LIQ.indexOf(z) >= 0 ? 'Liquid' : (z === 85 || z === 87 || z >= 100) ? 'Unknown (too rare or too short-lived to test)' : 'Solid';
  EL.forEach(e => { e.cat = catOf(e.z); const p = pos(e.z); e.col = p[0]; e.row = p[1]; });
  const grpOf = e => (e.row >= 9 ? null : e.col), perOf = e => e.row >= 9 ? (e.row === 9 ? 6 : 7) : e.row;

  // ---- table ----
  const tbl = $('ptable'), card = $('pcard'); let filter = null, findTarget = null, onFind = null;
  const cells = {};
  EL.forEach(e => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pe'; b.style.gridColumn = e.col; b.style.gridRow = e.row; b.style.background = CAT[e.cat][1];
    b.innerHTML = '<small>' + e.z + '</small><b>' + e.s + '</b>'; b.setAttribute('aria-label', e.n + ', atomic number ' + e.z + ', symbol ' + e.s);
    b.onclick = () => { if (findTarget) { onFind && onFind(e); return; } show(e); }; tbl.appendChild(b); cells[e.z] = b; });
  const gap = document.createElement('div'); gap.className = 'pnote'; gap.style.gridColumn = '1 / 19'; gap.style.gridRow = 8; gap.textContent = ''; tbl.appendChild(gap);
  function show(e) {
    Object.values(cells).forEach(c => c.classList.remove('sel')); cells[e.z].classList.add('sel');
    card.innerHTML = '<div class="big" style="background:' + CAT[e.cat][1] + '"><small>' + e.z + '</small><b>' + e.s + '</b></div><div><h3>' + e.n + '</h3><ul>' +
      '<li>Atomic number: <b>' + e.z + '</b> (the number of protons)</li><li>Atomic mass: <b>' + e.m + '</b></li><li>Type: <b>' + CAT[e.cat][0] + '</b></li>' +
      '<li>' + (grpOf(e) ? 'Group ' + grpOf(e) + ', ' : '') + 'period ' + perOf(e) + '</li><li>At room temperature: <b>' + state(e.z) + '</b></li></ul>' + (e.f ? '<p class="fact">💡 ' + e.f + '</p>' : '') + '</div>';
  }
  const lg = $('plegend');
  Object.keys(CAT).forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.className = 'lg'; b.style.background = CAT[k][1]; b.textContent = CAT[k][0]; b.setAttribute('aria-pressed', 'false');
    b.onclick = () => { filter = filter === k ? null : k; [...lg.children].forEach(c => c.setAttribute('aria-pressed', 'false')); if (filter) b.setAttribute('aria-pressed', 'true'); EL.forEach(e => cells[e.z].classList.toggle('dim', !!filter && e.cat !== filter)); }; lg.appendChild(b); });
  show(EL[0]);

  // ---- quiz ----
  const RANGES = { 20: 'First 20 (start here)', 36: 'First 36', 118: 'All 118' }, TYPES = { sym: 'Name → symbol', name: 'Symbol → name', num: 'Number → name', find: 'Find it on the table', kind: 'What type is it?' };
  let range = 20, type = 'sym', Q = [], qi = 0, score = 0, streak = 0, best = {}, locked = false;
  try { best = JSON.parse(localStorage.getItem('pt.best') || '{}'); } catch (e) { best = {}; }
  const mkSel = (id, o, cur, cb) => { const s = $(id); Object.keys(o).forEach(k => { const x = document.createElement('option'); x.value = k; x.textContent = o[k]; s.appendChild(x); }); s.value = cur; s.onchange = () => cb(s.value); };
  mkSel('qrange', RANGES, range, v => { range = +v; }); mkSel('qtype', TYPES, type, v => { type = v; });
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pool = () => EL.filter(e => e.z <= range);
  function start() { Q = shuffle(pool()).slice(0, 10); qi = 0; score = 0; streak = 0; $('qbox').hidden = false; $('qres').textContent = ''; next(); }
  function end() {
    findTarget = null; $('qbody').innerHTML = ''; const key = type + range, old = best[key] || 0; if (score > old) { best[key] = score; try { localStorage.setItem('pt.best', JSON.stringify(best)); } catch (e) {} }
    $('qprog').textContent = 'Finished!'; $('qres').innerHTML = '<b>You got ' + score + ' out of ' + Q.length + '.</b> ' + (score > old && old ? 'A new best score! ' : '') + (score === Q.length ? '⭐ Perfect! ' : '') + 'Best for this quiz: ' + Math.max(score, old) + '/10. <button type="button" id="qagain">Play again</button>'; $('qagain').onclick = start;
  }
  function done(ok, e, msg) {
    if (locked) return; locked = true; if (ok) { score++; streak++; } else streak = 0;
    $('qfb').className = ok ? 'ok' : 'bad'; $('qfb').textContent = (ok ? '✅ Yes! ' : '❌ Not quite. ') + msg + (streak > 2 ? ' 🔥 ' + streak + ' in a row!' : ''); findTarget = null;
    setTimeout(() => { qi++; qi < Q.length ? next() : end(); }, ok ? 900 : 1900);
  }
  function opts(e, vals, ans) { // four choices including the right one
    const w = shuffle(vals.filter(v => v !== ans)).slice(0, 3); return shuffle([ans].concat(w));
  }
  function next() {
    locked = false; const e = Q[qi]; $('qprog').textContent = 'Question ' + (qi + 1) + ' of ' + Q.length + ' · Score ' + score; $('qfb').textContent = ''; $('qfb').className = '';
    const body = $('qbody'); body.innerHTML = ''; const ask = document.createElement('p'); ask.className = 'qask'; body.appendChild(ask);
    const choices = (list, ans, right) => { const row = document.createElement('div'); row.className = 'qopts'; opts(e, list, ans).forEach(v => { const b = document.createElement('button'); b.type = 'button'; b.textContent = v;
      b.onclick = () => { row.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.textContent === ans) x.classList.add('right'); }); if (v !== ans) b.classList.add('wrong'); done(v === ans, e, right); }; row.appendChild(b); }); body.appendChild(row); };
    if (type === 'sym') { ask.innerHTML = 'What is the symbol for <b>' + e.n + '</b>?'; choices(pool().map(x => x.s), e.s, e.n + ' is ' + e.s + '.'); }
    else if (type === 'name') { ask.innerHTML = 'Which element has the symbol <b>' + e.s + '</b>?'; choices(pool().map(x => x.n), e.n, e.s + ' is ' + e.n + '.'); }
    else if (type === 'num') { ask.innerHTML = 'Which element has atomic number <b>' + e.z + '</b>?'; choices(pool().map(x => x.n), e.n, 'Number ' + e.z + ' is ' + e.n + '.'); }
    else if (type === 'kind') { ask.innerHTML = 'What type of element is <b>' + e.n + '</b> (' + e.s + ')?'; const kinds = [...new Set(pool().map(x => CAT[x.cat][0]))]; const ex = kinds.length < 4 ? Object.values(CAT).map(c => c[0]) : kinds; choices(ex, CAT[e.cat][0], e.n + ' is in the ' + CAT[e.cat][0].toLowerCase() + ' group.'); }
    else { ask.innerHTML = 'Tap <b>' + e.n + '</b> (' + e.s + ') on the table above.'; findTarget = e; $('ptable').scrollIntoView({ block: 'center', behavior: 'smooth' });
      onFind = c => { if (locked) return; cells[c.z].classList.add(c.z === e.z ? 'right' : 'wrong'); if (c.z !== e.z) cells[e.z].classList.add('right'); done(c.z === e.z, e, e.n + ' is number ' + e.z + (c.z === e.z ? '.' : ' (you tapped ' + c.n + ').')); setTimeout(() => Object.values(cells).forEach(x => x.classList.remove('right', 'wrong')), 1800); }; }
  }
  $('qstart').onclick = start;
})();
