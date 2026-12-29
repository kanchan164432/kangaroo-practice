// Builds papers.js: 12 papers x 24 questions per level from tpl/level<N>.js templates.
// A template: { P: [12 params], f(p, k) -> { q, ans | str | correctStr+wrongStr, cands(ans|nothing), explain, brute() } }.
// Every answer is checked against an independent brute() computation; any mismatch stops the build.
const fs = require('fs');
const NQ = 24; const npFor = L => L === 0 ? 12 : 17; const NS = 4; // each paper also has NS practice sets (same question types, new numbers) // Felix (level 0): 12 papers; others: 17 papers
function pick(correct, cands, label) {
  const out = []; for (const c of cands) { const s = String(c); if (s !== correct && !out.includes(s)) out.push(s); if (out.length === 4) break; }
  if (out.length < 4 && /^-?\d+$/.test(correct)) for (const d of [1, -1, 2, -2, 3, -3, 4, 5, 6, 10, -10]) { const s = String(+correct + d); if (+s >= 0 && s !== correct && !out.includes(s)) out.push(s); if (out.length === 4) break; }
  if (out.length < 4) throw new Error('not enough distractors for ' + label); return out;
}
const levels = JSON.parse(JSON.stringify([1, 2, 3, 4, 5]));
const out = [], prac = [], dupWarn = [], names = ['Explorer', 'Challenger', 'Pathfinder', 'Strategist', 'Master'];
for (const L of (process.env.LEVELS ? process.env.LEVELS.split(',').map(Number) : [0, 1, 2, 3, 4, 5])) {
  const NP = npFor(L);
  const file = `./tpl/level${L}.js`; if (!fs.existsSync(file)) { console.log('skip level', L, '(no template file)'); continue; }
  const T = require(file);
  if (T.length !== NQ) throw new Error(`level ${L}: need ${NQ} templates, got ${T.length}`);
  T.forEach((t, qi) => {
    if (t.P.length !== NP * (1 + NS)) throw new Error(`L${L} Q${qi + 1}: need ${NP * (1 + NS)} param sets (${NP} papers x ${1 + NS}), got ${t.P.length}`);
    const seen = {}; let dupOther = 0; const allText = new Set();
    t.P.forEach((p, pi) => {
      const paperNo = pi < NP ? pi + 1 : Math.floor((pi - NP) / NS) + 1, set = pi < NP ? 0 : (pi - NP) % NS + 1;
      const lab = `L${L} Q${qi + 1} paper ${paperNo} set ${set}`; const r = t.f(p, pi);
      let correct, wrong;
      if (r.correctStr !== undefined) { correct = r.correctStr; wrong = r.wrongStr; }
      else if (r.str !== undefined) { correct = String(r.str); wrong = pick(correct, r.cands(), lab); }
      else { correct = String(r.ans); wrong = pick(correct, r.cands(r.ans), lab); }
      wrong = wrong.map(String);
      const b = String(r.brute()); if (b !== correct) throw new Error(`${lab}: formula ${correct} vs check ${b}`);
      if (new Set([correct, ...wrong]).size !== 5 || wrong.length !== 4) throw new Error(`${lab}: options not 5 distinct`);
      const g = (seen[paperNo] = seen[paperNo] || new Set()); if (g.has(r.q)) throw new Error(`${lab}: same question text as another version of this paper question`); g.add(r.q);
      if (allText.has(r.q)) dupOther++; allText.add(r.q);
      (set === 0 ? out : prac).push({ id: `P${L}-${String(paperNo).padStart(2, '0')}-${String(qi + 1).padStart(2, '0')}${set ? '-s' + set : ''}`, level: L, paper: paperNo, n: qi + 1, ...(set ? { set } : {}), q: r.q, correct, wrong, explain: r.explain });
    });
    if (dupOther) dupWarn.push(`L${L} Q${qi + 1}: ${dupOther} repeated texts across papers`);
  });
}
fs.writeFileSync(process.env.OUT || 'papers.js', 'window.PAPERS = ' + JSON.stringify(out) + ';\n');
fs.writeFileSync(process.env.OUT2 || 'practice.js', 'window.PRACTICE = ' + JSON.stringify(prac) + ';\n');
if (dupWarn.length) console.log('note: ' + dupWarn.join('; '));
console.log(`wrote ${out.length} paper questions and ${prac.length} practice-set questions`);
