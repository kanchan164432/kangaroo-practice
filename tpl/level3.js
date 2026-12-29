// Level 3 (Pathfinder, grades 7-8): 24 original templates, 12 param sets each.
const H = require('./helpers');
const { frac, num, fmt24, sup, C } = H;
const pos = a => a.filter(x => Number.isFinite(x) && x > 0);
const T = [
// 1 percentage discount
{ P: [[80, 25], [120, 30], [60, 15], [250, 12], [45, 20], [360, 35], [90, 10], [150, 40], [75, 60], [400, 15], [140, 25], [220, 45], [200, 35], [160, 15], [320, 30], [50, 44], [130, 20]],
  f: ([P, d]) => { const ans = P * (100 - d) / 100; return { q: `Lucia spots a backpack labelled €${P} at a market stall. The seller takes ${d}% off the label price. How many euros does Lucia pay?`, ans, cands: x => pos([P - d, P * d / 100, P + P * d / 100, x + 5, x - 5, x + 10, x - 10]), explain: `${d}% of ${P} is ${P * d / 100}, so the sale price is ${P} − ${P * d / 100} = ${ans}.`, brute: () => { let cents = P * 100; for (let i = 0; i < d; i++) cents -= P; return cents / 100; } }; } },
// 2 powers
{ P: [[2, 8], [3, 5], [5, 4], [4, 5], [6, 3], [10, 4], [7, 3], [2, 10], [3, 6], [9, 3], [8, 3], [5, 5], [4, 4], [6, 4], [3, 7], [5, 3], [11, 3]],
  f: ([b, n]) => { const ans = (b - 1) * Math.pow(b, n - 1); return { q: `Calculate ${b}${sup(n)} minus ${b}${sup(n - 1)}.`, ans, cands: x => pos([b, Math.pow(b, n - 1), Math.pow(b, n) - 1, Math.pow(b, n - 1) + (b - 1), x + b, x - b, Math.pow(b, n) - b]), explain: `${b}${sup(n)} − ${b}${sup(n - 1)} = ${b}${sup(n - 1)} × (${b} − 1) = ${Math.pow(b, n - 1)} × ${b - 1} = ${ans}.`, brute: () => { let a = 1, c = 1; for (let i = 1; i < n; i++) a *= b; c = a * b; return c - a; } }; } },
// 3 equation with fractions
{ P: [[12, 3, 4], [20, 4, 5], [30, 5, 6], [24, 3, 8], [18, 2, 9], [40, 5, 8], [36, 4, 9], [60, 3, 5], [42, 6, 7], [28, 4, 7], [45, 5, 9], [56, 7, 8], [48, 6, 8], [35, 5, 7], [72, 8, 9], [33, 3, 11], [66, 6, 11]],
  f: ([x, a, b]) => { const c = x / a + x / b; return { q: `A number x is divided by ${a}, and separately by ${b}. The two results add up to ${c}. Find the value of x.`, ans: x, cands: y => pos([c * a, c * b, c * (a + b), y + a, y - a, y + b, c]), explain: `Multiply by ${a * b}: ${b}x + ${a}x = ${c * a * b}, so ${a + b}x = ${c * a * b} and x = ${x}.`, brute: () => { for (let y = 1; y <= 500; y++) if (y * b + y * a === c * a * b) return y; } }; } },
// 4 mean after removal
{ P: [[5, 12, 3], [6, 20, 2], [4, 15, 5], [8, 9, 2], [7, 30, 4], [10, 11, 3], [5, 25, 6], [6, 14, 5], [9, 40, 3], [4, 18, 4], [8, 16, 5], [10, 22, 2], [12, 17, 2], [5, 35, 3], [9, 8, 4], [6, 13, 7], [11, 26, 3]],
  f: ([n, m2, t]) => { const m = m2 + t, v = m2 + n * t; return { q: `A teacher notes ${n} quiz scores whose average is ${m} points. One of the scores is ${v} points. What is the average of the remaining ${n - 1} scores?`, ans: m2, cands: x => pos([m, m - 1, x + 1, x - 1, v - m, x + 2, x - 2]), explain: `The total is ${n} × ${m} = ${n * m}. Without ${v} the total is ${n * m - v}, and ${n * m - v} ÷ ${n - 1} = ${m2}.`, brute: () => { for (let g = 1; g < 200; g++) if (g * (n - 1) + v === m * n) return g; } }; } },
// 5 rectangle from perimeter and ratio
{ P: [[4, 2], [5, 3], [3, 4], [6, 2], [7, 3], [2, 5], [8, 2], [5, 4], [9, 2], [6, 3], [4, 5], [10, 2], [11, 2], [6, 5], [3, 6], [12, 3], [5, 6]],
  f: ([w, k]) => { const per = 2 * w * (k + 1), ans = k * w * w; return { q: `A picture frame is a rectangle with a perimeter of ${per} cm, and its longer side is ${k} times as long as its shorter side. What area does the frame enclose, in cm²?`, ans, cands: x => pos([(per / 4) * (per / 4), w * w, per * w / 2, x + w, x - w, k * w, x + k]), explain: `Perimeter = 2(w + ${k}w) = ${2 * (k + 1)}w = ${per}, so w = ${w}, length ${k * w}, area ${k * w} × ${w} = ${ans}.`, brute: () => { for (let x = 1; x <= 200; x++) if (2 * (x + k * x) === per) return x * k * x; } }; } },
// 6 arithmetic sequence
{ P: [[7, 5, 20], [3, 4, 15], [10, 6, 12], [2, 9, 25], [15, 7, 10], [1, 11, 30], [20, 3, 18], [8, 8, 14], [5, 12, 16], [12, 5, 22], [4, 7, 40], [6, 13, 9], [9, 6, 17], [14, 4, 26], [2, 15, 21], [25, 8, 13], [11, 9, 35]],
  f: ([a, d, n]) => { const ans = a + (n - 1) * d; return { q: `Rosa lays tiles in rows: the first row has ${a} tiles, and each new row has ${d} more tiles than the row before it. How many tiles are in row ${n}?`, ans, cands: x => pos([x + d, x - d, a + n * d, a + (n + 1) * d, a * n, n * d, x + a]), explain: `Term ${n} is ${a} plus ${n - 1} steps of ${d}: ${a} + ${(n - 1) * d} = ${ans}.`, brute: () => { let t = a; for (let i = 2; i <= n; i++) t += d; return t; } }; } },
// 7 counting menus
{ P: [[3, 4, 2], [4, 5, 3], [2, 6, 3], [5, 3, 4], [3, 5, 2], [4, 4, 5], [6, 3, 2], [2, 7, 4], [5, 4, 3], [3, 6, 4], [4, 3, 6], [5, 5, 2], [6, 5, 3], [7, 3, 4], [2, 8, 5], [4, 7, 2], [3, 9, 3]],
  f: ([s, m, d]) => { const ans = s * m * (d + 1); return { q: `A food truck sells ${s} soups, ${m} sandwiches and ${d} cakes. An order is one soup and one sandwich, plus either one cake or no cake at all. How many different orders can be placed?`, ans, cands: x => pos([s * m * d, s + m + d, s * m * (d + 2), x + s * m, x - s * m, s * m, (s + m) * (d + 1)]), explain: `There are ${d + 1} dessert choices (${d} desserts or none), so ${s} × ${m} × ${d + 1} = ${ans}.`, brute: () => { let c = 0; for (let i = 0; i < s; i++) for (let j = 0; j < m; j++) for (let k = 0; k <= d; k++) c++; return c; } }; } },
// 8 clock time
{ P: [[22, 35, 3, 50], [9, 20, 2, 55], [14, 45, 4, 30], [18, 50, 6, 25], [7, 15, 5, 50], [11, 40, 3, 35], [20, 10, 5, 55], [13, 25, 2, 40], [16, 55, 4, 20], [5, 30, 7, 45], [23, 15, 1, 50], [10, 5, 6, 10], [6, 40, 2, 45], [15, 5, 3, 25], [19, 30, 4, 40], [8, 50, 1, 35], [12, 25, 5, 15]],
  f: ([h, m, dh, dm]) => { const st = h * 60 + m, du = dh * 60 + dm, ans = fmt24(st + du); return { q: `A ferry departs the harbour at ${fmt24(st)} and sails for ${dh} h ${dm} min. At what time does it dock?`, str: ans, cands: () => [10, -10, 60, -60, 20, 5, -20].map(d => fmt24(st + du + d)), explain: `${fmt24(st)} + ${dh} h gives ${fmt24(st + dh * 60)}, and a further ${dm} min gives ${ans}.`, brute: () => { let hh = h, mm = m; for (let i = 0; i < du; i++) { mm++; if (mm === 60) { mm = 0; hh = (hh + 1) % 24; } } return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); } }; } },
