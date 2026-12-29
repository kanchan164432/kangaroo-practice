// Level 4 (Strategist, grades 9-10): 24 original templates x 17 param sets.
const H = require('./helpers');
const { frac, num, C, gcd, sup } = H;
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'));
const sg = (v) => v < 0 ? '−' : '+';
const mn = v => String(v).replace('-', '−');
const T = [];

// Q1 linear equation
T.push({ P: [[3, 4, 2, 6], [2, 5, 3, 7], [4, 2, 1, 9], [5, 3, 2, 8], [3, 7, 4, 10], [2, 1, 5, 6], [6, 2, 3, 5], [4, 6, 2, 11], [5, 1, 3, 4], [3, 2, 6, 7], [2, 8, 4, 9], [7, 3, 2, 5], [4, 5, 3, 8], [6, 3, 2, 12], [3, 9, 5, 4], [5, 4, 6, 13], [2, 7, 3, 14]],
  f: ([a, b, d, x]) => { const c = a * (x - b) + d * x; return { q: `Solve for x given that ${a}(x − ${b}) + ${d}x = ${c}.`, ans: x, cands: v => [v + 1, v - 1, v + b, v - b, v + 2, v - 2], explain: `Expanding gives ${a + d}x − ${a * b} = ${c}, so ${a + d}x = ${c + a * b} and x = ${x}.`, brute: () => { for (let t = -200; t <= 200; t++) if (a * (t - b) + d * t === c) return t; } }; } });

// Q2 successive percentage changes
T.push({ P: [[200, 20, 10], [500, 10, 20], [400, 25, 20], [250, 20, 40], [800, 5, 10], [600, 30, 50], [120, 50, 10], [360, 25, 40], [900, 10, 30], [150, 40, 20], [320, 25, 15], [480, 15, 25], [700, 20, 10], [160, 25, 20], [1000, 15, 20], [240, 50, 30], [440, 30, 25]],
  f: ([P, p, q]) => { const v = P * (100 + p) * (100 - q) / 10000; if (!Number.isInteger(v)) throw new Error('L4Q2'); return { q: `A shop lists a bicycle helmet at ${P} dollars. It first adds ${p}% to that price, and later takes ${q}% off the increased price. What does the helmet finally cost, in dollars?`, ans: v, cands: x => [P, num(P * (100 + p - q) / 100), num(P * (100 - q) / 100), x + 10, x - 10, num(P * (100 + p) / 100)], explain: `${P} × ${(100 + p) / 100} × ${(100 - q) / 100} = ${v}.`, brute: () => { let c = P * 100; c += c * p / 100; c -= c * q / 100; return c / 100; } }; } });

// Q3 distance between two points
T.push({ P: [[1, 2, 3, 4], [-2, 1, 5, 12], [0, -3, 6, 8], [4, 4, -8, 15], [-5, -1, 9, 12], [2, -6, -7, 24], [3, 0, 12, -5], [-4, 5, 8, 6], [6, -2, -15, 8], [-1, -1, 20, 21], [5, 7, -9, -12], [-3, 2, 10, 24], [2, 3, 9, -12], [-6, 4, 16, 30], [7, -5, -20, -15], [0, 8, 28, 45], [-8, -4, -24, 7]],
  f: ([x, y, dx, dy]) => { const d = Math.round(Math.hypot(dx, dy)); return { q: `On a map grid, a lighthouse L stands at (${mn(x)}, ${mn(y)}) and a harbour H sits at (${mn(x + dx)}, ${mn(y + dy)}). How far apart, in grid units, are L and H in a straight line?`, ans: d, cands: v => [Math.abs(dx) + Math.abs(dy), v + 1, v - 1, Math.max(Math.abs(dx), Math.abs(dy)), v + 2, v - 2], explain: `The differences are ${Math.abs(dx)} and ${Math.abs(dy)}, so LH = √(${dx * dx} + ${dy * dy}) = ${d}.`, brute: () => { for (let L = 1; L < 200; L++) if (L * L === dx * dx + dy * dy) return L; } }; } });

// Q4 arithmetic sequence from two terms
T.push({ P: [[2, 3, 4, 8, 15], [5, 4, 3, 7, 12], [1, 6, 2, 6, 10], [10, 3, 5, 9, 20], [-4, 5, 3, 9, 14], [7, 2, 6, 11, 25], [3, 7, 2, 5, 13], [12, -2, 4, 9, 18], [-10, 4, 5, 10, 16], [6, 5, 3, 8, 17], [8, 9, 2, 7, 12], [15, -3, 6, 12, 21], [9, 4, 3, 6, 13], [-6, 7, 2, 5, 11], [20, -3, 4, 8, 15], [4, 8, 3, 7, 16], [11, 6, 5, 9, 22]],
  f: ([a1, d, m, n, t]) => { const A = a1 + (m - 1) * d, B = a1 + (n - 1) * d, ans = a1 + (t - 1) * d; return { q: `A list of numbers goes up by the same fixed step each time. Its ${ord(m)} entry is ${mn(A)} and its ${ord(n)} entry is ${mn(B)}. Find the ${ord(t)} entry.`, ans, cands: v => [v + d, v - d, v + 2 * d, v - 2 * d, B + (t - n) * d + d, v + 1], explain: `The common difference is (${B} − ${A}) ÷ ${n - m} = ${d}, so the ${ord(t)} term is ${A} + ${t - m} × ${d} = ${ans}.`, brute: () => { const dd = (B - A) / (n - m); let v = A; for (let i = m; i < t; i++) v += dd; return v; } }; } });

