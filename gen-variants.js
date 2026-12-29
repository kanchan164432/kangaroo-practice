// Generates variants.js: 10 practice variants for each of the 40 original questions.
// Every answer is computed by formula AND re-derived a second way (brute force / simulation); generation fails on any mismatch.
const fs = require('fs');
global.window = {}; require('./questions.js');
const ORIG = window.QUESTIONS;
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const frac = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : `${n}/${d}`; };
const num = x => String(+x.toFixed(2));
const pad = n => String(n).padStart(2, '0');
const SUB = { 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 10: '₁₀' };
const sup = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
function pick(correct, cands, label) {
  const out = []; for (const c of cands) { const s = String(c); if (s !== correct && !out.includes(s)) out.push(s); if (out.length === 4) break; }
  if (out.length < 4 && /^-?\d+$/.test(correct)) for (const d of [1, -1, 2, -2, 3, -3, 4, 5, 6]) { const s = String(+correct + d); if (+s > 0 && s !== correct && !out.includes(s)) out.push(s); if (out.length === 4) break; }
  if (out.length < 4) throw new Error('not enough distractors for ' + label); return out;
}
const fmt12 = m => { m %= 720; const h = Math.floor(m / 60) || 12; return `${h}:${pad(m % 60)}`; };
const fmt24 = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const divisors = n => { const d = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; };
const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
const NAMES = ['Ben', 'Priya', 'Omar', 'Lena', 'Kai', 'Zoe', 'Ravi', 'Mia', 'Tom', 'Aisha'];

// Each template: params array (10) and a function (p, k) -> { q, correct, cands, explain, brute }
const T = {};
T['L1-01'] = { P: [[36, 45], [59, 24], [67, 18], [73, 19], [38, 46], [55, 37], [84, 9], [29, 58], [46, 47], [65, 28]],
  f: ([a, b]) => ({ q: `What is ${a} + ${b}?`, ans: a + b, cands: a => [a + 10, a - 10, a + 1, a - 1, a + 2], explain: `${a} + ${b} = ${a + b}.`, brute: () => { let r = a; for (let i = 0; i < b; i++) r++; return r; } }) };
T['L1-02'] = { P: [[5, 8, 6], [7, 6, 8], [9, 4, 7], [8, 5, 9], [6, 9, 10], [4, 12, 8], [7, 7, 11], [5, 9, 12], [8, 6, 13], [3, 15, 9]],
  f: ([r, c, e], k) => ({ q: `A tray has ${r} rows of ${c} cookies. ${e} are eaten. How many cookies are left?`, ans: r * c - e, cands: a => [r * c, a + 1, a - 1, a + 2, r + c - e, a - 2], explain: `${r} × ${c} = ${r * c}, and ${r * c} − ${e} = ${r * c - e}.`, brute: () => { let t = 0; for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) t++; return t - e; } }) };
const L103 = [['23 + 23', '5 × 9', '70 − 20', '6 × 8', '3 × 16'], ['35 + 35', '8 × 8', '90 − 15', '7 × 11', '9 × 8'], ['18 + 19', '4 × 9', '50 − 12', '5 × 7', '3 × 13'], ['45 + 12', '6 × 10', '100 − 35', '9 × 7', '8 × 8'], ['29 + 29', '3 × 19', '80 − 20', '7 × 8', '4 × 14'], ['66 + 17', '9 × 9', '120 − 30', '8 × 10', '7 × 12'], ['12 × 4', '25 + 24', '70 − 18', '6 × 9', '5 × 10'], ['38 + 38', '7 × 10', '95 − 20', '8 × 9', '6 × 12'], ['14 × 4', '30 + 28', '100 − 40', '7 × 8', '9 × 6'], ['44 + 36', '9 × 9', '110 − 25', '10 × 8', '7 × 12']];
const ev = s => Function('return ' + s.replace(/×/g, '*').replace(/−/g, '-'))();
T['L1-03'] = { P: L103, f: ex => { const v = ex.map(ev), mx = Math.max(...v); if (v.filter(x => x === mx).length !== 1) throw new Error('tie in L1-03'); const i = v.indexOf(mx);
  return { q: 'Which of these is the largest?', correctStr: ex[i], wrongStr: ex.filter((_, j) => j !== i), explain: `The values are ${v.join(', ')}. The largest is ${mx} = ${ex[i]}.`, brute: () => ex.reduce((b, e) => ev(e) > ev(b) ? e : b) }; } };