// 9 ratio with difference
{ P: [[3, 2, 12], [5, 3, 9], [4, 1, 15], [7, 4, 6], [5, 2, 8], [3, 1, 25], [8, 5, 7], [9, 4, 5], [6, 1, 11], [7, 3, 10], [5, 4, 13], [11, 7, 6], [6, 5, 14], [7, 2, 9], [4, 3, 22], [9, 5, 8], [8, 3, 12]],
  f: ([a, b, u]) => { const D = (a - b) * u, ans = (a + b) * u; return { q: `Cousins Kenji and Amara split some prize money in the ratio ${a} : ${b}. Kenji receives £${D} more than Amara. What is the total prize money, in pounds?`, ans, cands: x => pos([D * (a + b), D + u, a * u, D * a, x + u, x - u, D * (a + b) / (a - b) + (a - b)]), explain: `The difference of ${a - b} parts is £${D}, so one part is £${u}. The total is ${a + b} parts = £${ans}.`, brute: () => { for (let p = 1; p <= 200; p++) if (a * p - b * p === D) return a * p + b * p; } }; } },
// 10 meeting time
{ P: [[50, 70, 30], [40, 80, 45], [45, 75, 30], [60, 90, 40], [55, 65, 50], [48, 72, 25], [35, 85, 30], [30, 60, 40], [64, 56, 45], [42, 78, 35], [70, 80, 24], [54, 66, 30], [52, 68, 30], [66, 54, 40], [38, 72, 36], [45, 55, 24], [75, 45, 50]],
  f: ([v1, v2, mins]) => { const D = (v1 + v2) * mins / 60; if (!Number.isInteger(D)) throw new Error('Q10'); return { q: `Two stations are ${D} km apart on a straight track. Two trains set off at the same moment, heading towards each other at ${v1} km/h and ${v2} km/h. How many minutes pass before they meet?`, ans: mins, cands: x => pos([Math.round(D / v1 * 60), Math.round(D / v2 * 60), Math.round(D / ((v1 + v2) / 2) * 60) + 0, x + 5, x - 5, x + 10, x - 10, 60]), explain: `The cars close the gap at ${v1} + ${v2} = ${v1 + v2} km/h, so they need ${D} ÷ ${v1 + v2} h = ${mins} minutes.`, brute: () => { for (let t = 1; t <= 600; t++) if (v1 * t + v2 * t >= D * 60) return t; } }; } },