// Q5 probability of two same-colour draws
T.push({ P: [[3, 4, 5], [2, 3, 4], [4, 4, 2], [5, 3, 2], [6, 4, 2], [3, 3, 3], [5, 5, 2], [4, 6, 3], [2, 5, 6], [7, 3, 2], [4, 5, 6], [3, 6, 5], [4, 4, 3], [6, 5, 4], [2, 2, 5], [8, 3, 4], [5, 6, 4]],
  f: ([r, b, g]) => { const T0 = r + b + g, cnt = [r, b, g], num0 = cnt.reduce((s, x) => s + x * (x - 1) / 2, 0), den = T0 * (T0 - 1) / 2; return { q: `A jar contains ${r} red, ${b} blue and ${g} green beads. Priya takes out two beads at random, one after the other, and keeps both. Find the probability that the two beads match in colour.`, str: frac(num0, den), cands: () => [frac(cnt.reduce((s, x) => s + x * x, 0), T0 * T0), frac(num0 + 1, den), frac(num0 - 1, den), frac(num0 + 2, den), frac(num0 * 2, den * 2 + T0), frac(num0, den + T0), frac(num0 + 3, den)], explain: `Same-colour pairs: ${cnt.map(x => `C(${x},2)`).join(' + ')} = ${num0}, out of C(${T0},2) = ${den} pairs, so the probability is ${frac(num0, den)}.`, brute: () => { const balls = []; cnt.forEach((x, i) => { for (let j = 0; j < x; j++) balls.push(i); }); let s = 0, t = 0; for (let i = 0; i < balls.length; i++) for (let j = 0; j < balls.length; j++) if (i !== j) { t++; if (balls[i] === balls[j]) s++; } return frac(s, t); } }; } });

// Q6 teams containing two named players
T.push({ P: [[8, 4], [9, 5], [10, 4], [7, 3], [10, 6], [9, 3], [8, 5], [11, 4], [12, 5], [10, 5], [9, 4], [11, 6], [12, 6], [13, 5], [11, 5], [10, 7], [9, 6]],
  f: ([n, k, cx]) => { const ans = C(n - 2, k - 2); const X = [['A coach', 'team', 'players', 'squad', 'Chen', 'Fatima'], ['A teacher', 'quiz team', 'students', 'class', 'Lucia', 'Kwame'], ['A manager', 'project group', 'staff', 'department', 'Hana', 'Mateo'], ['A director', 'committee', 'members', 'club', 'Aiko', 'Dmitri'], ['A captain', 'relay squad', 'runners', 'running club', 'Selma', 'Tomas'], ['A principal', 'debate panel', 'pupils', 'school', 'Yusuf', 'Ingrid']][cx || 0]; return { q: `${X[0]} has to select ${k} ${X[2]} from the ${n} in the ${X[3]} to form a ${X[1]}. ${X[4]} and ${X[5]} are both part of the ${X[3]} and must both be picked. In how many ways can the ${X[1]} be formed?`, ans, cands: v => [C(n, k), C(n - 2, k), C(n - 1, k - 1), C(n - 2, k - 1), 2 * v, v + 5, v - 3], explain: `${X[4]} and ${X[5]} are fixed, so choose the other ${k - 2} ${X[2]} from the remaining ${n - 2}: C(${n - 2},${k - 2}) = ${ans}.`, brute: () => { let c = 0; for (let m = 0; m < (1 << n); m++) { let bits = 0; for (let i = 0; i < n; i++) if (m >> i & 1) bits++; if (bits === k && (m & 1) && (m & 2)) c++; } return c; } }; } });

// Q7 mean after adding one value
T.push({ P: [[5, 12, 14], [4, 20, 22], [6, 15, 16], [7, 10, 12], [3, 25, 20], [8, 9, 10], [9, 30, 28], [5, 40, 45], [4, 18, 15], [10, 16, 18], [6, 50, 45], [7, 22, 25], [12, 30, 32], [5, 35, 40], [8, 24, 26], [6, 45, 40], [9, 12, 14]],
  f: ([n, m, m2]) => { const ans = (n + 1) * m2 - n * m; return { q: `Kenji has taken ${n} quizzes and his mean mark is ${m}. After his next quiz, the mean over all ${n + 1} quizzes is ${m2}. What mark did he get on that latest quiz?`, ans, cands: v => [m2, v + n, v - n, m2 + (m2 - m), v + 1, v - 1, Math.abs(m2 - m)], explain: `The total rises from ${n * m} to ${(n + 1) * m2}, so the new score is ${(n + 1) * m2} − ${n * m} = ${ans}.`, brute: () => { for (let x = -50; x <= 500; x++) if ((n * m + x) / (n + 1) === m2) return x; } }; } });