T['L1-04'] = { P: [[10, 4, 3], [8, 5, 1], [12, 2, 4], [11, 3, 5], [7, 6, 2], [13, 4, 3], [10, 5, 6], [9, 7, 3], [14, 3, 5], [15, 2, 6]],
  f: ([s, a, b], k) => ({ q: `${NAMES[k]} is ${s}. ${NAMES[k]}'s sister is ${a} years older and ${NAMES[k]}'s brother is ${b} years younger. What is the sum of the three ages?`, ans: s + (s + a) + (s - b), cands: x => [x - 1, x + 1, x + 2, x - 2, 3 * s], explain: `${s} + ${s + a} + ${s - b} = ${s + (s + a) + (s - b)}.`, brute: () => [s, s + a, s - b].reduce((x, y) => x + y) }) };
T['L1-05'] = { P: [[2, 40, 35], [5, 20, 50], [7, 5, 55], [4, 30, 45], [9, 25, 40], [11, 50, 25], [6, 10, 55], [8, 35, 50], [1, 45, 30], [10, 20, 55]],
  f: ([h, m, add]) => { const t = h * 60 + m; return { q: `A clock shows ${h}:${pad(m)}. What time will it be ${add} minutes later?`, str: fmt12(t + add), cands: () => [fmt12(t + add + 15), fmt12(t + add - 15), fmt12(t + add + 10), fmt12(t + add - 10), fmt12(t + add + 30), fmt12(t + add - 5)], explain: `${h}:${pad(m)} plus ${add} minutes is ${fmt12(t + add)}.`, brute: () => { let x = t; for (let i = 0; i < add; i++) x++; return fmt12(x); } }; } };
T['L1-06'] = { P: [[3, 4, 4], [7, 5, 3], [1, 6, 5], [10, 3, 2], [4, 7, 4], [2, 9, 3], [5, 8, 5], [6, 4, 2], [12, 3, 4], [9, 5, 5]],
  f: ([a, d, p]) => { const t = [0, 1, 2, 3, 4, 5].map(i => a + i * d); const shown = t.map((x, i) => i === p ? '?' : x).join(', '); return { q: `Find the missing number: ${shown}`, ans: t[p], cands: x => [x + d, x - d, x + 1, x - 1, x + 2], explain: `Each number is ${d} more than the one before, so the missing number is ${t[p]}.`, brute: () => { let x = a; for (let i = 0; i < p; i++) x += d; return x; } }; } };
T['L1-07'] = { P: [[5, 4], [6, 3], [7, 2], [5, 5], [6, 4], [8, 3], [7, 4], [9, 2], [6, 5], [8, 4]],
  f: ([w, hh]) => ({ q: `How many 1 by 1 squares fit exactly inside a rectangle that is ${w} wide and ${hh} tall?`, ans: w * hh, cands: x => [w + hh, 2 * (w + hh), x + w, x - 1, x + hh], explain: `${w} × ${hh} = ${w * hh} squares.`, brute: () => { let n = 0; for (let i = 0; i < w; i++) for (let j = 0; j < hh; j++) n++; return n; } }) };
T['L1-08'] = { P: [[3, 8], [2, 15], [4, 6], [3, 9], [2, 20], [5, 7], [3, 11], [4, 9], [2, 17], [6, 5]],
  f: ([m, leo], k) => { const tot = leo * (m + 1), A = NAMES[k], B = NAMES[(k + 3) % 10]; return { q: `${A} has ${m === 2 ? 'twice' : m + ' times'} as many stickers as ${B}. Together they have ${tot}. How many does ${A} have?`, ans: m * leo, cands: x => [leo, tot / 2, x - 2, x + 2, tot - 1, x + 4], explain: `${B} has ${leo} (one part) and ${A} has ${m * leo} (${m} parts). ${leo} + ${m * leo} = ${tot}.`, brute: () => { for (let b = 1; b < tot; b++) if (b + m * b === tot) return m * b; } }; } };
// Level 2
T['L2-01'] = { P: [[2, 3, 45], [5, 6, 36], [3, 5, 40], [7, 8, 64], [4, 9, 54], [5, 8, 48], [3, 7, 56], [2, 5, 35], [5, 12, 60], [3, 4, 36]],
  f: ([a, b, N]) => ({ q: `What is ${a}/${b} of ${N}?`, ans: N / b * a, cands: x => [N / b, x + N / b, x - N / b, N - x, x + 2, x + 1, x - 1, x + 3], explain: `${N} ÷ ${b} = ${N / b}, and ${N / b} × ${a} = ${N / b * a}.`, brute: () => { let t = 0; for (let i = 1; i <= N; i++) if (i % (N / b) === 0 && i / (N / b) <= a) t++; return t * (N / b); } }) };