// 11 combined work
{ P: [[12, 6], [10, 15], [20, 30], [12, 24], [6, 3], [12, 4], [18, 9], [40, 60], [14, 35], [45, 90], [20, 5], [30, 45], [24, 8], [36, 12], [30, 20], [28, 21], [16, 48]],
  f: ([a, b]) => { const ans = a * b / (a + b); if (!Number.isInteger(ans)) throw new Error('Q11'); return { q: `Working alone, Yuki mows a large lawn in ${a} hours, and Omar needs ${b} hours for the same lawn. If they mow it together, each keeping a steady pace, how many hours does the job take?`, ans, cands: x => pos([(a + b) / 2, a + b, Math.abs(a - b), Math.min(a, b) - 1, x + 1, x - 1, x + 2]), explain: `In one hour they do 1/${a} + 1/${b} = ${a + b}/${a * b} of the fence, so they need ${a * b}/${a + b} = ${ans} hours.`, brute: () => { const total = a * b; let done = 0, h = 0; while (done < total) { done += b + a; h++; } return h; } }; } },
// 12 regular polygon from angle
{ P: [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72, 90],
  f: p => { const [n, v = 0] = Array.isArray(p) ? p : [p]; const X = 180 - 360 / n; const Q12 = [`A designer tiles a floor with a regular polygon whose inside corners each measure ${X}°. How many sides does the polygon have?`, `Every corner of a regular polygon forms an inside angle of ${X}°. Find how many sides the shape has.`, `All the inside angles of a regular polygon equal ${X}°. How many vertices does it have?`, `A regular shape has ${X}° at each of its interior corners. How many edges does it have?`, `Inside a regular polygon, every angle is ${X}°. State the number of sides.`]; return { q: Q12[v % 5], ans: n, cands: x => pos([x + 1, x - 1, x + 2, x - 2, 360 / (180 - X) + 0 === x ? x + 3 : Math.round(X / 10), x + 4]), explain: `Each exterior angle is 180° − ${X}° = ${180 - X}°, and 360° ÷ ${180 - X}° = ${n}.`, brute: () => { for (let s = 3; s <= 200; s++) if ((s - 2) * 180 === X * s) return s; } }; } },