// Q8 composition of two linear functions
T.push({ P: [[2, 3, 4, 1, 5], [3, -1, 2, 5, 4], [4, 2, -1, 3, 6], [5, -2, 3, 4, 2], [2, -5, 6, 1, 7], [3, 4, -2, 2, 3], [-2, 5, 3, -1, 8], [6, 1, 2, -3, 3], [4, -3, 5, 2, 5], [7, 2, 3, 1, 4], [2, 6, -3, 4, 9], [5, 5, 2, -2, 6], [3, 5, 2, -4, 6], [4, -6, 3, 2, 5], [2, 7, -3, 5, 4], [5, 3, 4, -1, 7], [-3, 2, 5, 6, 9]],
  f: ([a, b, c, d, k]) => { const fl = x => a * x + b, gl = x => c * x + d, ans = a * d + b - c * b - d; const lin = (m, c0) => `${mn(m)}x ${sg(c0)} ${Math.abs(c0)}`; return { q: `Two rules act on a number x: f(x) = ${lin(a, b)} and g(x) = ${lin(c, d)}. Work out f(g(${k})) minus g(f(${k})).`, ans, cands: v => [fl(gl(k)), gl(fl(k)), -v, v + a, v - c, fl(k) - gl(k), v + 1], explain: `g(${k}) = ${gl(k)}, so f(g(${k})) = ${fl(gl(k))}; f(${k}) = ${fl(k)}, so g(f(${k})) = ${gl(fl(k))}. The difference is ${ans}.`, brute: () => fl(gl(k)) - gl(fl(k)) }; } });

// Q9 double root
T.push({ P: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18],
  f: s => { const c = s * s; return { q: `Find the positive number k for which x² − kx + ${c} = 0 has a repeated root, that is, only one solution.`, ans: 2 * s, cands: v => [s, v + 1, v - 1, c / 2, v + 2, v - 2, 4 * s], explain: `One solution means the discriminant k² − ${4 * c} is zero, so k² = ${4 * c} and k = ${2 * s}.`, brute: () => { for (let k = 1; k < 1000; k++) if (k * k - 4 * c === 0) return k; } }; } });

// Q10 pair of linear equations (prices)
T.push({ P: [[2, 5, 3, 2, 1, 4], [3, 4, 2, 3, 4, 1], [1, 6, 5, 2, 2, 3], [4, 3, 2, 5, 3, 2], [3, 7, 4, 1, 1, 3], [5, 2, 1, 4, 3, 2], [2, 9, 3, 1, 2, 2], [6, 3, 2, 3, 5, 2], [4, 8, 1, 2, 3, 1], [7, 5, 2, 3, 1, 4], [3, 10, 3, 2, 2, 1], [8, 4, 1, 5, 2, 3], [4, 6, 2, 3, 5, 2], [5, 3, 3, 1, 2, 4], [2, 7, 1, 4, 3, 2], [6, 4, 2, 5, 4, 1], [3, 5, 4, 2, 1, 3]],
  f: ([p, n, a1, b1, a2, b2]) => { const A = a1 * p + b1 * n, B = a2 * p + b2 * n; return { q: `At a stall, ${a1} markers and ${b1} sketchbooks come to ${A} dollars together, while ${a2} markers and ${b2} sketchbooks come to ${B} dollars together. What is the price of a single sketchbook, in dollars?`, ans: n, cands: v => [p, v + 1, v - 1, Math.round(A / (a1 + b1)), v + 2, p + n, v - 2], explain: `Solving ${a1}p + ${b1}n = ${A} and ${a2}p + ${b2}n = ${B} by elimination gives p = ${p} and n = ${n}.`, brute: () => { for (let P = 1; P <= 100; P++) for (let N = 1; N <= 100; N++) if (a1 * P + b1 * N === A && a2 * P + b2 * N === B) return N; } }; } });

// Q11 right triangle with given sine
T.push({ P: [[3, 4, 5, 7], [5, 12, 13, 3], [8, 15, 17, 2], [7, 24, 25, 3], [20, 21, 29, 2], [9, 40, 41, 1], [12, 5, 13, 4], [4, 3, 5, 9], [15, 8, 17, 3], [24, 7, 25, 2], [21, 20, 29, 1], [35, 12, 37, 2], [28, 45, 53, 1], [11, 60, 61, 1], [8, 15, 17, 5], [12, 35, 37, 2], [20, 21, 29, 3]],
  f: ([o, a, h, k]) => { const H0 = h * k; return { q: `A ramp is built as a right-angled triangle whose longest side is ${H0} cm. One of its acute angles, θ, satisfies sin θ = ${o}/${h}. Find the length in cm of the leg that touches θ.`, ans: a * k, cands: v => [o * k, H0 - o * k, v + k, v - k, H0 - v, v + 1, v - 1], explain: `The opposite side is ${o}/${h} × ${H0} = ${o * k} cm, so the adjacent side is √(${H0}² − ${o * k}²) = ${a * k} cm.`, brute: () => { const opp = H0 * o / h; for (let L = 1; L <= H0; L++) if (L * L + opp * opp === H0 * H0) return L; } }; } });