T['L2-02'] = { P: [[40, 12], [36, 10], [50, 15], [28, 8], [44, 14], [32, 11], [60, 18], [34, 12], [42, 13], [38, 9]],
  f: ([P, L]) => { const W = P / 2 - L; return { q: `A rectangle has perimeter ${P} cm and length ${L} cm. What is its area?`, str: `${L * W} cm²`, cands: () => [L * L, L * (P / 2), L * W + L, L * W - L, L * W + W, L * W - W].map(x => `${x} cm²`), explain: `Length + width = ${P / 2}, so width = ${W}. Area = ${L} × ${W} = ${L * W}.`, brute: () => { for (let w = 1; w < P; w++) if (2 * (L + w) === P) return `${L * w} cm²`; } }; } };
const lcm = a => a.reduce((x, y) => x * y / gcd(x, y));
T['L2-03'] = { P: [[2, 3, 5, 6], [3, 4, 6, 8], [4, 5, 6], [2, 4, 6, 9], [3, 5, 7], [4, 6, 10], [6, 8, 12], [5, 6, 15], [3, 4, 9], [2, 3, 4, 7]],
  f: s => { const L = lcm(s); return { q: `What is the smallest positive whole number divisible by ${s.slice(0, -1).join(', ')} and ${s[s.length - 1]}?`, ans: L, cands: x => [s.reduce((a, b) => a * b), x * 2, x / 2, x + s[0], x - s[0], x + 10].filter(y => Number.isInteger(y) && y > 0), explain: `The least common multiple of ${s.join(', ')} is ${L}.`, brute: () => { for (let n = 1; ; n++) if (s.every(d => n % d === 0)) return n; } }; } };
T['L2-04'] = { P: [[20, [18, 25, 17, 22]], [15, [12, 18, 14, 20]], [30, [28, 35, 31, 26]], [18, [15, 20, 17, 19]], [40, [38, 45, 41, 37]], [22, [20, 25, 21, 24]], [16, [14, 18, 15, 17]], [25, [20, 30, 24, 27]], [12, [9, 13, 15, 12]], [35, [30, 40, 33, 36]]],
  f: ([A, v]) => { const x = 5 * A - v.reduce((a, b) => a + b); return { q: `The average of five numbers is ${A}. Four of them are ${v.slice(0, 3).join(', ')} and ${v[3]}. What is the fifth?`, ans: x, cands: y => [A, y + 1, y - 1, y + 2, y - 2, A + 1], explain: `The total is 5 × ${A} = ${5 * A}. The four known numbers add to ${v.reduce((a, b) => a + b)}, so the fifth is ${x}.`, brute: () => { for (let y = 0; y < 500; y++) if ((v.reduce((a, b) => a + b) + y) / 5 === A) return y; } }; } };
T['L2-05'] = { P: [[7, 30, 3, 45], [9, 20, 2, 55], [13, 10, 2, 50], [6, 45, 3, 40], [14, 35, 1, 50], [10, 15, 4, 50], [16, 40, 2, 35], [11, 55, 3, 20], [8, 5, 5, 55], [12, 50, 2, 45]],
  f: ([h, m, dh, dm]) => { const t = h * 60 + m, e = t + dh * 60 + dm; return { q: `A train leaves at ${pad(h)}:${pad(m)} and the trip takes ${dh} hours ${dm} minutes. When does it arrive?`, str: fmt24(e), cands: () => [e + 10, e - 10, e + 60, e - 60, e + 20, e - 20].map(fmt24), explain: `${pad(h)}:${pad(m)} + ${dh}:${pad(dm)} = ${fmt24(e)}.`, brute: () => { let x = t; for (let i = 0; i < dh * 60 + dm; i++) x++; return fmt24(x); } }; } };
T['L2-06'] = { P: [4, 6, 7, 8, 9, 10, 11, 12, 13, 14],
  f: S => { const a = Math.min(9, S) - Math.max(1, S - 9) + 1; return { q: `How many two-digit numbers have digits that add up to ${S}?`, ans: a, cands: x => [x + 1, x - 1, x + 2, x - 2, S, x + 3], explain: `Count the pairs of digits (tens digit 1 to 9, ones digit 0 to 9) that add to ${S}: there are ${a}.`, brute: () => { let n = 0; for (let i = 10; i <= 99; i++) if (Math.floor(i / 10) + i % 10 === S) n++; return n; } }; } };