// 13 primes in a range
{ P: [[10, 30], [20, 50], [30, 60], [40, 80], [50, 90], [60, 100], [70, 110], [80, 120], [90, 130], [100, 140], [110, 150], [120, 160], [130, 170], [140, 180], [150, 190], [25, 65], [35, 75]],
  f: ([a, b]) => { const isP = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; }; let ans = 0; for (let n = a + 1; n < b; n++) if (isP(n)) ans++; return { q: `Write down every prime number greater than ${a} and less than ${b}. How many have you written?`, ans, cands: x => pos([x + 1, x - 1, x + 2, x - 2, x + 3, Math.round((b - a) / 2) - 1]), explain: `Checking each number from ${a + 1} to ${b - 1} for factors leaves exactly ${ans} primes.`, brute: () => { let c = 0; for (let n = a + 1; n < b; n++) { let k = 0; for (let d = 1; d <= n; d++) if (n % d === 0) k++; if (k === 2) c++; } return c; } }; } },
// 14 probability without replacement
{ P: [[3, 4, 5], [4, 3, 5], [5, 3, 4], [2, 5, 5], [6, 4, 2], [3, 6, 3], [4, 4, 4], [5, 5, 2], [7, 3, 2], [3, 5, 4], [6, 2, 4], [2, 3, 7], [4, 2, 6], [3, 7, 2], [5, 6, 3], [6, 5, 4], [2, 4, 6]],
  f: ([r, b, g]) => { const n = r + b + g; return { q: `A pouch contains ${r} red, ${b} blue and ${g} green beads. Without looking, Sven draws one bead, keeps it aside, and then draws a second bead. What is the probability that both beads are red?`, str: frac(r * (r - 1), n * (n - 1)), cands: () => [frac(r * r, n * n), frac(r, n), frac(r * (r - 1), n * n), frac(r - 1, n - 1), frac(2 * r, n * n), frac(r * (r - 1), n * (n + 1)), frac(r * (r + 1), n * (n + 1))], explain: `The first is red with probability ${r}/${n}, then the second with ${r - 1}/${n - 1}, giving ${frac(r * (r - 1), n * (n - 1))}.`, brute: () => { const bag = []; for (let i = 0; i < r; i++) bag.push(1); for (let i = 0; i < b + g; i++) bag.push(0); let good = 0, all = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) { all++; if (bag[i] && bag[j]) good++; } return frac(good, all); } }; } },
// 15 reverse percentage
{ P: [[200, 20], [150, 40], [80, 25], [250, 12], [60, 35], [120, 15], [400, 8], [90, 10], [350, 20], [75, 60], [160, 45], [220, 5], [300, 15], [180, 25], [500, 12], [140, 30], [240, 35]],
  f: ([o, x]) => { const Y = o * (100 + x) / 100; if (!Number.isInteger(Y)) throw new Error('Q15'); return { q: `A skateboard now costs £${Y}, after its price went up by ${x}%. What was the price before the increase, in pounds?`, ans: o, cands: y => pos([Y - x, Math.round(Y * (100 - x) / 100), Y - Math.round(Y * x / 100), y + 10, y - 10, y + x, y - 5]), explain: `The new price is ${100 + x}% of the old one, so the old price is ${Y} ÷ ${(100 + x) / 100} = ${o}.`, brute: () => { for (let c = 1; c <= 3000; c++) if (c * (100 + x) === Y * 100) return c; } }; } },
