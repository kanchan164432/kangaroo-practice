// Level 5 (Master, grades 11-12) templates: 24 kinds x 17 param sets.
const H = require('./helpers');
const { frac, C, gcd, sup } = H;
const subs = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const sg = n => (n < 0 ? '−' : '+');
const fact = n => (n <= 1 ? 1 : n * fact(n - 1));
const near = x => [x + 1, x - 1, x + 2, x - 2, x + 3, x - 3, x * 2];
const pos = a => a.filter(v => v > 0);

const T = [
  // 1 log definition
  { P: [[2, 5], [3, 4], [5, 3], [10, 4], [2, 8], [4, 3], [3, 5], [6, 2], [7, 3], [5, 4], [2, 10], [9, 3], [2, 6], [2, 7], [3, 6], [6, 3], [8, 3]],
    f: ([b, e]) => { const ans = b ** e; return { q: `Mira finds that the logarithm of a mystery number x to base ${b} is ${e}, that is, log${subs(b)} x = ${e}. Which number is x?`, ans, cands: x => pos([b * e, e ** b, x + b, b ** (e - 1), b ** (e + 1), x - b]), explain: `Turning the logarithm into a power statement gives x = ${b}${sup(e)} = ${ans}.`, brute: () => { let v = 1; for (let i = 0; i < e; i++) v *= b; return v; } }; } },
  // 2 Vieta sum of squares
  { P: [[2, 5], [1, 7], [3, 6], [-2, 7], [4, 5], [2, 9], [-3, 8], [3, 8], [1, 9], [-1, 6], [5, 6], [2, 7], [3, 7], [4, 9], [2, 11], [-4, 9], [5, 8]],
    f: ([r1, r2]) => { const S = r1 + r2, Pd = r1 * r2, ans = S * S - 2 * Pd; return { q: `Quentin solves the quadratic equation x² ${S < 0 ? '+' : '−'} ${Math.abs(S)}x ${Pd < 0 ? '−' : '+'} ${Math.abs(Pd)} = 0 and calls its two solutions p and q. Work out the value of p² + q².`, ans, cands: x => pos([S * S, S * S - Pd, S * S + 2 * Pd, x + 2, x - 2, S * S - 4 * Pd]), explain: `p + q = ${S} and pq = ${Pd}, so p² + q² = (p + q)² − 2pq = ${S * S} − ${2 * Pd} = ${ans}.`, brute: () => { for (let a = -60; a <= 60; a++) if (a * a - S * a + Pd === 0) { const b = S - a; return a * a + b * b; } } }; } },
  // 3 arithmetic series sum
  { P: [[4, 5, 18], [6, 3, 25], [1, 6, 14], [8, 4, 30], [7, 2, 40], [9, 5, 16], [2, 9, 11], [12, 7, 10], [15, 3, 24], [5, 8, 13], [3, 11, 17], [10, 6, 20], [11, 4, 22], [3, 7, 19], [14, 5, 15], [20, 3, 26], [6, 9, 12]],
    f: ([a, d, n]) => { const ans = n * (2 * a + (n - 1) * d) / 2; return { q: `Tomasz drops ${a} coins into a jar on day 1, and every later day he drops ${d} more coins than on the day before. How many coins has he dropped in altogether by the end of day ${n}?`, ans, cands: x => pos([n * (a + n * d) / 2, n * (2 * a + n * d) / 2, n * (a + (n - 1) * d), x + n, x - n, n * (2 * a + (n - 2) * d) / 2]), explain: `The daily amounts form an arithmetic sequence, so the total is n(2a + (n−1)d)/2 = ${n}(${2 * a} + ${(n - 1) * d})/2 = ${ans}.`, brute: () => { let s = 0, t = a; for (let i = 0; i < n; i++) { s += t; t += d; } return s; } }; } },
  // 4 derivative of a x^n at p
  { P: [[2, 3, 2], [3, 2, 5], [4, 3, 3], [1, 5, 2], [2, 4, 3], [5, 2, 4], [3, 3, 5], [6, 2, 7], [2, 5, 2], [1, 4, 4], [7, 3, 3], [3, 5, 2], [2, 6, 2], [3, 4, 3], [5, 3, 2], [4, 5, 2], [1, 6, 3]],
    f: ([a, n, p]) => { const ans = a * n * p ** (n - 1); const ct = a === 1 ? '' : a; return { q: `Amara sketches the curve y = ${ct}x${sup(n)}. How steep is the curve (what is its gradient) at the point where x = ${p}?`, ans, cands: x => pos([a * p ** n, a * n * p ** n, n * p ** (n - 1), a * (n - 1) * p ** (n - 1), a * n * p ** (n - 2), x + n]), explain: `The gradient function is ${a * n}x${n - 1 === 1 ? '' : sup(n - 1)}, and putting x = ${p} gives ${ans}.`, brute: () => { const g = x => a * x ** n, h = 1e-3; return Math.round((g(p + h) - g(p - h)) / (2 * h)); } }; } },
  // 5 modulus of a product of complex numbers
  { P: [[3, 4, 5, 12], [3, 4, 8, 15], [5, 12, 8, 15], [3, 4, 7, 24], [5, 12, 7, 24], [6, 8, 5, 12], [8, 15, 7, 24], [3, 4, 20, 21], [5, 12, 20, 21], [8, 6, 8, 15], [12, 5, 7, 24], [9, 12, 3, 4], [3, 4, 9, 40], [6, 8, 7, 24], [15, 8, 5, 12], [9, 12, 8, 15], [7, 24, 12, 5]],
    f: ([a, b, c, d]) => { const m1 = Math.hypot(a, b), m2 = Math.hypot(c, d), ans = m1 * m2; return { q: `Take the complex numbers z = ${a} + ${b}i and w = ${c} + ${d}i, with i² = −1. Multiply them together; what is the modulus (size) of the product zw?`, ans, cands: x => pos([m1 + m2, a * c + b * d, a * c - b * d, x + m1, x - m2, a * d + b * c]), explain: `|zw| = |z||w| = ${m1} × ${m2} = ${ans}.`, brute: () => { const re = a * c - b * d, im = a * d + b * c; return Math.round(Math.sqrt(re * re + im * im)); } }; } },
  // 6 two dice
  { P: [[0, 3], [0, 4], [0, 5], [0, 6], [0, 9], [1, 8], [1, 9], [1, 10], [1, 11], [2, 4], [2, 5], [2, 6], [0, 8], [0, 10], [1, 7], [2, 7], [2, 9]],
    f: ([mode, s, v = 0]) => { let cnt = 0; for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) { const t = x + y; if (mode === 0 ? t === s : mode === 1 ? t >= s : t <= s) cnt++; }
      const w = mode === 0 ? 'exactly' : mode === 1 ? 'at least' : 'at most'; let c2 = 0; for (let t = 2; t <= 12; t++) { const ways = 6 - Math.abs(t - 7); if (mode === 0 ? t === s : mode === 1 ? t >= s : t <= s) c2 += ways; }
      return { q: `${['Kenji rolls two fair six-sided dice.', 'Lucia tips a green die and a yellow die, both fair, out onto the table together.', 'Two balanced cubes, numbered 1 to 6 on their faces, are shaken in a cup and dropped.', 'Imran and Sofia each roll one fair die at the same moment.', 'A board game asks players to throw a pair of fair six-sided dice.'][v]} Find the probability that the two numbers showing add up to ${w} ${s}.`, str: frac(cnt, 36), cands: () => [frac(cnt + 1, 36), frac(cnt - 1, 36), frac(cnt + 2, 36), frac(cnt + 3, 36), frac(cnt * 2, 36), frac(cnt, 12), frac(cnt, 18)], explain: `${cnt} of the 36 equally likely outcomes work, giving ${frac(cnt, 36)}.`, brute: () => frac(c2, 36) }; } },
  // 7 tan from sin
  { P: [[3, 5], [5, 13], [8, 17], [7, 25], [20, 29], [12, 13], [9, 41], [4, 5], [15, 17], [21, 29], [11, 61], [24, 25], [28, 53], [16, 65], [33, 65], [40, 41], [48, 73]],
    f: ([p, q]) => { const b = Math.round(Math.sqrt(q * q - p * p)); return { q: `In a right-angled triangle, one of the acute angles, x, has sin x = ${p}/${q}. Give the value of tan x for this angle.`, str: frac(p, b), cands: () => [frac(p, q), frac(b, q), frac(b, p), frac(q, p), frac(q, b), frac(p, q - p)], explain: `The adjacent side is √(${q}² − ${p}²) = ${b}, so tan x = ${p}/${b} = ${frac(p, b)}.`, brute: () => { const t = Math.tan(Math.asin(p / q)); for (let d = 1; d < 200; d++) { const n = Math.round(t * d); if (Math.abs(n / d - t) < 1e-9) return frac(n, d); } } }; } },
  // 8 power remainder
  { P: [[3, 50, 7], [7, 100, 5], [2, 100, 7], [13, 45, 9], [5, 77, 8], [3, 99, 11], [4, 33, 13], [7, 64, 9], [2, 75, 11], [6, 81, 7], [8, 55, 13], [10, 40, 7], [3, 70, 11], [2, 60, 13], [7, 45, 11], [5, 91, 9], [9, 100, 13]],
    f: ([a, n, m]) => { let r = 1; for (let i = 0; i < n; i++) r = r * a % m; const all = []; for (let v = 0; v < m; v++) all.push(v);
      return { q: `Hiro multiplies together ${n} copies of the number ${a}, getting ${a}${sup(n)}. What remainder is left when this product is shared out by ${m}, that is, divided by ${m}?`, ans: r, cands: x => [a % m, n % m, (x + 1) % m, (x + 2) % m, (x + 3) % m, (x + m - 1) % m, (x + m - 2) % m], explain: `Powers of ${a} repeat modulo ${m} in a cycle, and following the cycle to exponent ${n} leaves remainder ${r}.`, brute: () => { const seen = [], seq = []; let v = 1 % m; for (let i = 0; i <= n; i++) { seq.push(v); const k = seen.indexOf(v); if (k >= 0) { const per = i - k; return seq[k + ((n - k) % per)]; } seen.push(v); v = v * a % m; } return seq[n]; } }; } },
  // 9 exponential equation
  { P: [[2, 5], [3, 3], [2, 6], [4, 2], [5, 2], [3, 4], [2, 4], [4, 3], [3, 2], [5, 3], [2, 7], [3, 5], [2, 8], [3, 6], [5, 4], [4, 4], [6, 3]],
    f: ([b, x]) => { const N = b ** x * (1 + b); return { q: `A number x makes the sum of ${b}ˣ and ${b}ˣ⁺¹ equal to ${N}. What is x?`, ans: x, cands: a => [a + 1, a - 1, a + 2, a - 2, a + 3, N / (1 + b) > 0 ? Math.round(Math.log(N) / Math.log(b)) : 0].filter(v => v > 0), explain: `${b}^x + ${b}^(x+1) = ${b}^x(1 + ${b}) = ${b}^x · ${1 + b}, so ${b}^x = ${N / (1 + b)} and x = ${x}.`, brute: () => { for (let t = 0; t < 40; t++) if (b ** t + b ** (t + 1) === N) return t; } }; } },
  // 10 definite integral
  { P: [[3, 1, 4], [6, 2, 3], [3, 5, 2], [2, 4, 3], [9, 1, 2], [6, 3, 2], [4, 6, 3], [12, 1, 2], [2, 1, 6], [3, 4, 5], [5, 2, 3], [15, 3, 2], [6, 5, 4], [9, 2, 3], [3, 2, 6], [12, 3, 3], [6, 1, 5]],
    f: ([a, b, t]) => { const ans = a * t ** 3 / 3 + b * t; return { q: `What is the area, in square units, of the region under the curve y = ${a === 1 ? '' : a}x² + ${b} and above the x-axis, between x = 0 and x = ${t}?`, ans, cands: x => pos([a * t ** 3 + b * t, a * t ** 2 + b * t, a * t ** 3 / 3 + b, x + t, x - t, a * t ** 2 / 2 + b * t]), explain: `An antiderivative is ${a / 3 === 1 ? '' : a / 3}x³ + ${b}x; at x = ${t} this is ${ans}, and at 0 it is 0.`, brute: () => { const n = 600, h = t / n, g = x => a * x * x + b; let s = g(0) + g(t); for (let i = 1; i < n; i++) s += g(i * h) * (i % 2 ? 4 : 2); return Math.round(s * h / 3); } }; } },
  // 11 arrangements of letters
  { P: ['LETTER', 'BANANA', 'BALLOON', 'SUCCESS', 'ANAGRAM', 'COOKIE', 'TOMATO', 'PEPPER', 'MAMMAL', 'ALASKA', 'MISSION', 'CANNON', 'PARROT', 'BUBBLE', 'COFFEE', 'ADDRESS', 'MUMMIES'],
    f: w => { const L = w.split(''), n = L.length, cnt = {}; L.forEach(c => cnt[c] = (cnt[c] || 0) + 1); let ans = fact(n); Object.values(cnt).forEach(v => ans /= fact(v)); const mx = Math.max(...Object.values(cnt));
      return { q: `Zoe has one letter tile for each letter of the word ${w}. She places all the tiles in a row. How many different letter strings can she make?`, ans, cands: x => pos([fact(n), fact(n) / mx, fact(n) / 2, x * 2, x + n, x - n, fact(n - 1)]), explain: `${n}! divided by the factorials of the repeated letter counts gives ${ans}.`, brute: () => { const s = L.slice().sort(), used = Array(n).fill(false); let c = 0; const go = d => { if (d === n) { c++; return; } for (let i = 0; i < n; i++) { if (used[i] || (i > 0 && s[i] === s[i - 1] && !used[i - 1])) continue; used[i] = true; go(d + 1); used[i] = false; } }; go(0); return c; } }; } },
  // 12 geometric series sum
  { P: [[3, 2, 8], [2, 3, 6], [5, 2, 7], [1, 3, 8], [4, 2, 9], [2, 4, 5], [3, 3, 5], [7, 2, 6], [1, 5, 5], [6, 2, 10], [2, 5, 4], [5, 3, 6], [2, 2, 9], [3, 3, 6], [4, 3, 5], [1, 4, 6], [5, 2, 8]],
    f: ([a, r, n]) => { const ans = a * (r ** n - 1) / (r - 1); const t = [a, a * r, a * r * r]; return { q: `A pattern of numbers begins ${t.join(', ')}, … and each term is a fixed multiple of the one before it. Find the total of its first ${n} terms.`, ans, cands: x => pos([a * r ** n, a * (r ** (n - 1) - 1) / (r - 1), a * (r ** (n + 1) - 1) / (r - 1), x + a, x - a, a * r ** (n - 1)]), explain: `The sum is a(rⁿ − 1)/(r − 1) = ${a}(${r ** n} − 1)/${r - 1} = ${ans}.`, brute: () => { let s = 0, v = a; for (let i = 0; i < n; i++) { s += v; v *= r; } return s; } }; } },
  // 13 composition of linear function
  { P: [[2, 3, 4], [3, 4, 2], [2, 5, 6], [4, 3, 1], [3, 2, 5], [5, 6, 3], [2, 7, 8], [3, 8, 4], [4, 5, 2], [5, 4, 7], [2, 9, 3], [3, 6, 6], [2, 11, 5], [3, 10, 3], [4, 7, 6], [5, 8, 2], [6, 5, 4]],
    f: ([m, c, t]) => { const A = m * m, B = (m + 1) * c, ans = m * t + c; return { q: `A machine multiplies each input by a positive number m and then adds a number c. Sending the output back through the machine a second time turns every input x into ${A}x + ${B}. What does the machine give out when the input is ${t}?`, ans, cands: x => pos([A * t + B, -m * t + c, m * t - c, x + c, x - c, m * t + B]), explain: `f(f(x)) = m²x + (m + 1)c, so m = ${m} and c = ${c}. Then f(${t}) = ${ans}.`, brute: () => { for (let a = 1; a <= 30; a++) for (let b = -100; b <= 100; b++) { const g = x => a * (a * x + b) + b; if (g(0) === B && g(1) === A + B) return a * t + b; } } }; } },
  // 14 remainder theorem
  { P: [[2, -3, 5, 2], [-1, 4, -6, 3], [3, -2, 7, -1], [-4, 1, 2, 2], [1, -5, 3, 4], [2, 3, -8, -2], [-3, -2, 9, 3], [4, -6, 1, -3], [5, -1, -7, 2], [-2, -4, 10, 5], [3, 5, -2, -4], [1, -7, 6, 3], [2, -5, 4, 3], [-3, 6, -2, 2], [1, 2, -9, 4], [4, -3, 5, -2], [-2, 5, 7, 3]],
    f: ([a, b, c, r]) => { const pv = x => x ** 3 + a * x * x + b * x + c, ans = pv(r); return { q: `Find the remainder left over when the cubic x³ ${sg(a)} ${Math.abs(a) === 1 ? '' : Math.abs(a)}x² ${sg(b)} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x ${sg(c)} ${Math.abs(c)} is divided by the linear factor x ${r < 0 ? '+' : '−'} ${Math.abs(r)}.`, ans, cands: x => [pv(-r), c, pv(r) + r, x + 2, x - 2, x + r * r, -x], explain: `By the remainder theorem the remainder is the value at x = ${r}, which is ${ans}.`, brute: () => { let q = 1, rem; const co = [1, a, b, c]; rem = co[0]; for (let i = 1; i < 4; i++) rem = rem * r + co[i]; return rem; } }; } },
  // 15 distance point to line
  { P: [[3, 4, 5, 2, 1, 3], [5, 12, 13, 1, 2, 2], [8, 15, 17, 0, 3, 2], [6, 8, 10, 2, 2, 3], [4, 3, 5, 3, 1, 4], [12, 5, 13, 1, 1, 2], [7, 24, 25, 1, 2, 2], [3, 4, 5, 5, 2, 2], [5, 12, 13, 3, 1, 3], [8, 15, 17, 2, 1, 3], [4, 3, 5, 1, 4, 5], [6, 8, 10, 4, 1, 2], [3, 4, 5, 4, 3, 2], [5, 12, 13, 2, 3, 4], [8, 15, 17, 1, 1, 2], [6, 8, 10, 3, 1, 3], [7, 24, 25, 2, 2, 4]],
    f: ([a, b, h, x0, y0, d]) => { const c = h * d - (a * x0 + b * y0); if (c === 0) throw new Error('c=0'); return { q: `A straight path is drawn along the line ${a}x + ${b}y ${sg(c)} ${Math.abs(c)} = 0 on a coordinate grid. How far is the point (${x0}, ${y0}) from the nearest point on the path?`, ans: d, cands: x => pos([h * d, h * d / (a + b), x + 1, x - 1, x * 2, x + 2, Math.round(h * d / a)]), explain: `The distance is |${a}·${x0} + ${b}·${y0} ${sg(c)} ${Math.abs(c)}| / √(${a}² + ${b}²) = ${h * d}/${h} = ${d}.`, brute: () => { const t = (a * x0 + b * y0 + c) / (a * a + b * b); return Math.round(Math.hypot(a * t, b * t)); } }; } },
  // 16 binomial coefficient
  { P: [[5, 2, 3], [6, 4, 2], [7, 3, 2], [8, 6, 3], [6, 2, 2], [7, 5, 3], [5, 3, 4], [8, 3, 2], [9, 7, 2], [6, 3, 3], [7, 2, 3], [8, 4, 2], [6, 5, 3], [7, 4, 3], [8, 2, 3], [9, 5, 2], [7, 6, 2]],
    f: ([n, k, a]) => { const ans = C(n, k) * a ** (n - k); return { q: `Expand (x + ${a})${sup(n)} fully. Which number multiplies the x${sup(k)} term?`, ans, cands: x => pos([C(n, k), a ** (n - k), C(n, k) * a ** k, C(n, k - 1) * a ** (n - k + 1), x + C(n, k), x - a]), explain: `The term is C(${n}, ${k}) · ${a}${sup(n - k)} = ${C(n, k)} × ${a ** (n - k)} = ${ans}.`, brute: () => { let poly = [1]; for (let i = 0; i < n; i++) { const nx = Array(poly.length + 1).fill(0); poly.forEach((v, j) => { nx[j] += v * a; nx[j + 1] += v; }); poly = nx; } return poly[k]; } }; } },
  // 17 telescoping log product
  { P: [[2, 5], [3, 3], [2, 8], [3, 4], [4, 3], [5, 3], [2, 10], [4, 4], [3, 5], [5, 2], [2, 7], [3, 6], [2, 6], [2, 9], [6, 3], [5, 4], [4, 5]],
    f: ([b, e]) => { const N = b ** e; return { q: `Multiply together the logarithms log${subs(b)}${b + 1}, log${subs(b + 1)}${b + 2}, log${subs(b + 2)}${b + 3}, and so on, up to log${subs(N - 1)}${N}. What single number is the product?`, ans: e, cands: x => pos([N, b * e, x + 1, x - 1, x * 2, N - b, x + 2]), explain: `The product telescopes (change of base) to log${subs(b)}${N} = ${e}.`, brute: () => { let p = 1; for (let i = b; i < N; i++) p *= Math.log(i + 1) / Math.log(i); return Math.round(p); } }; } },
  // 18 real part of (1 + i sqrt3)^n
  { P: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18],
    f: pr => { const [n, kind] = Array.isArray(pr) ? pr : [pr, 0]; const base = ['1 + i√3', '1 − i√3', '√3 + i'][kind], ang = [60, -60, 30][kind], x0 = kind === 2 ? Math.sqrt(3) : 1, y0 = [Math.sqrt(3), -Math.sqrt(3), 1][kind]; const ans = Math.round(2 ** n * Math.cos(n * ang * Math.PI / 180)); const cs = ans === 0 ? 0 : 1; return { q: `Raise ${base} to the power ${n}, where i² = −1. Which real number is the real part of the result?`, ans, cands: x => [-x, 2 ** n, -(2 ** n), 2 ** (n - 1), x * 2, Math.round(x / 2), n, 2 ** (n - 1) + 1, -(2 ** (n - 1))], explain: `${base} = 2(cos ${ang}° + i sin ${ang}°), so the ${n}th power has real part 2${sup(n)} cos(${ang * n}°) = ${ans}.`, brute: () => { let a = 1, b = 0; for (let i = 0; i < n; i++) { const na = a * x0 - b * y0, nb = a * y0 + b * x0; a = na; b = nb; } return Math.round(a); } }; } },
  // 19 inclusion-exclusion
  { P: [[100, 2, 3, 5], [200, 2, 3, 7], [150, 3, 5, 7], [120, 2, 5, 7], [210, 2, 3, 5], [300, 2, 3, 11], [180, 3, 5, 7], [250, 2, 5, 11], [140, 2, 3, 13], [360, 2, 3, 5], [330, 3, 7, 11], [500, 2, 5, 7], [225, 2, 5, 7], [280, 3, 5, 11], [420, 2, 3, 7], [320, 2, 7, 11], [450, 3, 5, 13]],
    f: ([N, p, q, r]) => { const fl = d => Math.floor(N / d); const ans = N - fl(p) - fl(q) - fl(r) + fl(p * q) + fl(p * r) + fl(q * r) - fl(p * q * r); return { q: `Among the whole numbers from 1 up to ${N}, how many are not a multiple of ${p}, not a multiple of ${q} and not a multiple of ${r}?`, ans, cands: x => pos([N - fl(p) - fl(q) - fl(r), N - fl(p) - fl(q) - fl(r) + fl(p * q) + fl(p * r) + fl(q * r), x + fl(p * q * r) + 1, x - 2, x + 3, N - fl(p * q * r)]), explain: `By inclusion-exclusion: ${N} − (${fl(p)} + ${fl(q)} + ${fl(r)}) + (${fl(p * q)} + ${fl(p * r)} + ${fl(q * r)}) − ${fl(p * q * r)} = ${ans}.`, brute: () => { let c = 0; for (let i = 1; i <= N; i++) if (i % p && i % q && i % r) c++; return c; } }; } },
  // 20 bounded integer solutions
  { P: [[10, 5], [12, 6], [9, 4], [11, 5], [14, 7], [8, 3], [13, 6], [15, 7], [10, 4], [12, 5], [9, 5], [16, 8], [11, 4], [13, 5], [14, 6], [15, 6], [12, 7]],
    f: ([n, m]) => { const c2 = t => (t < 0 ? 0 : (t + 2) * (t + 1) / 2); const ans = c2(n) - 3 * c2(n - m - 1) + 3 * c2(n - 2 * (m + 1)) - c2(n - 3 * (m + 1)); return { q: `Bruno shares ${n} identical stickers among three friends: Ana, Ben and Cai. Any friend may get none, but nobody may get more than ${m}. In how many different ways can the stickers be shared?`, ans, cands: x => pos([c2(n), c2(n) - 3 * c2(n - m - 1), c2(n) - 3 * c2(n - m - 1) + 3 * c2(n - 2 * (m + 1)) + 1, x + 3, x - 3, x + 6]), explain: `Inclusion-exclusion on entries exceeding ${m} gives ${ans}.`, brute: () => { let c = 0; for (let x = 0; x <= m; x++) for (let y = 0; y <= m; y++) { const z = n - x - y; if (z >= 0 && z <= m) c++; } return c; } }; } },
  // 21 hypergeometric
  { P: [[5, 4], [6, 3], [4, 5], [5, 5], [6, 4], [7, 3], [4, 6], [5, 6], [6, 5], [7, 4], [3, 6], [8, 3], [4, 4], [5, 7], [6, 6], [7, 5], [8, 4]],
    f: ([r, b]) => { const n = r + b, ans = frac(C(r, 2) * b, C(n, 3)); return { q: `A drawer holds ${r} red socks and ${b} blue socks. Without looking, Dara pulls out three socks one after another and keeps them. What is the chance that exactly two of the three are red?`, str: ans, cands: () => [frac(r * (r - 1) * b, n * (n - 1) * (n - 2)), frac(3 * r * r * b, n ** 3), frac(C(r, 2), C(n, 2)), frac(r * b, n * (n - 1)), frac(C(r, 2) * b, C(n, 2)), frac(C(r, 2) * C(b, 2), C(n, 4))], explain: `Counting socks, favourable draws: C(${r},2) × ${b} = ${C(r, 2) * b}, out of C(${n},3) = ${C(n, 3)}, giving ${ans}.`, brute: () => { let f = 0, t = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) { t++; if ((i < r) + (j < r) + (k < r) === 2) f++; } return frac(f, t); } }; } },
  // 22 fencing optimisation
  { P: [12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76],
    f: L => { const m = L / 4, ans = 2 * m * m; return { q: `Priya has ${L} m of rope to mark out a rectangular vegetable plot. One side of the plot will run along the side of a long barn, so that side needs no rope. What is the greatest area, in square metres, she can enclose?`, ans, cands: x => pos([m * m, 4 * m * m, L * L / 16 + m, Math.round(L * L / 9), x + m, x - m, L * L / 8 + L]), explain: `With width x on the two sides, area = x(${L} − 2x), which is largest at x = ${m}, giving ${m} × ${L - 2 * m} = ${ans}.`, brute: () => { let best = 0; for (let x = 1; 2 * x < L; x++) best = Math.max(best, x * (L - 2 * x)); return best; } }; } },
  // 23 trig equation solution counts
  { P: [[0, 3], [1, 4], [2, 5], [3, 6], [0, 7], [1, 3], [2, 6], [3, 9], [0, 11], [1, 8], [2, 4], [3, 13], [0, 5], [1, 6], [2, 7], [3, 4], [1, 9]],
    f: ([ty, k]) => { const desc = ['sin(' + k + 'x) = 0', 'cos(' + k + 'x) = 0', 'sin(' + k + 'x) = 1/2', 'sin(' + k + 'x) = 0'][ty]; const iv = ty === 3 ? '(0, π)' : '(0, 2π)'; const ans = [2 * k - 1, 2 * k, 2 * k, k - 1][ty];
      return { q: `Count the values of x strictly between the ends of the interval ${iv} that satisfy ${desc}. How many are there?`, ans, cands: x => pos([k, 2 * k, 2 * k + 1, 2 * k - 1, k + 1, k - 1, 4 * k]), explain: `Substituting t = ${k}x, the equation is solved on an interval of length ${ty === 3 ? k : 2 * k}π; counting the solutions per period over that range gives ${ans}.`, brute: () => { const b = ty === 3 ? Math.PI : 2 * Math.PI, N = 20011, g = x => [Math.sin(k * x), Math.cos(k * x), Math.sin(k * x) - 0.5, Math.sin(k * x)][ty]; let c = 0, prev = g(0.5 * b / N); for (let i = 1; i < N; i++) { const v = g((i + 0.5) * b / N); if ((v > 0) !== (prev > 0)) c++; prev = v; } return c; } }; } },
  // 24 telescoping fraction sum
  { P: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
    f: n => { const num = 3 * (n + 1) * (n + 2) - 2 * (2 * n + 3), den = 4 * (n + 1) * (n + 2), ans = frac(num, den); return { q: `Add up the fractions 1/(1·3), 1/(2·4), 1/(3·5), and so on, continuing until 1/(${n}·${n + 2}). Give the total as a fraction.`, str: ans, cands: () => ['3/4', frac(n, n + 2), frac(n, n + 1), frac(n, 2 * (n + 2)), frac(num + 1, den), frac(num - 1, den), frac(num, den * 2)], explain: `Using 1/(k(k+2)) = ½(1/k − 1/(k+2)), the sum telescopes to ${ans}.`, brute: () => { let nu = 0, de = 1; for (let k = 1; k <= n; k++) { nu = nu * (k * (k + 2)) + de; de = de * (k * (k + 2)); const g = gcd(nu, de); nu /= g; de /= g; } return frac(nu, de); } }; } },
];