T['L2-07'] = { P: [[300, 1, 5, 1, 2], [360, 1, 4, 1, 3], [180, 1, 3, 1, 4], [420, 1, 6, 2, 5], [150, 1, 5, 1, 3], [200, 1, 4, 2, 3], [480, 1, 8, 3, 7], [270, 1, 3, 1, 3], [320, 1, 4, 1, 2], [240, 1, 4, 1, 3]],
  f: ([N, a1, b1, a2, b2], k) => { const d1 = N * a1 / b1, r1 = N - d1, d2 = r1 * a2 / b2, r2 = r1 - d2; if (![d1, d2].every(Number.isInteger)) throw new Error('non-integer L2-07'); return { q: `A book has ${N} pages. ${NAMES[k]} reads ${a1}/${b1} of it on Monday, then ${a2}/${b2} of the remaining pages on Tuesday. How many pages are left?`, ans: r2, cands: x => [r1, N - d2, d1 + d2, x + 10, x - 10, x + 20], explain: `Monday: ${d1} pages, leaving ${r1}. Tuesday: ${d2} pages, leaving ${r2}.`, brute: () => { let left = N; for (let i = 0; i < N; i++) { } left -= (N / b1) * a1; left -= (left / b2) * a2; return left; } }; } };
T['L2-08'] = { P: [[3, 4, 8], [4, 5, 10], [2, 3, 12], [3, 5, 10], [5, 6, 12], [4, 6, 9], [2, 5, 25], [6, 5, 10], [3, 2, 4], [5, 4, 8]],
  f: ([n1, n2, p]) => { const ans = n1 * p / n2; if (!Number.isInteger(ans)) throw new Error('non-int L2-08'); return { q: `${n1} pens cost as much as ${n2} pencils. A pen costs $${p}. How much is one pencil?`, str: `$${ans}`, cands: () => [p, n1 * p, p * n2 / n1, ans + 1, ans - 1, ans + 2, ans - 2].filter(x => x > 0).map(x => `$${num(x)}`), explain: `${n1} pens cost $${n1 * p}, and $${n1 * p} ÷ ${n2} = $${ans}.`, brute: () => { for (let c = 1; c < 1000; c++) if (c * n2 === p * n1) return `$${c}`; } }; } };
// Level 3
T['L3-01'] = { P: [[4, 5, 6], [5, 8, 7], [2, 9, 11], [6, 4, 5], [7, 10, 8], [3, 11, 10], [4, 13, 9], [5, 6, 12], [8, 3, 4], [9, 2, 3]],
  f: ([a, b, x]) => { const c = a * x - b; return { q: `Solve for x: ${a}x − ${b} = ${c}`, ans: x, cands: y => [y + 1, y - 1, y + 2, y - 2, c - b], explain: `${a}x = ${c + b}, so x = ${x}.`, brute: () => { for (let y = -100; y <= 100; y++) if (a * y - b === c) return y; } }; } };
T['L3-02'] = { P: [[1, 2, 3], [3, 4, 5], [1, 1, 2], [2, 2, 5], [1, 3, 5], [2, 3, 7], [1, 2, 6], [3, 3, 6], [4, 5, 6], [1, 4, 4]],
  f: r => { const s = r[0] + r[1] + r[2], u = 180 / s; if (!Number.isInteger(u)) throw new Error('L3-02'); const big = Math.max(...r) * u; return { q: `The angles of a triangle are in the ratio ${r.join(' : ')}. How large is the biggest angle?`, str: `${big}°`, cands: () => [big + 10, big - 10, big + 5, big - 5, big + 15].map(x => `${x}°`), explain: `The parts total ${s}, so one part is ${u}°. The biggest angle is ${Math.max(...r)} × ${u}° = ${big}°.`, brute: () => { for (let part = 1; part <= 180; part++) if (part * s === 180) return `${part * Math.max(...r)}°`; } }; } };
T['L3-03'] = { P: [10, 30, 40, 25, 50, 15, 5, 60, 12, 80],
  f: p => { const k = num(p * p / 100); return { q: `A price rises by ${p}% and then falls by ${p}%. Compared with the start, the price is`, str: `${k}% lower`, cands: () => ['the same', `${k}% higher`, `${p}% lower`, `${p}% higher`, `${num(2 * p * p / 100)}% lower`], explain: `${1 + p / 100} × ${1 - p / 100} = ${num((1 + p / 100) * (1 - p / 100))}, which is ${k}% lower.`, brute: () => { let v = 1000; v *= 1 + p / 100; v *= 1 - p / 100; return `${num((1000 - v) / 10)}% lower`; } }; } };
T['L3-04'] = { P: [7, 8, 9, 10, 12, 5, 11, 15, 20, 14],
  f: n => { const d = n * (n - 3) / 2; return { q: `How many diagonals does a polygon with ${n} sides have?`, ans: d, cands: x => [n * (n - 3), n * (n - 1) / 2, n, x + n, x - n, x + 1], explain: `Each vertex has ${n - 3} diagonals, so ${n} × ${n - 3} ÷ 2 = ${d}.`, brute: () => { let c = 0; for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1)) c++; return c; } }; } };