// 16 Pythagoras ladder
{ P: [[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [7, 24, 25], [10, 24, 26], [20, 21, 29], [18, 24, 30], [24, 32, 40], [21, 28, 35], [9, 40, 41], [11, 60, 61], [16, 30, 34], [28, 45, 53], [27, 36, 45]],
  f: ([a, b, c, v = 0]) => ({ q: [`A firefighter props a ${c} m ladder against a vertical building on level ground, with the base of the ladder ${a} m from the wall. At what height does the ladder touch the wall, in metres?`, `A zip line ${c} m long is pulled taut from the top of a vertical tower to a stake in level ground ${a} m from the tower's base. How tall is the tower, in metres?`, `A tent pole stands vertically. A ${c} m guy rope joins its top to a peg in flat ground ${a} m from the pole's foot. How tall is the pole, in metres?`, `A ${c} m support wire joins the top of a vertical lamp post to the ground ${a} m away from its base. How high is the lamp post, in metres?`, `A ${c} m ramp board touches the top edge of a vertical loading platform, with its lower end on level ground ${a} m from the platform's foot. How high is the platform, in metres?`][v % 5], ans: b, cands: x => pos([c - a, c + a, x + 1, x - 1, x + 2, a + 2, Math.round((c + a) / 2)]), explain: `By Pythagoras the height is √(${c}² − ${a}²) = √${c * c - a * a} = ${b}.`, brute: () => { for (let h = 1; h <= 100; h++) if (h * h + a * a === c * c) return h; } }) },
// 17 digit sum
{ P: [4, 6, 7, 9, 10, 12, 14, 15, 17, 19, 21, 22, 5, 8, 11, 13, 16],
  f: p => { const [S, v = 0] = Array.isArray(p) ? p : [p]; let ans = 0; for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) { const c = S - a - b; if (c >= 0 && c <= 9) ans++; } const Q17 = [`A lock uses a three-digit code from 100 to 999. How many codes have digits that total ${S}?`, `Among all integers from 100 to 999, how many give ${S} when their three digits are added?`, `Mei writes down every three-digit number whose digits sum to ${S}. How many numbers does she write?`, `How many whole numbers between 99 and 1000 have digits that total ${S}?`, `Count the three-digit numbers whose hundreds, tens and units digits together make ${S}.`]; return { q: Q17[v % 5], ans, cands: x => pos([x + 1, x - 1, x + 3, x - 3, x + 6, x + 10, x - 6]), explain: `Choose the hundreds digit (1-9) and tens digit (0-9); the units digit is then fixed and must lie between 0 and 9. Counting valid pairs gives ${ans}.`, brute: () => { let c = 0; for (let n = 100; n <= 999; n++) if (String(n).split('').reduce((s, d) => s + +d, 0) === S) c++; return c; } }; } },
// 18 units digit of a power
{ P: [[7, 2023], [3, 2024], [2, 1999], [8, 2025], [13, 57], [9, 101], [4, 77], [17, 2026], [19, 150], [12, 89], [23, 333], [14, 62], [3, 2029], [8, 1997], [13, 2031], [2, 2035], [9, 2028]],
  f: ([a, n]) => { const u = a % 10, cyc = []; let v = u; do { cyc.push(v); v = (v * u) % 10; } while (v !== cyc[0] && cyc.length < 10); const ans = cyc[(n - 1) % cyc.length]; return { q: `Find the last digit of ${a}${sup(n)} when it is written out in full.`, ans, cands: x => [u, n % 10, (a + n) % 10, (a * n) % 10, (x + 1) % 10, (x + 2) % 10, (x + 5) % 10, (x + 9) % 10], explain: `The units digits of the powers of ${a} repeat in a cycle ${cyc.join(', ')}, and the ${n}th power falls at position ${(n - 1) % cyc.length + 1} of that cycle: ${ans}.`, brute: () => { let r = 1; for (let i = 0; i < n; i++) r = (r * a) % 10; return r; } }; } },
// 19 consecutive-integer sums
{ P: [15, 21, 27, 30, 45, 36, 48, 63, 75, 90, 99, 105, 33, 50, 54, 81, 117],
  f: N => { let od = 0; for (let d = 1; d <= N; d += 2) if (N % d === 0) od++; const ans = od - 1; return { q: `Dev wants to write ${N} as the total of a run of two or more consecutive positive whole numbers. How many different runs work?`, ans, cands: x => pos([x + 1, x - 1, x + 2, x - 2, od + 1, H.divisors(N).length - 1, x + 3]), explain: `Such sums correspond to the odd divisors of ${N} other than 1. ${N} has ${od} odd divisors, so there are ${ans} ways.`, brute: () => { let c = 0; for (let s = 1; s < N; s++) { let t = 0; for (let e = s; t < N; e++) { t += e; if (t === N && e > s) c++; } } return c; } }; } },