// Q12 chord length in a circle
T.push({ P: [[5, 3, 4], [13, 5, 12], [17, 15, 8], [25, 7, 24], [17, 8, 15], [29, 21, 20], [10, 8, 6], [20, 16, 12], [15, 12, 9], [26, 10, 24], [20, 12, 16], [34, 16, 30], [37, 12, 35], [41, 9, 40], [25, 20, 15], [30, 18, 24], [50, 30, 40]],
  f: ([r, d, hc, cx]) => ({ q: ['A circle of radius ' + r + ' cm contains a chord whose distance from the centre is ' + d + ' cm. Find the length of the chord in cm.', 'A pizza with radius ' + r + ' cm is sliced by one straight cut that runs ' + d + ' cm away from its middle. How long, in cm, is that cut?', 'A circular lake has radius ' + r + ' m. A straight footbridge spans it, ' + d + ' m from the lake\'s centre at its nearest point. How many metres long is the footbridge?', 'A cart wheel has radius ' + r + ' cm. A metal strip is fixed straight across it, ' + d + ' cm from the hub. Find the strip\'s length in cm.'][cx || 0], ans: 2 * hc, cands: v => [hc, 2 * (r - d), r + d, v + 2, v - 2, 2 * d, v + 4], explain: `Half the length is √(${r}² − ${d}²) = ${hc}, so the length is ${2 * hc}.`, brute: () => { for (let L = 1; L <= 2 * r; L++) if ((L * L) / 4 + d * d === r * r) return L; } }) });

// Q13 remainder of a power
T.push({ P: [[3, 100, 7], [2, 50, 7], [7, 222, 10], [13, 45, 11], [5, 123, 9], [2, 2025, 9], [3, 2024, 10], [6, 77, 11], [12, 100, 7], [8, 99, 13], [9, 300, 11], [4, 59, 15], [3, 87, 11], [5, 200, 7], [11, 150, 12], [14, 63, 9], [6, 111, 13]],
  f: ([a, b, m]) => { const ans = Number(BigInt(a) ** BigInt(b) % BigInt(m)); return { q: `Find the remainder left over after dividing ${a}${sup(b)} by ${m}.`, ans, cands: v => [a % m, b % m, (a * b) % m, (v + 1) % m, (v + m - 1) % m, m - 1, 0, (v + 2) % m], explain: `The remainders of powers of ${a} repeat in a cycle modulo ${m}; reducing the exponent along the cycle gives remainder ${ans}.`, brute: () => { let r = 1; for (let i = 0; i < b; i++) r = (r * a) % m; return r; } }; } });

// Q14 number of divisors
const pw = ps => ps.reduce((n, [p, e]) => n * p ** e, 1);
T.push({ P: [[[2, 3], [3, 2], [5, 1]], [[2, 4], [3, 1], [7, 1]], [[2, 2], [3, 2], [5, 2]], [[2, 5], [3, 2]], [[2, 3], [5, 1], [11, 1]], [[2, 3], [3, 3], [7, 1]], [[2, 6], [3, 1], [5, 1]], [[3, 4], [5, 2]], [[2, 3], [3, 2], [7, 2]], [[2, 4], [3, 1], [5, 2]], [[2, 5], [3, 3]], [[2, 3], [3, 1], [5, 1], [7, 1]], [[2, 2], [3, 3], [7, 1]], [[2, 4], [5, 1], [7, 2]], [[2, 3], [3, 1], [5, 1], [11, 1]], [[3, 3], [5, 1], [7, 1]], [[2, 7], [3, 2]]],
  f: ps => { const N = pw(ps), ans = ps.reduce((a, [, e]) => a * (e + 1), 1), se = ps.reduce((a, [, e]) => a + e, 0), pe = ps.reduce((a, [, e]) => a * e, 1); return { q: `Find how many different positive whole numbers divide ${N} exactly.`, ans, cands: v => [se, pe, v + 2, v - 2, v + 4, v - 4, v + 1, v - 1], explain: `${N} = ${ps.map(([p, e]) => e === 1 ? p : p + sup(e)).join(' × ')}, so it has ${ps.map(([, e]) => `(${e}+1)`).join(' × ')} = ${ans} divisors.`, brute: () => { let c = 0; for (let i = 1; i <= N; i++) if (N % i === 0) c++; return c; } }; } });

// Q15 triangle area from coordinates
T.push({ P: [[[0, 0], [6, 0], [2, 5]], [[1, 1], [7, 2], [3, 6]], [[-2, 0], [4, 1], [1, 5]], [[0, -3], [5, 0], [2, 4]], [[-3, -2], [3, -1], [0, 6]], [[2, 2], [9, 3], [4, 8]], [[-4, 1], [2, -3], [5, 4]], [[1, -2], [8, -2], [3, 5]], [[-5, -3], [1, -3], [-2, 7]], [[0, 0], [8, 3], [3, 8]], [[-1, 4], [6, -2], [2, 9]], [[3, 1], [10, 5], [6, 12]], [[0, 1], [7, 3], [2, 9]], [[-3, 3], [5, -1], [2, 8]], [[4, -2], [11, 0], [6, 7]], [[-6, -4], [0, -2], [-3, 5]], [[1, 3], [9, -4], [5, 10]]],
  f: V => { const [[x1, y1], [x2, y2], [x3, y3]] = V, A = Math.abs(x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2)) / 2; const pt = ([x, y]) => `(${mn(x)}, ${mn(y)})`; return { q: `Three flags are planted on a grid at ${pt(V[0])}, ${pt(V[1])} and ${pt(V[2])}, and string is pulled around them to make a triangle. Find the area enclosed, in square units.`, str: num(A), cands: () => [2 * A, A + 1, A - 1, A + 0.5, A - 0.5, A + 2, A + 3].map(num), explain: `The shoelace formula gives ½ × |${x1}(${y2} − ${y3}) + ${x2}(${y3} − ${y1}) + ${x3}(${y1} − ${y2})| = ${num(A)}.`, brute: () => { const d = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]), a = d(V[1], V[2]), b = d(V[0], V[2]), c = d(V[0], V[1]), s = (a + b + c) / 2; return num(Math.sqrt(s * (s - a) * (s - b) * (s - c))); } }; } });