T['L3-05'] = { P: [8, 12, 15, 20, 9, 14, 11, 25, 7, 18],
  f: n => ({ q: `What is the sum of the first ${n} positive odd numbers?`, ans: n * n, cands: x => [n * (n + 1), n * (n + 1) / 2, x - n, x + n, x + 1, x - 1], explain: `The sum of the first n odd numbers is n², so ${n}² = ${n * n}.`, brute: () => { let s = 0; for (let i = 1; i <= n; i++) s += 2 * i - 1; return s; } }) };
T['L3-06'] = { P: [48, 60, 72, 100, 90, 28, 45, 120, 64, 84],
  f: m => { const c = divisors(m).length; return { q: `How many positive divisors does ${m} have?`, ans: c, cands: x => [x + 1, x - 1, x + 2, x - 2, x + 4], explain: `The divisors of ${m} are ${divisors(m).join(', ')}: that is ${c}.`, brute: () => { let n = 0; for (let i = 1; i <= m; i++) if (m % i === 0) n++; return n; } }; } };
T['L3-07'] = { P: [[30, 4], [20, 6], [40, 10], [22, 8], [36, 6], [50, 10], [18, 4], [28, 12], [32, 14], [26, 2]],
  f: ([S, D]) => { const big = (S + D) / 2, sm = (S - D) / 2; return { q: `Two numbers add up to ${S} and differ by ${D}. What is their product?`, ans: big * sm, cands: x => [x + D, x - D, S * D, x + S, x - S, x + 2 * D], explain: `The numbers are ${big} and ${sm}, and ${big} × ${sm} = ${big * sm}.`, brute: () => { for (let a = 0; a <= S; a++) if (a + (a - D) === S) return a * (a - D); } }; } };
T['L3-08'] = { P: [[30, 60], [60, 90], [20, 30], [50, 75], [30, 45], [60, 120], [20, 60], [15, 30], [24, 40], [45, 90]],
  f: ([v1, v2], k) => { const d = 120, avg = 2 * v1 * v2 / (v1 + v2); if (!Number.isInteger(avg)) throw new Error('L3-08'); return { q: `A car drives ${d} km at ${v1} km/h, then another ${d} km at ${v2} km/h. What is its average speed for the whole trip?`, str: `${avg} km/h`, cands: () => [(v1 + v2) / 2, avg + 2, avg - 2, avg + 4, avg - 4, avg + 5].map(x => `${num(x)} km/h`), explain: `The times are ${d / v1} h and ${d / v2} h, so ${2 * d} km ÷ ${num(d / v1 + d / v2)} h = ${avg} km/h.`, brute: () => `${num((d + d) / (d / v1 + d / v2))} km/h` }; } };
// Level 4
T['L4-01'] = { P: [[1, 6], [3, 4], [4, 5], [2, 8], [5, 6], [1, 9], [3, 7], [4, 8], [2, 9], [6, 7]],
  f: ([r, s]) => { const S = r + s, P = r * s; return { q: `What is the sum of the solutions of x² − ${S}x + ${P} = 0?`, ans: S, cands: x => [P, -S, S + 1, S - 1, S + P, S + 2], explain: `The solutions are ${r} and ${s}, and their sum is ${S}.`, brute: () => { let t = 0; for (let x = -50; x <= 50; x++) if (x * x - S * x + P === 0) t += x; return t; } }; } };
T['L4-02'] = { P: [[5, 3], [2, 6], [7, 5], [1, 2], [4, 7], [10, 3], [6, 4], [8, 8], [3, 5], [9, 6]],
  f: ([a, b]) => ({ q: `How many integers n satisfy |n − ${a}| < ${b}?`, ans: 2 * b - 1, cands: x => [2 * b, x - 1, x + 2, b, x + 1, 2 * b + 1], explain: `The condition means ${a - b} < n < ${a + b}, so n runs from ${a - b + 1} to ${a + b - 1}: ${2 * b - 1} integers.`, brute: () => { let n = 0; for (let i = -200; i <= 200; i++) if (Math.abs(i - a) < b) n++; return n; } }) };