// 20 ages
{ P: [[3, 10, 4], [4, 8, 5], [3, 12, 6], [5, 6, 7], [4, 11, 3], [3, 9, 5], [6, 5, 8], [4, 14, 2], [5, 9, 4], [3, 15, 3], [7, 6, 5], [4, 7, 9], [3, 13, 4], [4, 9, 6], [5, 11, 3], [6, 7, 4], [3, 18, 2]],
  f: ([m, a, d]) => { const T = (m + 1) * a + 2 * d; return { q: `Marta is ${m} times as old as her son. After ${d} more years their two ages will add up to ${T}. How old is her son at present?`, ans: a, cands: x => pos([Math.round(T / (m + 1)), Math.round(T / (m + 2)), x + d, x - d, x + 1, x - 1, x + 2]), explain: `Now the ages are a and ${m}a. In ${d} years they sum to ${m + 1}a + ${2 * d} = ${T}, so ${m + 1}a = ${T - 2 * d} and a = ${a}.`, brute: () => { for (let x = 1; x <= 100; x++) if ((m * x + d) + (x + d) === T) return x; } }; } },
// 21 box volume from face areas
{ P: [[2, 3, 4], [3, 4, 5], [2, 5, 6], [4, 5, 6], [3, 5, 7], [2, 6, 9], [3, 6, 8], [4, 6, 7], [5, 6, 8], [2, 7, 10], [3, 8, 9], [4, 7, 9], [3, 7, 8], [4, 5, 9], [2, 9, 10], [5, 7, 8], [3, 5, 11]],
  f: ([a, b, c]) => { const A = a * b, B = b * c, Cc = c * a, ans = a * b * c; return { q: `A cuboid-shaped crate has three faces meeting at one corner with areas ${A} cm², ${B} cm² and ${Cc} cm². How many cm³ of space does the crate hold?`, ans, cands: x => pos([A + B + Cc, x + a, x - b, x + c, x + 2 * a, x - 2, Math.round(Math.cbrt(A * B * Cc))]), explain: `If the edges are x, y, z then (xyz)² = ${A} × ${B} × ${Cc} = ${A * B * Cc}, so the volume is ${ans}.`, brute: () => { for (let x = 1; x <= 12; x++) for (let y = 1; y <= 12; y++) for (let z = 1; z <= 12; z++) if (x * y === A && y * z === B && z * x === Cc) return x * y * z; } }; } },
// 22 angle bisectors
{ P: [40, 50, 56, 64, 70, 76, 84, 90, 96, 104, 110, 120, 44, 58, 72, 86, 100],
  f: p => { const [a, v = 0] = Array.isArray(p) ? p : [p]; const ans = 90 + a / 2; return { q: [`In triangle PQR the angle at P is ${a}°. The bisectors of the angles at Q and R meet at point O. What is the size of angle QOR?`, `Triangle PQR has angle QPR = ${a}°. Angles PQR and PRQ are each cut exactly in half, and the two cutting lines cross at O. Find angle QOR.`, `Let angle P of triangle PQR be ${a}°. The internal bisectors of angles Q and R intersect at O. How many degrees is angle QOR?`, `In triangle PQR, angle P equals ${a}°. The bisector from Q and the bisector from R meet at O. What does angle QOR equal?`, `Angle P of triangle PQR measures ${a}°, and the angle bisectors from Q and R meet inside the triangle at O. Determine angle QOR.`][v % 5], str: `${ans}°`, cands: () => [90 - a / 2, 180 - a, 90 + a, a / 2, 180 - a / 2, a + 90 - 10, 180 - a - 10].map(x => `${x}°`), explain: `Angles Q and R add up to ${180 - a}°, so half of each adds to ${(180 - a) / 2}°. In triangle QOR, angle QOR = 180° − ${(180 - a) / 2}° = ${ans}°.`, brute: () => { const B = 30, Cc = 150 - a; return `${180 - B / 2 - Cc / 2}°`; } }; } },