// Q16 quadratic inequality, count integers
const poly = (r, s) => { const b = -(r + s), c = r * s; let t = 'x²'; if (b !== 0) t += ` ${sg(b)} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x`; if (c !== 0) t += ` ${sg(c)} ${Math.abs(c)}`; return t; };
T.push({ P: [[-2, 5], [1, 8], [-4, 3], [-5, 6], [0, 7], [2, 10], [-3, 4], [-6, 2], [3, 12], [-7, 5], [1, 11], [-1, 9], [-3, 6], [2, 9], [-5, 1], [4, 14], [-8, 3]],
  f: ([r, s], k) => { const le = k % 2 === 1, ans = s - r - 1 + (le ? 2 : 0); return { q: `Count the whole numbers x for which ${poly(r, s)} ${le ? '≤' : '<'} 0.`, ans, cands: v => [s - r, v + 1, v - 1, v + 2, v - 2, s - r - 1 + (le ? 0 : 2), v + 3], explain: `The expression factors as (x ${sg(-r)} ${Math.abs(r)})(x ${sg(-s)} ${Math.abs(s)}), so x lies ${le ? 'from' : 'strictly between'} ${r} and ${s}${le ? ' inclusive' : ''}, which is ${ans} integers.`, brute: () => { let c = 0; for (let x = -100; x <= 100; x++) { const v = x * x - (r + s) * x + r * s; if (le ? v <= 0 : v < 0) c++; } return c; } }; } });

// Q17 lattice paths avoiding a blocked point
T.push({ P: [[4, 4, 2, 2], [5, 4, 2, 2], [5, 5, 3, 2], [6, 4, 3, 2], [5, 5, 2, 3], [4, 3, 2, 1], [6, 5, 3, 3], [5, 3, 2, 2], [6, 6, 3, 3], [7, 4, 3, 2], [5, 6, 2, 4], [6, 3, 3, 1], [6, 5, 2, 3], [7, 5, 3, 3], [5, 5, 1, 2], [4, 5, 2, 3], [7, 3, 4, 1]],
  f: ([m, n, a, b]) => { const tot = C(m + n, m), thru = C(a + b, a) * C(m - a + n - b, m - a), ans = tot - thru; return { q: `A robot begins at the corner (0, 0) of a grid and each move takes it one unit east or one unit north, until it arrives at (${m}, ${n}). The junction (${a}, ${b}) is closed, so the robot may not stop there. Count the possible routes.`, ans, cands: v => [tot, tot - C(a + b, a), tot - 2 * thru, v + 6, v - 6, thru, v + 2], explain: `All routes: C(${m + n},${m}) = ${tot}. Routes through (${a}, ${b}): C(${a + b},${a}) × C(${m - a + n - b},${m - a}) = ${thru}. So ${tot} − ${thru} = ${ans}.`, brute: () => { const g = []; for (let i = 0; i <= m; i++) { g.push([]); for (let j = 0; j <= n; j++) { if (i === a && j === b) g[i][j] = 0; else if (i === 0 && j === 0) g[i][j] = 1; else g[i][j] = (i ? g[i - 1][j] : 0) + (j ? g[i][j - 1] : 0); } } return g[m][n]; } }; } });

// Q18 three dice total
T.push({ P: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 5, 18, [14, 'ge'], [13, 'ge'], [15, 'ge']],
  f: s0 => { const arr = Array.isArray(s0), s = arr ? s0[0] : s0, mode = arr ? s0[1] : 'eq', ge = mode === 'ge', le = mode === 'le', ctx = arr && s0[2] ? s0[2] : 0; let poly1 = [1]; for (let i = 0; i < 3; i++) { const nx = new Array(poly1.length + 6).fill(0); poly1.forEach((c, e) => { for (let d = 1; d <= 6; d++) nx[e + d] += c; }); poly1 = nx; } const w = ge ? poly1.slice(s).reduce((x, y) => x + y, 0) : le ? poly1.slice(0, s + 1).reduce((x, y) => x + y, 0) : poly1[s]; const CX = ['Three fair dice, each numbered 1 to 6, are tossed together.', 'Amara shakes three fair cubes numbered 1 to 6 in a cup and tips them out.', 'In a board game, a player throws three ordinary dice at once.', 'Mateo drops three standard dice onto the table.'], ph = ge ? 'sum to at least' : le ? 'sum to at most' : 'sum to exactly'; return { q: `${CX[ctx]} Find the probability that the three top faces ${ph} ${s}.`, str: frac(w, 216), cands: () => [w - 1, w + 1, w + 2, w - 2, w + 3, w + 4].filter(x => x > 0).map(x => frac(x, 216)).concat([`1/${s}`]), explain: `${w} of the 216 equally likely outcomes have total ${ge ? 'at least ' : le ? 'at most ' : ''}${s}, so the probability is ${frac(w, 216)}.`, brute: () => { let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let d = 1; d <= 6; d++) if (ge ? a + b + d >= s : le ? a + b + d <= s : a + b + d === s) c++; return frac(c, 216); } }; } });