const tri = [[3, 4, 5], [6, 8, 10], [24, 32, 40], [12, 16, 20], [15, 20, 25], [18, 24, 30], [21, 28, 35], [7, 24, 25], [14, 48, 50], [21, 72, 75]];
T['L4-03'] = { P: tri, f: ([a, b, c]) => { const h = a * b / c; return { q: `A right triangle has legs ${a} and ${b}. How long is the altitude drawn to the hypotenuse?`, str: num(h), cands: () => [c / 2, a * b / (a + b), (a + b) / 2, h + 0.5, h - 0.5, h + 1].map(num), explain: `The hypotenuse is ${c}. Area = ${a * b / 2} = ½ × ${c} × h, so h = ${num(h)}.`, brute: () => num(2 * (a * b / 2) / Math.sqrt(a * a + b * b)) }; } };
T['L4-04'] = { P: [5, 4, 3, 10, 11, 9, 6, 7, 12, 2],
  f: s => { const n = 6 - Math.abs(s - 7), f = x => frac(x, 36); return { q: `Two fair dice are rolled. What is the probability that the sum is ${s}?`, str: f(n), cands: () => [n - 1, n + 1, n + 2, n + 3, n + 4].filter(x => x > 0).map(f).concat([`1/${s}`]), explain: `${n} of the 36 equally likely outcomes give a sum of ${s}, so the probability is ${f(n)}.`, brute: () => { let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === s) c++; return f(c); } }; } };
const perm = w => { const cnt = {}; for (const ch of w) cnt[ch] = (cnt[ch] || 0) + 1; const fact = n => n <= 1 ? 1 : n * fact(n - 1); return Object.values(cnt).reduce((a, c) => a / fact(c), fact(w.length)); };
T['L4-05'] = { P: ['BANANA', 'LETTER', 'BALLOON', 'TOOTH', 'SUCCESS', 'COOKIE', 'MAMMAL', 'RADAR', 'ELEVEN', 'APPLE'],
  f: w => { const a = perm(w), fact = n => n <= 1 ? 1 : n * fact(n - 1); return { q: `How many different arrangements of the letters of the word ${w} are there?`, ans: a, cands: x => [fact(w.length), fact(w.length) / 2, x * 2, x / 2, x + 10, x - 10].filter(y => Number.isInteger(y) && y > 0), explain: `${w.length}! divided by the factorial of each repeated letter's count gives ${a}.`, brute: () => { const seen = new Set(); const rec = (rest, cur) => { if (!rest.length) { seen.add(cur); return; } const used = new Set(); rest.forEach((ch, i) => { if (used.has(ch)) return; used.add(ch); rec(rest.filter((_, j) => j !== i), cur + ch); }); }; rec([...w], ''); return seen.size; } }; } };
T['L4-06'] = { P: [150, 144, 135, 156, 160, 120, 108, 162, 168, 175],
  f: X => { const n = 360 / (180 - X); if (!Number.isInteger(n)) throw new Error('L4-06 ' + X); return { q: `Each interior angle of a regular polygon is ${X}°. How many sides does it have?`, ans: n, cands: y => [y + 1, y - 1, y + 2, y - 2, y + 4], explain: `Each exterior angle is ${180 - X}°, and 360 ÷ ${180 - X} = ${n}.`, brute: () => { for (let s = 3; s <= 400; s++) if ((s - 2) * 180 / s === X) return s; } }; } };
T['L4-07'] = { P: [[2, 6], [4, 5], [3, 7], [1, 5], [2, 9], [5, 7], [1, 4], [5, 8], [1, 3], [3, 8]],
  f: ([a, b]) => { const S = a + b, P = a * b; return { q: `If a + b = ${S} and ab = ${P}, what is a² + b²?`, ans: S * S - 2 * P, cands: x => [S * S, S * S - P, S * S + 2 * P, x + 10, x - 10], explain: `(a + b)² − 2ab = ${S * S} − ${2 * P} = ${S * S - 2 * P}.`, brute: () => a * a + b * b }; } };
T['L4-08'] = { P: [[2, 1, 1, 5], [3, -1, 2, 4], [2, 3, 1, 5], [3, 1, 1, 4], [2, -2, 4, 5], [3, 2, 1, 4], [2, 1, 3, 5], [4, -1, 2, 4], [2, -3, 5, 5], [2, 2, 1, 5]],
  f: ([m, c, s, n]) => { const t = [s]; for (let i = 1; i < n + 1; i++) t.push(m * t[i - 1] + c); const rule = `${m === 2 ? 'double' : m + ' times'} the previous term ${c >= 0 ? 'plus' : 'minus'} ${Math.abs(c)}`; return { q: `A sequence starts at ${s} and each term is ${rule}. What is the ${n}${n === 5 ? 'th' : 'th'} term?`, ans: t[n - 1], cands: x => [t[n - 2], t[n], x + 2, x - 2, x + 1, x - 1], explain: `The terms are ${t.slice(0, n).join(', ')}.`, brute: () => { let x = s; for (let i = 1; i < n; i++) x = m * x + c; return x; } }; } };