// 23 mixture ratio
{ P: [[3, 2, 5, 4], [2, 1, 3, 7], [4, 3, 5, 5], [5, 2, 4, 3], [3, 4, 7, 5], [1, 2, 5, 6], [5, 3, 8, 4], [2, 3, 4, 9], [7, 2, 5, 3], [3, 1, 4, 8], [4, 5, 9, 3], [2, 1, 4, 5], [3, 2, 6, 5], [4, 1, 3, 6], [5, 3, 7, 2], [2, 3, 5, 8], [3, 5, 8, 4]],
  f: ([a, b, c, u]) => { const M = a * u, ans = (c - b) * u; return { q: `A pot holds blue and white paint in the ratio ${a} : ${b}, and it contains ${M} litres of blue. How many litres of white paint must be stirred in so that the blue-to-white ratio becomes ${a} : ${c}?`, ans, cands: x => pos([c - b, M, b * u, c * u, x + u, x - u, (c - b) * a]), explain: `One part is ${u} litres. White paint must grow from ${b} parts to ${c} parts, so add ${c - b} parts = ${ans} litres.`, brute: () => { for (let w = 0; w <= 500; w++) if ((b * u + w) * a === c * M) return w; } }; } },
// 24 triangles in a polygon with no polygon side
{ P: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23],
  f: p => { const [n, v = 0] = Array.isArray(p) ? p : [p]; const ans = n * (n - 4) * (n - 5) / 6; const Q24 = [`Choose any three corners of a regular ${n}-sided polygon and join them up. For how many of these triangles is none of the three sides also a side of the polygon?`, `The corners of a regular ${n}-gon are each marked with a peg. A triangle is made from three pegs. How many triangles use no edge of the ${n}-gon as one of their sides?`, `Of all the triangles whose vertices are corners of a regular ${n}-sided polygon, how many have every side running across the inside, so that none lies on the polygon's boundary?`, `In how many ways can three corners of a regular ${n}-gon be picked so that no two of them are next to each other?`, `A regular ${n}-gon has a bead on each corner. Three beads are chosen to form a triangle. How many triangles have no side along the boundary of the ${n}-gon?`]; return { q: Q24[v % 5], ans, cands: x => pos([C(n, 3), n * (n - 4), C(n, 3) - n, C(n, 3) - n * (n - 4), x + n, x - n, x + 1]), explain: `Of the ${C(n, 3)} triangles, ${n * (n - 4)} use exactly one polygon side and ${n} use two, so ${C(n, 3)} − ${n * (n - 4)} − ${n} = ${ans}.`, brute: () => { let c = 0; const adj = (i, j) => (i + 1) % n === j || (j + 1) % n === i; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) if (!adj(i, j) && !adj(j, k) && !adj(i, k)) c++; return c; } }; } },
];