// Q19 inradius from three sides
T.push({ P: [[13, 14, 15], [9, 10, 17], [10, 17, 21], [5, 5, 6], [6, 25, 29], [13, 13, 24], [17, 17, 16], [8, 15, 17], [20, 21, 29], [25, 25, 14], [10, 10, 12], [15, 15, 24], [7, 15, 20], [11, 25, 30], [12, 16, 20], [26, 28, 30], [17, 25, 26]],
  f: ([a, b, c]) => { const s = (a + b + c) / 2, A = Math.sqrt(s * (s - a) * (s - b) * (s - c)), r = A / s; return { q: `A triangular metal plate has edges of ${a} cm, ${b} cm and ${c} cm. A circular disc is cut from it as large as possible, touching all three edges. Find the disc's radius in cm.`, str: num(r), cands: () => [r / 2, 2 * r, r + 1, r + 0.5, r - 0.5, r * 1.5, r + 2].map(num), explain: `The semi-perimeter is ${s} and the area is ${num(A)} cm² (Heron), so r = area ÷ semi-perimeter = ${num(r)} cm.`, brute: () => { const x = (b * b + c * c - a * a) / (2 * c), y = Math.sqrt(b * b - x * x); return num(c * y / (a + b + c)); } }; } });

// Q20 inclusion-exclusion count
T.push({ P: [[100, 2, 3, 5], [200, 3, 4, 5], [150, 2, 5, 7], [300, 4, 6, 10], [120, 3, 5, 7], [500, 6, 10, 15], [210, 2, 3, 7], [360, 4, 9, 10], [1500, 7, 11, 13], [180, 5, 6, 9], [250, 3, 7, 11], [400, 8, 12, 15], [240, 4, 5, 6], [600, 7, 8, 9], [350, 3, 10, 14], [480, 5, 8, 12], [1000, 6, 7, 15]],
  f: ([N, a, b, c]) => { const L = H.lcm, fl = x => Math.floor(N / x), s1 = fl(a) + fl(b) + fl(c), s2 = fl(L(a, b)) + fl(L(a, c)) + fl(L(b, c)), s3 = fl(L(a, b, c)), ans = N - s1 + s2 - s3; return { q: `Among the whole numbers from 1 up to ${N}, how many are not a multiple of ${a}, of ${b} or of ${c}?`, ans, cands: v => [N - s1, N - s1 + s2, s1 - s2 + s3, N - s1 + s2 + s3, v + 1, v - 1, v + 5], explain: `By inclusion-exclusion, ${N} − ${s1} + ${s2} − ${s3} = ${ans}.`, brute: () => { let k = 0; for (let i = 1; i <= N; i++) if (i % a && i % b && i % c) k++; return k; } }; } });

// Q21 telescoping sum
T.push({ P: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
  f: n => { const Nn = 3 * (n + 1) * (n + 2) - 2 * (n + 2) - 2 * (n + 1), D = 4 * (n + 1) * (n + 2); return { q: `Add up 1/(1×3) + 1/(2×4) + 1/(3×5) + … + 1/(${n}×${n + 2}) and give the exact total as a fraction.`, str: frac(Nn, D), cands: () => ['3/4', frac(n, n + 2), frac(n, n + 1), frac(Nn + 1, D), frac(Nn - 1, D), frac(Nn + 2, D), frac(n + 1, n + 2)], explain: `Each term is ½(1/k − 1/(k+2)); the sum telescopes to ½(1 + ½ − 1/${n + 1} − 1/${n + 2}) = ${frac(Nn, D)}.`, brute: () => { let a = 0, b = 1; for (let k = 1; k <= n; k++) { const t = k * (k + 2); a = a * t + b; b = b * t; const g = gcd(a, b); a /= g; b /= g; } return frac(a, b); } }; } });