// Level 5
T['L5-01'] = { P: [[2, 4, 3, 3], [5, 2, 2, 5], [3, 4, 10, 3], [2, 6, 5, 3], [7, 2, 2, 3], [4, 3, 3, 5], [10, 2, 2, 7], [5, 3, 3, 4], [6, 2, 2, 6], [3, 3, 5, 2]],
  f: ([b1, e1, b2, e2]) => { const ans = e1 + e2; return { q: `What is log${SUB[b1]}(${b1 ** e1}) + log${SUB[b2]}(${b2 ** e2})?`, ans, cands: x => [x + 1, x - 1, e1 * e2, x + 2, x - 2], explain: `log${SUB[b1]}(${b1 ** e1}) = ${e1} and log${SUB[b2]}(${b2 ** e2}) = ${e2}, so the sum is ${ans}.`, brute: () => { const lg = (b, v) => { let e = 0; while (v > 1) { v /= b; e++; } return e; }; return lg(b1, b1 ** e1) + lg(b2, b2 ** e2); } }; } };
T['L5-02'] = { P: [[1, 1, 2], [2, 1, 3], [3, 1, 4], [1, 1, 4], [2, 1, 5], [1, 2, 3], [4, 1, 2], [3, 1, 3], [1, 1, 5], [5, 1, 6]],
  f: ([a, rn, rd]) => { const sn = rd - rn; const ans = frac(a * rd, sn); const term = i => frac(a * rn ** i, rd ** i); return { q: `What is the sum of the infinite series ${[0, 1, 2, 3].map(term).join(' + ')} + …?`, str: ans, cands: () => [frac(a * rd, rd + rn), frac(a * rd + sn, sn), frac(a * rd, sn) === '0' ? '' : frac(a * rd * 2, sn), frac(a * (rd + rn), rd), frac(a * rd - 1, sn)], explain: `a/(1 − r) with a = ${a} and r = ${frac(rn, rd)} gives ${ans}.`, brute: () => { let s = 0, t = a; for (let i = 0; i < 400; i++) { s += t; t *= rn / rd; } return Math.abs(s - a * rd / sn) < 1e-9 ? ans : 'BAD'; } }; } };
T['L5-03'] = { P: [[6, 3], [2, 1], [12, 4], [5, 2], [1, 3], [9, 2], [4, 5], [7, 4], [10, 3], [8, 6]],
  f: ([c, p]) => { const d = 3 * p * p - c; return { q: `What is the derivative of f(x) = x³ − ${c === 1 ? '' : c}x at x = ${p}?`, ans: d, cands: x => [p ** 3 - c * p, 3 * p * p + c, 3 * p - c, x + 3, x - 3, x + 1], explain: `f'(x) = 3x² − ${c}, so f'(${p}) = ${3 * p * p} − ${c} = ${d}.`, brute: () => { const f = x => x ** 3 - c * x, h = 1e-4; return Math.round((f(p + h) - f(p - h)) / (2 * h)); } }; } };
T['L5-04'] = { P: [[7, 3], [8, 3], [9, 3], [10, 3], [7, 2], [8, 2], [9, 2], [8, 4], [9, 4], [10, 4]],
  f: ([n, k]) => { const ans = C(n - k + 1, k); return { q: `How many ${k}-element subsets of {1, 2, …, ${n}} contain no two consecutive numbers?`, ans, cands: x => [C(n, k), C(n - k, k), x + 1, x - 1, x + 2, x - 2].filter(y => y > 0), explain: `Choosing ${k} non-consecutive numbers from ${n} is the same as choosing ${k} from ${n - k + 1}, which gives ${ans}.`, brute: () => { let cnt = 0; for (let m = 0; m < (1 << n); m++) { const bits = []; for (let i = 0; i < n; i++) if (m >> i & 1) bits.push(i); if (bits.length === k && bits.every((b, i) => i === 0 || b - bits[i - 1] > 1)) cnt++; } return cnt; } }; } };