// ---- Extension: 68 generated param sets per template (4 practice sets for each of the 17 papers) ----
// Layout: for paper k (1..17) and practice set s (1..4) the set is P[17 + (k-1)*4 + (s-1)]. Deterministic (seeded PRNG).
const NP3 = 17, NS3 = 4;
const mk = seed => { let a = seed >>> 0; const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; const int = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1)); return { int, step: (lo, hi, st) => lo + st * int(0, Math.floor((hi - lo) / st)), pick: arr => arr[int(0, arr.length - 1)], rnd }; };
const TRIPLES = []; for (let a = 3; a <= 100; a++) for (let b = a + 1; b <= 100; b++) { const c = Math.round(Math.sqrt(a * a + b * b)); if (c <= 100 && c * c === a * a + b * b) TRIPLES.push([a, b, c]); }
const POLY = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72, 90, 120, 180];
const WORK = []; for (let a = 3; a <= 120; a++) for (let b = 3; b <= 120; b++) if (a !== b && (a * b) % (a + b) === 0) WORK.push([a, b]);
const isPow2 = n => (n & (n - 1)) === 0;
// G[i](r, s) returns a candidate param set for template i (s = practice set 1..4, used for wording variants); K[i](p) lists the numbers that must differ inside one group.
const G = [
  r => [r.step(40, 500, 5), r.int(5, 60)],
  r => [r.int(2, 25), r.int(3, 14)],
  r => { const a = r.int(2, 12), b = r.int(2, 12); return [H.lcm(a, b) * r.int(1, 6), a, b]; },
  r => [r.int(4, 12), r.int(8, 45), r.int(2, 7)],
  r => [r.int(2, 30), r.int(2, 9)],
  r => [r.int(1, 30), r.int(3, 16), r.int(9, 45)],
  r => [r.int(2, 9), r.int(3, 12), r.int(2, 8)],
  r => [r.int(0, 23), r.step(0, 55, 5), r.int(1, 7), r.step(5, 55, 5)],
  r => [r.int(3, 12), r.int(1, 11), r.int(5, 30)],
  r => [r.step(30, 90, 2), r.step(30, 90, 2), r.int(20, 60)],
  r => r.pick(WORK),
  (r, s) => [r.pick(POLY), s],
  r => { const a = r.step(10, 200, 5); return [a, a + r.step(20, 70, 5)]; },
  r => [r.int(2, 7), r.int(2, 7), r.int(2, 7)],
  r => [r.step(40, 600, 10), r.int(5, 60)],
  (r, s) => { const t = r.pick(TRIPLES); return r.rnd() < 0.5 ? [t[0], t[1], t[2], s] : [t[1], t[0], t[2], s]; },
  (r, s) => [r.int(3, 27), s],
  r => [r.int(2, 29), r.int(40, 2100)],
  r => r.int(9, 210),
  r => [r.int(2, 7), r.int(5, 20), r.int(2, 9)],
  r => { const a = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; const o = []; while (o.length < 3) { const x = r.pick(a); if (!o.includes(x)) o.push(x); } return o; },
  (r, s) => [r.step(24, 148, 2), s],
  r => [r.int(1, 9), r.int(1, 9), r.int(2, 9), r.int(2, 10)],
  (r, s) => [r.int(7, 40), s],
];
const OK = [
  p => (p[0] * (100 - p[1])) % 100 === 0,
  p => Math.pow(p[0], p[1]) <= 100000000 && p[0] > 1,
  p => p[1] !== p[2] && p[0] <= 150,
  p => true, p => true, p => true, p => true, p => true,
  p => p[0] > p[1],
  p => p[0] !== p[1] && (p[0] + p[1]) * p[2] % 60 === 0,
  p => p[0] !== p[1] && (p[0] * p[1]) % (p[0] + p[1]) === 0,
  p => true, p => true, p => true,
  p => (p[0] * (100 + p[1])) % 100 === 0,
  p => true, p => true,
  p => p[0] % 10 !== 0,
  p => !isPow2(p),
  p => true, p => true, p => true,
  p => p[2] > p[1],
  p => true,
];
const K = T.map(() => p => (Array.isArray(p) ? p : [p]));
K[11] = p => [p[0]]; K[16] = p => [p[0]]; K[23] = p => [p[0]]; K[15] = p => [p[0], p[2]]; K[21] = p => [p[0]];
// Returns the question text if the param set builds a valid question (5 distinct options, one correct, brute agrees, enough candidate distractors), else null.
const check = (t, p) => { try {
  const x = t.f(p); let correct, wrong;
  if (x.correctStr !== undefined) { correct = x.correctStr; wrong = x.wrongStr.map(String); }
  else if (x.str !== undefined) { correct = String(x.str); wrong = x.cands().map(String); }
  else { correct = String(x.ans); wrong = x.cands(x.ans).map(String); }
  wrong = [...new Set(wrong.filter(w => w !== correct && w !== 'NaN' && w !== 'undefined'))];
  if (wrong.length < 4 || String(x.brute()) !== correct || /NaN|undefined|Infinity/.test(x.q + correct)) return null;
  return x.q; } catch (e) { return null; } };
const stats3 = { loose: 0 };
T.forEach((t, i) => {
  const r = mk(7919 * (i + 1) + 31), orig = t.P.slice(0, NP3), seen = new Set(orig.map(p => check(t, p)));
  const gen = [];
  for (let k = 0; k < NP3; k++) {
    const group = [orig[k]];
    for (let s = 1; s <= NS3; s++) {
      let best = null;
      for (let tries = 0; tries < 20000 && !best; tries++) {
        const p = G[i](r, s); if (!OK[i](p)) continue; const q = check(t, p); if (!q || seen.has(q)) continue;
        const kp = K[i](p), strict = tries < 6000;
        const ok = group.every(g => { const kg = K[i](g); const diff = kp.filter((v, j) => v !== kg[j]).length; return strict ? diff === kp.length : diff >= Math.min(2, kp.length); });
        if (ok) { best = p; if (!strict) stats3.loose++; seen.add(q); }
      }
      if (!best) throw new Error('level3 Q' + (i + 1) + ': could not generate practice set ' + s + ' for paper ' + (k + 1));
      group.push(best); gen.push(best);
    }
  }
  t.P = orig.concat(gen);
});
module.exports = T;