// Q22 functional equation
T.push({ P: Array.from({ length: 17 }, (_, i) => { const m = [2, 3, 4, 5, 2, 3, 4, 5, 6, 2, 3, 4, 5, 6, 2, 3, 4][i], c = [4, 5, 6, 3, 7, 2, 5, 4, 3, 8, 6, 7, 9, 5, 10, 8, 9][i], b = ((m * c) % 3 || 3) + 3 * (i % 3); let t = 1 + (i * 2) % 7; if (2 * t === c) t++; return [m, b, c, t]; }),
  f: ([m, b, c, t]) => { const g = x => m * x + b, v = 2 * m * c - 3 * m * t + b; if (v % 3) throw new Error('L4Q22'); const ans = v / 3; return { q: `For every real number x, a function f obeys the rule f(x) + 2f(${c} − x) = ${m}x + ${b}. Determine f(${t}).`, ans, cands: w => [g(t), g(c - t), w + 1, w - 1, w + 2, w - 2, -w], explain: `Write the equation for x = ${t} and x = ${c - t}: f(${t}) + 2f(${c - t}) = ${g(t)} and f(${c - t}) + 2f(${t}) = ${g(c - t)}. Eliminating f(${c - t}) gives 3f(${t}) = ${2 * g(c - t) - g(t)}, so f(${t}) = ${ans}.`, brute: () => { for (let F = -600; F <= 600; F++) for (let G = -600; G <= 600; G++) if (F + 2 * G === g(t) && G + 2 * F === g(c - t)) return F; } }; } });

// Q23 intersecting chords
T.push({ P: [[6, 8, 4], [9, 4, 6], [10, 6, 5], [8, 9, 12], [12, 5, 10], [15, 4, 6], [14, 6, 12], [9, 10, 15], [16, 3, 8], [18, 4, 9], [20, 6, 8], [7, 12, 14], [12, 10, 8], [8, 15, 10], [14, 9, 7], [20, 9, 15], [24, 5, 10]],
  f: ([a, b, c]) => { const d = a * b / c; if (!Number.isInteger(d)) throw new Error('L4Q23'); return { q: `Inside a circle, chords AB and CD meet at point P. It is known that AP = ${a}, PB = ${b} and PC = ${c}. Find the full length of chord CD.`, ans: c + d, cands: v => [d, a + b, v + 1, v - 1, v + 2, a * b - c, v - 2], explain: `By the intersecting chords theorem, AP × PB = CP × PD, so PD = ${a} × ${b} ÷ ${c} = ${d}, and CD = ${c} + ${d} = ${c + d}.`, brute: () => { for (let x = 1; x < 1000; x++) if (a * b === c * x) return c + x; } }; } });

// Q24 bounded stars and bars
T.push({ P: [[12, 6], [15, 7], [14, 6], [13, 5], [16, 8], [18, 8], [12, 5], [17, 7], [20, 9], [15, 6], [19, 8], [21, 9], [22, 10], [24, 10], [16, 7], [18, 9], [23, 10]],
  f: ([n, m]) => { let ans = 0; for (let j = 0; j <= 3; j++) { const rem = n - 3 - j * m; if (rem >= 0) ans += (j % 2 ? -1 : 1) * C(3, j) * C(rem + 2, 2); } return { q: `A grandmother hands out ${n} identical coins to her 3 grandchildren, giving each child at least 1 coin and no more than ${m} coins. How many different ways can the coins be handed out?`, ans, cands: v => [C(n - 1, 2), C(n + 2, 2), C(n - 1, 2) - 3 * C(n - m - 1, 2), v + 3, v - 3, v + 1, v - 1], explain: `Unrestricted shares with each at least 1 number C(${n - 1},2) = ${C(n - 1, 2)}; inclusion-exclusion removes those where someone gets more than ${m}, leaving ${ans}.`, brute: () => { let c = 0; for (let x = 1; x <= m; x++) for (let y = 1; y <= m; y++) { const z = n - x - y; if (z >= 1 && z <= m) c++; } return c; } }; } });