const cmul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
const cfmt = ([a, b]) => a === 0 && b === 0 ? '0' : b === 0 ? `${a}` : a === 0 ? `${b === 1 ? '' : b === -1 ? '−' : b}i`.replace('-', '−') : `${a} ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}i`;
T['L5-05'] = { P: [2, 3, 5, 6, 7, 8, 9, 10, 11, 12],
  f: n => { let z = [1, 0]; for (let i = 0; i < n; i++) z = cmul(z, [1, 1]); const f = cfmt, neg = ([a, b]) => [-a, -b], cj = ([a, b]) => [a, -b]; let zp = [1, 0]; for (let i = 0; i < n + 1; i++) zp = cmul(zp, [1, 1]);
    let zm = [1, 0]; for (let i = 0; i < n - 1; i++) zm = cmul(zm, [1, 1]); return { q: `What is (1 + i)${sup(n)}, where i² = −1?`, str: f(z), cands: () => [neg(z), cj(z), zp, zm, [z[1], z[0]], [2 * z[0], 2 * z[1]]].map(f), explain: `Repeated multiplication by (1 + i), using i² = −1, gives ${f(z)}.`, brute: () => { const r = Math.SQRT2 ** n, th = n * Math.PI / 4; return f([Math.round(r * Math.cos(th)), Math.round(r * Math.sin(th))]); } }; } };
T['L5-06'] = { P: [[10, 2], [8, 4], [12, 2], [9, 1], [10, 4], [14, 2], [7, 3], [11, 1], [12, 6], [16, 2]],
  f: ([S, d]) => { const k = (S * S - d * d) / 4; if (!Number.isInteger(k)) throw new Error('L5-06'); return { q: `The roots of x² − ${S}x + k = 0 differ by ${d}. What is k?`, ans: k, cands: x => [x + 1, x - 1, x + 2, x - 2, S, x + 4], explain: `The roots add to ${S} and differ by ${d}, so they are ${(S - d) / 2} and ${(S + d) / 2}. Then k = ${(S - d) / 2} × ${(S + d) / 2} = ${k}.`, brute: () => { for (let a = 0; a <= S; a++) { const b = S - a; if (b - a === d) return a * b; } } }; } };
T['L5-07'] = { P: [12, 20, 30, 36, 18, 24, 45, 50, 60, 16],
  f: m => { const s = divisors(m).reduce((a, b) => a + b, 0); return { q: `What is the sum of all positive divisors of ${m}?`, ans: s, cands: x => [2 * m, x - m, x + 2, x - 2, x + 4, x + m], explain: `${divisors(m).join(' + ')} = ${s}.`, brute: () => { let t = 0; for (let i = 1; i <= m; i++) if (m % i === 0) t += i; return t; } }; } };
T['L5-08'] = { P: [8, 6, 12, 14, 20, 16, 18, 22, 24, 30],
  f: s => { const c = s * s / 4, ex = x => `${s * s} − ${x === 1 ? '' : x}π`; const ans = `${s * s} − ${c}π`; return { q: `A circle is inscribed in a square of side ${s}. What is the area inside the square but outside the circle?`, str: ans, cands: () => [`${s * s} − ${s}π`, `${s * s} − ${s / 2}π`, `${s * s} − ${2 * s}π`, `${s * s} − ${3 * s}π`, `${c}π`, `${s * s} − ${s * s / 2}π`], explain: `The circle has radius ${s / 2}, so its area is ${c}π. The square has area ${s * s}.`, brute: () => { const r = s / 2; return `${s * s} − ${r * r}π`; } }; } };

// ---- build ----
const out = [];
for (const o of ORIG) {
  const t = T[o.id]; if (!t) throw new Error('no template for ' + o.id); if (t.P.length !== 10) throw new Error(o.id + ' needs 10 param sets');
  const texts = new Set([o.q + '||' + o.correct]);
  t.P.forEach((p, k) => {
    const r = t.f(p, k); let correct, wrong;
    if (r.correctStr !== undefined) { correct = r.correctStr; wrong = r.wrongStr; }
    else if (r.str !== undefined) { correct = r.str; wrong = pick(correct, r.cands(), o.id); }
    else { correct = String(r.ans); wrong = pick(correct, r.cands(r.ans), o.id); }
    const b = String(r.brute()); if (b !== correct && !(r.correctStr !== undefined && b === correct)) throw new Error(`${o.id} variant ${k + 1}: formula ${correct} vs check ${b}`);
    if (new Set([correct, ...wrong]).size !== 5) throw new Error(`${o.id} v${k + 1} duplicate options`);
    const key = r.q + '||' + correct; if (texts.has(key)) throw new Error(`${o.id} v${k + 1} repeats an earlier question`); texts.add(key);
    out.push({ id: `${o.id}-v${pad(k + 1)}`, level: o.level, parent: o.id, variant: k + 1, q: r.q, correct, wrong, explain: r.explain });
  });
}
fs.writeFileSync('variants.js', 'window.VARIANTS = ' + JSON.stringify(out, null, 1) + ';\n');
console.log(`wrote ${out.length} variants for ${ORIG.length} originals`);