// ---- Practice sets: 68 generated param sets per template (deterministic seeded PRNG), appended after the 17 paper sets. ----
const NP5 = 17, NEW5 = 68;
const rngOf = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const PY = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [10, 24, 26], [28, 45, 53], [11, 60, 61], [16, 63, 65], [33, 56, 65], [36, 77, 85], [39, 80, 89]];
const WORDS5 = 'APPLE TOOTH LITTLE BUTTON COTTON SUMMER HAPPY MUFFIN KITTEN PUPPY SILLY BETTER DINNER LADDER RABBIT COPPER GIGGLE HELLO BALLET TATTOO CARROT SPOON ESSAY SWEET TEETH KAYAK LEVEL RADAR STATUS CHEESE COFFEES BOTTOM BUFFALO LOLLIPOP BALLOONS MAMMOTH TOMORROW SUNDAY GRADUATE ILLINOIS CARNIVAL DECEMBER TENNESSEE BOOKKEEPER PASSAGE PUZZLE SCISSORS MIDDLE NOODLES PARALLEL POTATO PEPPERS CASSETTE DOLLARS REFEREE SEVENTEEN ERRORS MOSSES TREES BUBBLES COMMITTEE EXCEED SUCCEED ACCESS BARRIER LETTUCE MATTER PATTERN SPRINKLER APPEAL BANDANA NANNA REGGAE VANILLA ABRACADABRA MARRIAGE TRIANGLE BASEBALL'.split(' ');
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1)), rp = (r, a) => a[Math.floor(r() * a.length)];
const GEN5 = [
  r => { const b = ri(r, 2, 15), e = ri(r, 2, 10); return b ** e <= 1000000 ? [b, e] : null; },
  r => { const a = ri(r, -9, 9), b = ri(r, 1, 16); return a && a + b && a * b ? [a, b] : null; },
  r => [ri(r, 1, 30), ri(r, 2, 15), ri(r, 8, 40)],
  r => [ri(r, 1, 9), ri(r, 2, 7), ri(r, 2, 9)],
  r => { const x = rp(r, [...PY, [4, 3, 5], [8, 6, 10], [12, 5, 13], [24, 7, 25], [21, 20, 29]]), y = rp(r, [...PY, [15, 8, 17], [24, 10, 26], [21, 28, 35]]); return [x[0], x[1], y[0], y[1]]; },
  r => { const mode = ri(r, 0, 2); const s = mode === 0 ? ri(r, 2, 12) : mode === 1 ? ri(r, 3, 12) : ri(r, 2, 11); return [mode, s, ri(r, 0, 4)]; },
  r => { const m = ri(r, 2, 10), n = ri(r, 1, m - 1); if (gcd(m, n) !== 1 || (m - n) % 2 === 0) return null; const t = [m * m - n * n, 2 * m * n, m * m + n * n], sw = r() < 0.5; const p = sw ? t[1] : t[0], k = rp(r, [1, 1, 1, 2]); return t[2] * k <= 190 ? [p * k, t[2] * k] : null; },
  r => [ri(r, 2, 15), ri(r, 20, 120), rp(r, [5, 7, 8, 9, 11, 13])],
  r => { const b = ri(r, 2, 12), x = ri(r, 2, 10); return b ** x * (1 + b) <= 1e7 ? [b, x] : null; },
  r => { const a = ri(r, 1, 20), t = ri(r, 2, 9); return a * t ** 3 % 3 === 0 ? [a, ri(r, 1, 9), t] : null; },
  r => rp(r, WORDS5),
  r => [ri(r, 1, 9), ri(r, 2, 6), ri(r, 4, 10)],
  r => [ri(r, 2, 9), ri(r, 2, 15), ri(r, 1, 12)],
  r => { const a = ri(r, -9, 9), b = ri(r, -9, 9), c = ri(r, -12, 12), x = ri(r, -5, 5); return a && b && c && x ? [a, b, c, x] : null; },
  r => { const t = rp(r, PY); const sw = r() < 0.5; const x0 = ri(r, 0, 9), y0 = ri(r, 0, 9), d = ri(r, 1, 9); return [sw ? t[1] : t[0], sw ? t[0] : t[1], t[2], x0, y0, d]; },
  r => { const n = ri(r, 5, 11); return [n, ri(r, 2, n - 1), ri(r, 2, 9)]; },
  r => { const b = ri(r, 2, 12), e = ri(r, 2, 12); return b ** e <= 300000 ? [b, e] : null; },
  r => { const kind = ri(r, 0, 2), n = ri(r, 2, 36); return kind === 2 && n % 2 && n % 3 ? null : [n, kind]; },
  r => { const ps = [2, 3, 5, 7, 11, 13], a = ri(r, 0, 5); let b = ri(r, 0, 5), c = ri(r, 0, 5); if (a === b || b === c || a === c) return null; const [x, y, z] = [ps[a], ps[b], ps[c]].sort((u, v) => u - v); return [ri(r, 6, 60) * 10, x, y, z]; },
  r => { const m = ri(r, 3, 15), n = ri(r, 6, 30); return n <= 3 * m && n > m ? [n, m] : null; },
  r => [ri(r, 2, 12), ri(r, 2, 12)],
  r => ri(r, 2, 100) * 4,
  r => [ri(r, 0, 3), ri(r, 3, 30)],
  r => ri(r, 21, 100),
];
const valid5 = (t, p) => {
  try {
    const rr = t.f(p, 0); let correct, wrong;
    const pickW = (c, cands) => { const o = []; for (const x of cands) { const s = String(x); if (s !== c && !o.includes(s)) o.push(s); if (o.length === 4) break; } return o; };
    if (rr.correctStr !== undefined) { correct = rr.correctStr; wrong = rr.wrongStr.map(String); }
    else if (rr.str !== undefined) { correct = String(rr.str); wrong = pickW(correct, rr.cands()); }
    else { correct = String(rr.ans); wrong = pickW(correct, rr.cands(rr.ans)); }
    if (wrong.length !== 4 || /NaN|undefined|Infinity/.test(correct + wrong.join('|') + rr.q + rr.explain)) return null;
    if (String(rr.brute()) !== correct) return null;
    return rr.q;
  } catch (e) { return null; }
};
const apart5 = (p, g) => g.every(o => { if (Array.isArray(p)) { let d = 0; p.forEach((v, i) => { if (v !== o[i]) d++; }); return d >= Math.min(2, p.length - 1); } return typeof p === 'number' ? Math.abs(p - o) >= 3 : p !== o; });
T.forEach((t, qi) => {
  const r = rngOf(7001 + qi * 131), texts = new Set(), sets = [], qOf = p => { const q = valid5(t, p); return q; };
  t.P.forEach(p => { const q = qOf(p); if (q) texts.add(q); });
  for (let k = 0; k < NP5; k++) {
    const group = [t.P[k]], gt = new Set([qOf(t.P[k])]);
    for (let s = 0; s < 4; s++) {
      let chosen = null, fallback = null;
      for (let tries = 0; tries < 6000 && !chosen; tries++) {
        const p = GEN5[qi](r); if (!p) continue; const q = qOf(p); if (!q || gt.has(q)) continue;
        if (!apart5(p, group)) continue;
        if (!texts.has(q)) chosen = [p, q]; else if (!fallback) fallback = [p, q];
      }
      if (!chosen) chosen = fallback;
      if (!chosen) throw new Error('level5 Q' + (qi + 1) + ': cannot generate practice set');
      sets.push(chosen[0]); group.push(chosen[0]); gt.add(chosen[1]); texts.add(chosen[1]);
    }
  }
  t.P = t.P.slice(0, NP5).concat(sets);
});
module.exports = T;