// ---- Practice sets: extend every P from 17 to 85 with deterministic seeded generation (no Math.random). ----
{
  const mkRng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pickOpts = (correct, cands) => { const out = []; for (const c of cands) { const s = String(c); if (s !== correct && !out.includes(s)) out.push(s); if (out.length === 4) break; } if (out.length < 4 && /^-?\d+$/.test(correct)) for (const d of [1, -1, 2, -2, 3, -3, 4, 5, 6, 10, -10]) { const s = String(+correct + d); if (+s >= 0 && s !== correct && !out.includes(s)) out.push(s); if (out.length === 4) break; } return out; };
  const valid = (t, p, idx) => { try { const r = t.f(p, idx); let correct, wrong; if (r.correctStr !== undefined) { correct = r.correctStr; wrong = r.wrongStr; } else if (r.str !== undefined) { correct = String(r.str); wrong = pickOpts(correct, r.cands()); } else { correct = String(r.ans); wrong = pickOpts(correct, r.cands(r.ans)); } wrong = wrong.map(String); if (wrong.length !== 4 || new Set([correct, ...wrong]).size !== 5) return null; if (String(r.brute()) !== correct) return null; if (/NaN|undefined|Infinity/.test(r.q + correct + wrong.join('|'))) return null; return r.q; } catch (e) { return null; } };
  const TR = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37], [11, 60, 61], [28, 45, 53]];
  const PRIMES = [2, 3, 5, 7, 11, 13];
  const G = [
    r => [r.i(2, 9), r.i(1, 9), r.i(1, 8), r.i(2, 30)],
    r => [r.i(10, 75) * 20, r.p([5, 10, 15, 20, 25, 30, 40, 50]), r.p([5, 10, 15, 20, 25, 30, 40, 50])],
    r => { const [a, b] = r.p([[3, 4], [5, 12], [8, 15], [7, 24], [20, 21], [6, 8], [9, 12], [15, 20], [12, 16], [10, 24], [30, 40], [18, 24], [16, 30], [21, 28], [14, 48], [9, 40], [12, 35]]); const sw = r.i(0, 1); return [r.i(-9, 9), r.i(-9, 9), (r.i(0, 1) ? 1 : -1) * (sw ? b : a), (r.i(0, 1) ? 1 : -1) * (sw ? a : b)]; },
    r => { const m = r.i(2, 6), n = m + r.i(1, 6); return [r.i(-15, 25), r.p([-5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9, 11]), m, n, r.i(12, 30)]; },
    r => [r.i(2, 9), r.i(2, 9), r.i(2, 9)],
    r => { const n = r.i(8, 17); return [n, r.i(3, Math.min(9, n - 3)), r.i(0, 5)]; },
    r => { const n = r.i(3, 14), m = r.i(10, 80); return [n, m, m + r.p([-8, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 8, 10])]; },
    r => { const z = () => r.p([-7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8]); return [z(), z(), z(), z(), r.i(1, 10)]; },
    r => r.i(2, 100),
    r => [r.i(1, 12), r.i(1, 12), r.i(1, 6), r.i(1, 6), r.i(1, 6), r.i(1, 6)],
    r => { const [o, a, h] = r.p(TR), sw = r.i(0, 1); return [sw ? a : o, sw ? o : a, h, r.i(1, 9)]; },
    r => { const [a, b, h] = r.p(TR), k = h < 20 ? r.i(1, 5) : r.i(1, 3), sw = r.i(0, 1); return [h * k, (sw ? a : b) * k, (sw ? b : a) * k, r.i(0, 3)]; },
    r => [r.i(2, 20), r.i(20, 400), r.p([5, 7, 9, 11, 13, 15, 17, 6, 8, 10, 12, 14, 16])],
    r => { const n = r.i(2, 4), ps = PRIMES.slice().sort(() => r() - 0.5).slice(0, n).sort((x, y) => x - y); const f = ps.map(p => [p, r.i(1, 6)]); return pw(f) > 200000 ? null : f; },
    r => { const v = () => [r.i(-8, 12), r.i(-8, 12)], V = [v(), v(), v()]; const a2 = Math.abs(V[0][0] * (V[1][1] - V[2][1]) + V[1][0] * (V[2][1] - V[0][1]) + V[2][0] * (V[0][1] - V[1][1])); return a2 < 12 ? null : V; },
    r => { const a = r.i(-9, 8), b = a + r.i(3, 18); return [a, b]; },
    r => { const m = r.i(4, 9), n = r.i(3, 8); return [m, n, r.i(1, m - 1), r.i(1, n - 1)]; },
    r => { const md = r.p(['eq', 'eq', 'ge', 'le']); const s = md === 'eq' ? r.i(3, 18) : md === 'ge' ? r.i(5, 17) : r.i(4, 16); return [s, md, r.i(0, 3)]; },
    r => { const a = r.i(5, 40), b = r.i(5, 40), c = r.i(5, 40); const x = [a, b, c].sort((u, v) => u - v); if (x[0] + x[1] <= x[2]) return null; const s = (a + b + c) / 2, A2 = s * (s - a) * (s - b) * (s - c); if (Math.round(Math.sqrt(A2)) ** 2 !== Math.round(A2)) return null; if (Math.round(2 * Math.sqrt(A2) / s * 1e9) % 1e9 > 1) return null; return [a, b, c]; },
    r => { const s = new Set(); while (s.size < 3) s.add(r.i(2, 16)); return [r.i(60, 2000), ...s]; },
    r => r.i(4, 99),
    r => { const m = r.i(2, 9), c = r.i(3, 16); return [m, r.i(1, 20), c, r.i(1, 12)]; },
    r => { const a = r.i(3, 26), b = r.i(3, 26); const ds = []; for (let c = 2; c <= 25; c++) if ((a * b) % c === 0) ds.push(c); return [a, b, r.p(ds)]; },
    r => { const m = r.i(4, 12); return [r.i(m + 3, Math.min(3 * m - 1, 32)), m]; },
  ];
  if (G.length !== T.length) throw new Error('L4: generator count');
  T.forEach((t, qi) => {
    const seen = new Set(); t.P.forEach((p, i) => { const q = valid(t, p, i); if (q) seen.add(q); });
    const r = mkRng(4000 + qi * 77); r.i = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1)); r.p = a => a[Math.floor(r() * a.length)];
    let tries = 0, allowDup = false;
    while (t.P.length < 85) {
      if (++tries > 40000) { console.log('L4 Q' + (qi + 1) + ' text space exhausted at ' + t.P.length); if (allowDup) throw new Error('L4Q' + (qi + 1) + ': cannot extend'); allowDup = true; tries = 0; }
      const p = G[qi](r); if (!p) continue; const q = valid(t, p, t.P.length); if (!q) continue;
      if (seen.has(q) && !allowDup) continue; seen.add(q); t.P.push(p);
    }
  });
}

module.exports = T;
