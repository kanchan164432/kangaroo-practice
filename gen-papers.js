// Builds papers.js: 12 papers x 24 questions per level from tpl/level<N>.js templates.
// A template: { P: [12 params], f(p, k) -> { q, ans | str | correctStr+wrongStr, cands(ans|nothing), explain, brute() } }.
// Every answer is checked against an independent brute() computation; any mismatch stops the build.
const fs = require('fs');
const NQ = 24; const npFor = L => L === 0 ? 12 : 17; // Felix (level 0): 12 papers; others: 17 papers
function pick(correct, cands, label) {
  const out = []; for (const c of cands) { const s = String(c); if (s !== correct && !out.includes(s)) out.push(s); if (out.length === 4) break; }
  if (out.length < 4 && /^-?\d+$/.test(correct)) for (const d of [1, -1, 2, -2, 3, -3, 4, 5, 6, 10, -10]) { const s = String(+correct + d); if (+s >= 0 && s !== correct && !out.includes(s)) out.push(s); if (out.length === 4) break; }
  if (out.length < 4) throw new Error('not enough distractors for ' + label); return out;
}
const levels = JSON.parse(JSON.stringify([1, 2, 3, 4, 5]));
const out = [], names = ['Explorer', 'Challenger', 'Pathfinder', 'Strategist', 'Master'];
for (const L of (process.env.LEVELS ? process.env.LEVELS.split(',').map(Number) : [0, 1, 2, 3, 4, 5])) {
  const NP = npFor(L);
  const file = `./tpl/level${L}.js`; if (!fs.existsSync(file)) { console.log('skip level', L, '(no template file)'); continue; }
  const T = require(file);
  if (T.length !== NQ) throw new Error(`level ${L}: need ${NQ} templates, got ${T.length}`);
  T.forEach((t, qi) => {
    if (t.P.length !== NP) throw new Error(`L${L} Q${qi + 1}: need ${NP} param sets, got ${t.P.length}`);
    const seen = new Set();
    t.P.forEach((p, pi) => {
      const lab = `L${L} Q${qi + 1} paper ${pi + 1}`; const r = t.f(p, pi);
      let correct, wrong;
      if (r.correctStr !== undefined) { correct = r.correctStr; wrong = r.wrongStr; }
      else if (r.str !== undefined) { correct = String(r.str); wrong = pick(correct, r.cands(), lab); }
      else { correct = String(r.ans); wrong = pick(correct, r.cands(r.ans), lab); }
      wrong = wrong.map(String);
      const b = String(r.brute()); if (b !== correct) throw new Error(`${lab}: formula ${correct} vs check ${b}`);
      if (new Set([correct, ...wrong]).size !== 5 || wrong.length !== 4) throw new Error(`${lab}: options not 5 distinct`);
      if (seen.has(r.q)) throw new Error(`${lab}: repeats question text`); seen.add(r.q);
      out.push({ id: `P${L}-${String(pi + 1).padStart(2, '0')}-${String(qi + 1).padStart(2, '0')}`, level: L, paper: pi + 1, n: qi + 1, q: r.q, correct, wrong, explain: r.explain });
    });
  });
}
fs.writeFileSync(process.env.OUT || 'papers.js', 'window.PAPERS = ' + JSON.stringify(out) + ';\n');
console.log(`wrote ${out.length} paper questions`);
