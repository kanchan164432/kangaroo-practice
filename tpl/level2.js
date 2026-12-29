// Level 2 (Challenger, grades 5-6): 24 original templates x 17 param sets.
const H = require('./helpers');
const { NAMES, pad, C, lcm } = H;
const ints = a => a.filter(x => Number.isInteger(x) && x >= 0);
const things = ['water tank', 'paddling pool', 'fuel can', 'juice jug', 'bath', 'rain barrel'];

const T = [
  // 1 fraction of a container still empty
  { P: [[48, 3, 8], [60, 2, 5], [72, 5, 9], [84, 3, 7], [90, 4, 5], [56, 3, 4], [64, 5, 8], [45, 2, 9], [80, 7, 10], [96, 5, 6], [70, 3, 5], [100, 3, 20], [63,4,9],[88,3,8],[54,5,6],[120,7,8],[42,5,7]],
    f: ([N, a, b], k) => { const u = N / b, ans = N - u * a; return { q: `A ${things[k % 6]} can hold ${N} litres and is currently ${a}/${b} full. How many litres still have to be added before it is full to the brim?`, ans, cands: x => ints([u * a, u, x + u, x - u, N - u, x + 2, x - 2]), explain: `One ${b}th is ${u} litres, so it holds ${u * a} litres now. ${N} - ${u * a} = ${ans}.`, brute: () => { let left = N; for (let i = 0; i < a; i++) left -= u; return left; } }; } },
  // 2 percentage discount
  { P: [[80, 25], [120, 30], [60, 15], [250, 20], [140, 35], [90, 10], [200, 45], [160, 25], [75, 20], [48, 25], [130, 40], [350, 12], [180,15],[240,35],[110,20],[64,25],[150,12]],
    f: ([P, d], k) => { const ans = P * (100 - d) / 100; return { q: `At the market, ${NAMES[k % 12]} spots a coat with a price tag of $${P}. A sign says everything is reduced by ${d}%. How much will ${NAMES[k % 12]} pay?`, str: `$${ans}`, cands: () => [P * d / 100, P - d, P + P * d / 100, ans + 5, ans - 5, ans + 10, P * (100 - d) / 10].map(x => `$${H.num(x)}`), explain: `${d}% of $${P} is $${P * d / 100}, and $${P} - $${P * d / 100} = $${ans}.`, brute: () => { let cents = 0; for (let i = 0; i < 100 - d; i++) cents += P; return `$${cents / 100}`; } }; } },
  // 3 ratio sharing
  { P: [[2, 3, 40], [3, 5, 64], [4, 5, 72], [2, 7, 45], [3, 4, 56], [5, 6, 88], [1, 4, 35], [3, 7, 80], [2, 5, 63], [4, 7, 66], [5, 3, 48], [7, 5, 96], [3,2,50],[5,2,84],[4,3,91],[2,9,66],[6,5,77]],
    f: ([m, n, T], k) => { const A = NAMES[k % 12], B = NAMES[(k + 5) % 12], u = T / (m + n), ans = n * u; return { q: `${A} and ${B} divide a collection of ${T} stickers so that their shares are in the ratio ${m} : ${n}, in that order. How many stickers end up with ${B}?`, ans, cands: x => ints([m * u, u, T / 2, x + u, x - u, x + 2, x - 2]), explain: `There are ${m + n} equal parts, each ${u} stickers. ${B} gets ${n} parts = ${ans}.`, brute: () => { for (let x = 1; x <= T; x++) if (m * x + n * x === T) return n * x; } }; } },
  // 4 perimeter equality
  { P: [[8, 5], [12, 7], [10, 4], [15, 9], [9, 5], [14, 6], [20, 12], [11, 3], [13, 8], [18, 10], [7, 2], [16, 9], [17,9],[19,11],[22,13],[6,3],[25,14]],
    f: ([s, w]) => { const ans = 2 * s - w; return { q: `A piece of wire is bent into a square with side ${s} cm. The same wire is re-bent into a rectangle that is ${w} cm wide. How long, in cm, is the rectangle?`, ans, cands: x => [s, 2 * s, x + w, s + w, x + 2, x - 2, s - w], explain: `The square's perimeter is ${4 * s} cm, so length + width = ${2 * s}. Length = ${2 * s} - ${w} = ${ans} cm.`, brute: () => { for (let L = 1; L < 4 * s; L++) if (2 * (L + w) === 4 * s) return L; } }; } },
  // 5 elapsed time over a clock
  { P: [[8, 50, 11, 20], [13, 35, 16, 10], [7, 40, 10, 5], [10, 25, 14, 10], [15, 50, 18, 35], [21, 30, 0, 45], [11, 55, 15, 20], [16, 20, 19, 50], [9, 15, 12, 5], [23, 20, 2, 35], [6, 55, 9, 10], [14, 45, 18, 15], [7,15,9,50],[12,40,15,55],[18,25,21,10],[22,50,1,30],[5,45,8,20]],
    f: ([h1, m1, h2, m2]) => { const t1 = h1 * 60 + m1, t2 = h2 * 60 + m2, d = (t2 - t1 + 1440) % 1440, s = v => `${Math.floor(v / 60)} h ${pad(v % 60)} min`; return { q: `A coach leaves the station at ${pad(h1)}:${pad(m1)} and reaches its destination at ${pad(h2)}:${pad(m2)} (the following day, if the arrival time is earlier than the departure time). How long is the trip?`, str: s(d), cands: () => [d + 10, d - 10, d + 60, d - 60, d + 40, d - 40].map(s), explain: `From ${pad(h1)}:${pad(m1)} to ${pad(h2)}:${pad(m2)} is ${d} minutes, which is ${s(d)}.`, brute: () => { let t = t1, n = 0; while (t % 1440 !== t2) { t++; n++; } return s(n); } }; } },
  // 6 average, missing score
  { P: [[70, 76], [80, 81], [65, 70], [90, 88], [72, 75], [60, 64], [85, 87], [78, 80], [55, 62], [92, 93], [68, 72], [75, 77], [82,84],[66,69],[74,78],[58,60],[88,90]],
    f: ([A, B], k) => { const ans = 5 * B - 4 * A; return { q: `After four quizzes, ${NAMES[k % 12]} has a mean score of ${A}. Once a fifth quiz is added, the mean becomes ${B}. What did ${NAMES[k % 12]} score on the fifth quiz?`, ans, cands: x => [B, A, x + 5, x - 5, x + 4, x - 4, B + (B - A)], explain: `Five tests total 5 × ${B} = ${5 * B}; four tests total 4 × ${A} = ${4 * A}. The difference is ${ans}.`, brute: () => { for (let x = 0; x <= 200; x++) if ((4 * A + x) / 5 === B) return x; } }; } },
  // 7 think of a number
  { P: [[6, 4, 8], [9, 3, 7], [11, 5, 12], [8, 6, 10], [13, 3, 9], [7, 8, 15], [14, 4, 6], [10, 7, 13], [12, 5, 4], [15, 2, 11], [9, 9, 20], [16, 3, 5], [17,3,10],[8,9,14],[19,4,6],[21,2,17],[12,6,9]],
    f: ([n, m, s], k) => { const sub = k % 2 === 0, r = sub ? m * n - s : m * n + s; return { q: `${NAMES[k % 12]} picks a secret number. First it is multiplied by ${m}, then ${s} is ${sub ? 'taken away' : 'added on'}, and the answer is ${r}. What was the secret number?`, ans: n, cands: x => ints([r / m, r - s, r + s, sub ? (r - s) / m : (r + s) / m, x + 1, x - 1, x + 2]), explain: `Undo the steps: ${r} ${sub ? '+' : '-'} ${s} = ${m * n}, and ${m * n} ÷ ${m} = ${n}.`, brute: () => { for (let x = 0; x < 1000; x++) if (m * x + (sub ? -s : s) === r) return x; } }; } },
  // 8 queue position
  { P: [[5, 8], [3, 12], [9, 6], [7, 7], [11, 4], [6, 10], [8, 13], [4, 15], [12, 9], [10, 10], [14, 5], [2, 17], [13,9],[6,14],[16,7],[3,19],[9,11]],
    f: ([p, q], k) => { const ans = p + q - 1; return { q: `${NAMES[k % 12]} waits in a line for the cinema. Counting from the first person, ${NAMES[k % 12]} is in place ${p}; counting from the last person, in place ${q}. How many people are in the line altogether?`, ans, cands: x => [p + q, x - 1, p + q + 1, Math.abs(p - q), p * q, x + 2].filter(v => v > 0), explain: `${NAMES[k % 12]} is counted from both ends, so add ${p} + ${q} and subtract 1 for ${NAMES[k % 12]}: ${ans}.`, brute: () => { for (let n = 1; n < 100; n++) if (n - p + 1 === q) return n; } }; } },
  // 9 speed, minutes
  { P: [[30, 40], [24, 36], [18, 12], [35, 42], [50, 40], [27, 54], [28, 21], [56, 48], [20, 24], [32, 48], [65, 26], [51, 34], [45,36],[42,28],[26,39],[55,44],[38,57]],
    f: ([d, v], k) => { const who = ['cyclist', 'bus', 'runner', 'tractor'][k % 4], ans = d * 60 / v; return { q: `A ${who} moves along at a constant ${v} km/h. How long, in minutes, will a trip of ${d} km take?`, ans, cands: x => ints([d * 60 / v * 2, d / v, d - v, x + 10, x - 10, x + 5, x - 5, d * v / 60]), explain: `${d} ÷ ${v} hours = ${d}/${v} h, and ${d}/${v} × 60 = ${ans} minutes.`, brute: () => { let m = 0; while (m * v < 60 * d) m++; return m; } }; } },
  // 10 multiples of a or b
  { P: [[60, 4, 6], [100, 6, 8], [90, 5, 6], [120, 9, 12], [75, 4, 10], [150, 8, 12], [200, 15, 25], [80, 6, 9], [140, 6, 10], [180, 12, 15], [99, 6, 15], [250, 20, 30], [300,14,21],[130,6,15],[110,8,10],[160,12,18],[210,14,20]],
    f: ([N, a, b]) => { const L = lcm(a, b), ans = Math.floor(N / a) + Math.floor(N / b) - Math.floor(N / L); return { q: `Among the whole numbers 1 up to ${N}, how many are multiples of ${a}, of ${b}, or of both?`, ans, cands: x => [Math.floor(N / a) + Math.floor(N / b), Math.floor(N / L), x - Math.floor(N / L), x + 1, x - 1, Math.floor(N / a)], explain: `Multiples of ${a}: ${Math.floor(N / a)}; of ${b}: ${Math.floor(N / b)}; of both (multiples of ${L}): ${Math.floor(N / L)}. ${Math.floor(N / a)} + ${Math.floor(N / b)} - ${Math.floor(N / L)} = ${ans}.`, brute: () => { let n = 0; for (let i = 1; i <= N; i++) if (i % a === 0 || i % b === 0) n++; return n; } }; } },
  // 11 nth term of arithmetic sequence
  { P: [[5, 3, 20], [7, 4, 15], [2, 5, 30], [10, 6, 12], [3, 7, 25], [4, 9, 18], [1, 8, 40], [20, 5, 17], [6, 11, 14], [9, 2, 50], [12, 13, 11], [15, 4, 33], [8,6,22],[11,9,16],[3,12,27],[14,7,19],[25,3,45]],
    f: ([a, d, n]) => { const ans = a + (n - 1) * d; return { q: `Here is a pattern: ${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, ... Every number is the same amount bigger than the one before it. Which number stands in position ${n}?`, ans, cands: x => [a + n * d, n * d, x - d, x + d, a + (n - 2) * d, x + 1, x - 1], explain: `The step is ${d}. Number ${n} is ${a} + ${n - 1} × ${d} = ${ans}.`, brute: () => { let t = a; for (let i = 1; i < n; i++) t += d; return t; } }; } },
  // 12 handshakes
  { P: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 17, 19, 20, 21, 22],
    f: n => { const ans = n * (n - 1) / 2; return { q: `At a small party, ${n} guests greet one another, and every pair of guests shake hands once. How many handshakes take place in total?`, ans, cands: x => [n * (n - 1), x + n, n * n / 2, n, x - 1, x + 1, x - n], explain: `Each of ${n} people shakes ${n - 1} hands, but each handshake is counted twice: ${n} × ${n - 1} ÷ 2 = ${ans}.`, brute: () => { let c = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) c++; return c; } }; } },
  // 13 outfits with optional hat
  { P: [[3, 4, 2], [4, 3, 3], [5, 2, 2], [3, 5, 3], [6, 3, 2], [4, 4, 2], [5, 3, 3], [2, 6, 4], [7, 2, 3], [3, 3, 4], [4, 5, 2], [6, 2, 5], [5,4,3],[7,3,2],[4,6,3],[3,7,5],[8,3,4]],
    f: ([s, t, h]) => { const ans = s * t * (h + 1); return { q: `Omar owns ${s} T-shirts, ${t} pairs of shorts and ${h} caps. He dresses by choosing one T-shirt and one pair of shorts, and he may add a cap or go bare-headed (never two caps). How many different looks can he put together?`, ans, cands: x => [s * t * h, s + t + h, s * t + h, s * t * (h + 2), x + s, x - s, s * t], explain: `Cap choices: ${h} caps or no cap = ${h + 1}. Outfits: ${s} × ${t} × ${h + 1} = ${ans}.`, brute: () => { let c = 0; for (let i = 0; i < s; i++) for (let j = 0; j < t; j++) for (let g = 0; g <= h; g++) c++; return c; } }; } },
  // 14 ages, difference and sum
  { P: [[4, 28], [6, 30], [8, 44], [3, 31], [10, 50], [5, 37], [7, 41], [12, 52], [9, 47], [2, 40], [11, 55], [14, 60], [13,57],[16,66],[6,48],[15,75],[20,84]],
    f: ([x, S], k) => { const A = NAMES[k % 12], B = NAMES[(k + 4) % 12], ans = (S + x) / 2; return { q: `The ages of ${A} and ${B} add up to ${S}, and ${A} is the elder by ${x} years. How many years old is ${A}?`, ans, cands: y => [(S - x) / 2, S / 2, S - x, y + x, y - 1, y + 1, x], explain: `If ${A} were ${x} years younger, both would be the same age: (${S} - ${x}) ÷ 2 = ${(S - x) / 2} for ${B}. So ${A} is ${(S - x) / 2} + ${x} = ${ans}.`, brute: () => { for (let a = 1; a < S; a++) if (a + (a - x) === S) return a; } }; } },
  // 15 path around a square
  { P: [[6, 1], [8, 2], [10, 1], [5, 3], [12, 2], [7, 2], [9, 3], [15, 1], [4, 2], [20, 2], [11, 1], [14, 3], [13,2],[16,3],[18,1],[9,2],[25,2]],
    f: ([s, w], k) => { const ans = 4 * s * w + 4 * w * w, item = ['garden', 'lawn', 'pond', 'rug'][k % 4], pth = ['path', 'path', 'stone border', 'fringe'][k % 4]; return { q: `A ${pth} ${w} m wide surrounds a square ${item} with ${s} m sides, hugging it on every side. Find the area of the ${pth}.`, str: `${ans} m²`, cands: () => [4 * s * w, (s + 2 * w) ** 2, 4 * (s + 2 * w) * w, 4 * s * w + 2 * w * w, ans + s, ans - w, 4 * w * w].map(x => `${x} m²`), explain: `The ${item} plus ${pth} is a square of side ${s + 2 * w} m, area ${(s + 2 * w) ** 2}. Subtract ${s * s}: ${ans} m².`, brute: () => { let c = 0; const o = s + 2 * w; for (let i = 0; i < o; i++) for (let j = 0; j < o; j++) if (!(i >= w && i < w + s && j >= w && j < w + s)) c++; return `${c} m²`; } }; } },
  // 16 coins 5c / 10c
  { P: [[7, 9], [5, 12], [8, 6], [10, 7], [4, 11], [9, 5], [6, 8], [12, 4], [3, 13], [11, 9], [8, 10], [13, 6], [14,7],[6,13],[15,8],[9,14],[5,16]],
    f: ([ten, five], k) => { const n = ten + five, T = 10 * ten + 5 * five; return { q: `${NAMES[k % 12]} empties a piggy bank and finds ${n} coins, each worth either 5 cents or 10 cents, adding up to ${T} cents. How many of them are 10-cent coins?`, ans: ten, cands: x => ints([five, n / 2, T / 10, x + 1, x - 1, x + 2, x - 2]), explain: `If all ${n} were 5-cent coins the total would be ${5 * n}. Each swap to a 10-cent coin adds 5, and ${T} - ${5 * n} = ${T - 5 * n}, so ${(T - 5 * n) / 5} coins are 10-cent.`, brute: () => { for (let t = 0; t <= n; t++) if (10 * t + 5 * (n - t) === T) return t; } }; } },
  // 17 workers and days
  { P: [[6, 10, 15], [4, 12, 6], [8, 9, 12], [5, 18, 15], [12, 15, 9], [10, 12, 8], [3, 20, 12], [9, 16, 12], [14, 6, 12], [7, 12, 6], [15, 8, 10], [20, 9, 12], [6,20,8],[9,14,18],[12,10,8],[15,12,20],[8,15,10]],
    f: ([x, d, y], k) => { const job = ['paint a long fence', 'dig a trench', 'lay a patio', 'pack the boxes'][k % 4], ans = x * d / y; return { q: `It takes ${x} workers, each as fast as the others, ${d} days to ${job}. How many days will the same job take if ${y} workers do it?`, ans, cands: z => ints([d, x * d, z + 1, z - 1, d * y / x, z + 2, z - 2]), explain: `The job is ${x} × ${d} = ${x * d} worker-days. With ${y} workers: ${x * d} ÷ ${y} = ${ans} days.`, brute: () => { let days = 0; while (days * y < x * d) days++; return days; } }; } },
  // 18 digit counting
  { P: [[60, 5], [89, 7], [75, 3], [99, 9], [48, 4], [68, 6], [95, 1], [84, 8], [57, 2], [72, 1], [93, 2], [66, 5], [78,3],[91,6],[54,7],[87,4],[63,8]],
    f: ([N, d]) => { const t = Math.floor(N / 10), ones = N >= d ? Math.floor((N - d) / 10) + 1 : 0, tens = d < t ? 10 : d === t ? N % 10 + 1 : 0, ans = ones + tens; return { q: `Noor prints the whole numbers 1, 2, 3, ... up to ${N} on one long strip. How many times does the digit ${d} appear on the strip?`, ans, cands: x => [ones, tens, x + 1, x - 1, x + 2, x - 2, 10], explain: `As a units digit it appears ${ones} times, as a tens digit ${tens} times: ${ones} + ${tens} = ${ans}.`, brute: () => { let c = 0; for (let i = 1; i <= N; i++) for (const ch of String(i)) if (ch === String(d)) c++; return c; } }; } },
  // 19 blinking lights
  { P: [[6, 8, 100], [10, 15, 200], [4, 6, 90], [9, 12, 150], [8, 10, 170], [12, 18, 300], [14, 21, 250], [15, 20, 370], [6, 15, 200], [5, 7, 100], [16, 24, 400], [18, 30, 500], [6,9,200],[8,12,300],[10,25,450],[15,18,400],[12,20,350]],
    f: ([a, b, N]) => { const L = lcm(a, b), ans = Math.floor(N / L) + 1; return { q: `Two lamps flash on a repeating schedule: one every ${a} seconds, the other every ${b} seconds. Right now they flash together, and this counts as the first joint flash. How many joint flashes occur in the next ${N} seconds?`, ans, cands: x => [x - 1, x + 1, Math.floor(N / a), Math.floor(N / b), x + 2, Math.floor(N / (a * b)) + 1, Math.floor(N / L) - 1], explain: `They coincide every lcm(${a}, ${b}) = ${L} seconds, at 0, ${L}, ... The last one is at ${Math.floor(N / L) * L}, giving ${Math.floor(N / L)} + 1 = ${ans} times.`, brute: () => { let c = 0; for (let t = 0; t <= N; t++) if (t % a === 0 && t % b === 0) c++; return c; } }; } },
  // 20 same remainder
  { P: [[4, 5, 6, 3], [3, 4, 5, 2], [6, 8, 12, 5], [5, 6, 9, 4], [4, 6, 10, 1], [7, 3, 2, 1], [8, 12, 9, 5], [10, 15, 6, 3], [9, 6, 4, 2], [5, 8, 10, 3], [12, 15, 10, 7], [14, 21, 6, 5], [9,12,15,7],[8,10,12,3],[7,14,6,5],[5,10,4,3],[6,9,15,4]],
    f: ([a, b, c, r]) => { const L = lcm(a, b, c), ans = L + r; return { q: `Find the least whole number bigger than ${r} that gives a remainder of ${r} on division by ${a}, by ${b} and by ${c}.`, ans, cands: x => [L, x + L, x - r, a * b * c + r, L - r, x + 1, x - 1].filter(v => v > r), explain: `The number minus ${r} must be a multiple of ${a}, ${b} and ${c}. The least common multiple is ${L}, so the number is ${L} + ${r} = ${ans}.`, brute: () => { for (let n = r + 1; ; n++) if (n % a === r && n % b === r && n % c === r) return n; } }; } },
  // 21 consecutive numbers
  { P: [[12, 5], [20, 4], [7, 6], [35, 3], [16, 7], [9, 8], [41, 5], [24, 6], [18, 9], [50, 4], [13, 10], [28, 7], [30,8],[17,5],[26,9],[45,6],[11,12]],
    f: ([a, k]) => { const S = k * a + k * (k - 1) / 2, ans = a + k - 1; return { q: `${k} whole numbers in a row, each one more than the last, have a total of ${S}. Which is the biggest of them?`, ans, cands: x => ints([S / k, a, x + 1, x - 1, S / k + k / 2, x + 2, x - 2]), explain: `Their average is ${S / k}, so they are centred on ${S / k}; the smallest is ${a}, and the ${k} numbers run ${a} to ${ans}.`, brute: () => { for (let s = 0; s < 1000; s++) { let t = 0; for (let i = 0; i < k; i++) t += s + i; if (t === S) return s + k - 1; } } }; } },
  // 22 rectangles in a grid
  { P: [[2, 3], [3, 3], [2, 4], [3, 4], [2, 5], [4, 4], [3, 5], [2, 6], [1, 7], [3, 6], [4, 5], [2, 7], [3,7],[4,6],[2,8],[1,9],[5,4]],
    f: ([a, b]) => { const ans = C(a + 1, 2) * C(b + 1, 2); return { q: `Picture a block of unit squares with ${a} rows and ${b} columns. Counting every rectangle of every size whose sides lie on the grid lines (squares included), how many are there?`, ans, cands: x => [a * b, C(a, 2) * C(b, 2), a * b * (a + b), x - a * b, x + a * b, x + 1, x - 1], explain: `Choose 2 of the ${a + 1} horizontal lines and 2 of the ${b + 1} vertical lines: ${C(a + 1, 2)} × ${C(b + 1, 2)} = ${ans}.`, brute: () => { let c = 0; for (let y1 = 0; y1 <= a; y1++) for (let y2 = y1 + 1; y2 <= a; y2++) for (let x1 = 0; x1 <= b; x1++) for (let x2 = x1 + 1; x2 <= b; x2++) c++; return c; } }; } },
  // 23 heads and legs
  { P: [[12, 7], [9, 8], [15, 6], [20, 5], [8, 11], [14, 9], [10, 12], [18, 7], [11, 13], [16, 4], [13, 8], [7, 15], [17,6],[10,9],[22,5],[13,10],[9,12]],
    f: ([two, four], k) => { const [A, B] = [['chickens', 'rabbits'], ['ducks', 'goats'], ['hens', 'cows'], ['geese', 'sheep']][k % 4], h = two + four, L = 2 * two + 4 * four; return { q: `A farm has ${h} animals: ${A} with 2 legs each and ${B} with 4 legs each. Altogether there are ${L} legs. How many ${B} live on the farm?`, ans: four, cands: x => [two, h / 2, L / 4, x + 1, x - 1, x + 2, x - 2], explain: `If all ${h} animals had 2 legs there would be ${2 * h} legs. The extra ${L - 2 * h} legs come in pairs from the ${B}: ${(L - 2 * h) / 2}.`, brute: () => { for (let r = 0; r <= h; r++) if (2 * (h - r) + 4 * r === L) return r; } }; } },
  // 24 units digit of a power
  { P: [[7, 23], [3, 50], [8, 41], [13, 38], [2, 75], [9, 33], [4, 27], [17, 45], [19, 62], [23, 87], [12, 34], [18, 59], [6,31],[14,29],[22,53],[29,70],[16,48]],
    f: ([a, n]) => { const cyc = []; let t = a % 10; do { cyc.push(t); t = (t * a) % 10; } while (t !== cyc[0]); const ans = cyc[(n - 1) % cyc.length]; return { q: `Multiply ${n} copies of ${a} together to get ${a}^${n}. Which digit does the result end in?`, ans, cands: x => [a % 10, n % 10, (a * n) % 10, (x + 2) % 10, (x + 4) % 10, (x + 6) % 10, (x + 8) % 10, (x + 1) % 10], explain: `The units digits of the powers of ${a} repeat in the cycle ${cyc.join(', ')} (length ${cyc.length}). Power ${n} is position ${(n - 1) % cyc.length + 1} in the cycle: ${ans}.`, brute: () => { let r = 1; for (let i = 0; i < n; i++) r = (r * a) % 10; return r; } }; } },
];

// ---- Practice sets: extend each P from 17 to 85 (paper k set s -> P[17 + (k-1)*4 + (s-1)]) ----
// Deterministic seeded generation; every candidate is validated against the template's own f/cands/brute.
const mulberry = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const GEN = [
  /* 1 */ r => { const b = r(3, 12), m = r(4, 15), a = r(1, b - 1); return [b * m, a, b]; },
  /* 2 */ r => [20 * r(2, 20), 5 * r(1, 12)],
  /* 3 */ r => { let m = r(1, 8), n = r(1, 9); const u = r(3, 14); return [m, n, (m + n) * u]; },
  /* 4 */ r => { const s = r(5, 40); return [s, r(2, 2 * s - 2)]; },
  /* 5 */ r => { const t1 = r(0, 23) * 60 + 5 * r(0, 11), t2 = t1 + 5 * r(12, 120); return [Math.floor(t1 / 60), t1 % 60, Math.floor(t2 / 60) % 24, t2 % 60]; },
  /* 6 */ r => { const A = r(50, 95), B = A + r(-4, 6), ans = 5 * B - 4 * A; return ans >= 30 && ans <= 100 && B !== A ? [A, B] : null; },
  /* 7 */ r => [r(5, 30), r(2, 9), r(2, 30)],
  /* 8 */ r => [r(2, 20), r(2, 20)],
  /* 9 */ r => [r(12, 80), r(12, 80)],
  /* 10 */ r => { const a = r(3, 20), b = r(3, 30); return a === b ? null : [r(60, 300), a, b]; },
  /* 11 */ r => [r(1, 30), r(2, 13), r(10, 50)],
  /* 12 */ r => r(6, 90),
  /* 13 */ r => [r(2, 8), r(2, 8), r(2, 6)],
  /* 14 */ r => { const x = r(2, 20), S = r(2 * x + 4, 100); return (S + x) % 2 ? null : [x, S]; },
  /* 15 */ r => { const s = r(4, 30); return [s, r(1, Math.min(4, Math.floor(s / 2)))]; },
  /* 16 */ r => [r(3, 16), r(3, 16)],
  /* 17 */ r => { const x = r(3, 20), d = r(6, 20), y = r(3, 24); return x === y || (x * d) % y ? null : [x, d, y]; },
  /* 18 */ r => [r(30, 99), r(1, 9)],
  /* 19 */ r => { const a = r(4, 18), b = r(5, 30); return a === b ? null : [a, b, r(80, 500)]; },
  /* 20 */ r => { const a = r(3, 14), b = r(3, 21), c = r(3, 15); return a === b || b === c || a === c ? null : [a, b, c, r(1, Math.min(a, b, c) - 1)]; },
  /* 21 */ r => [r(5, 60), r(3, 12)],
  /* 22 */ r => [r(1, 9), r(2, 12)],
  /* 23 */ r => [r(4, 24), r(4, 24)],
  /* 24 */ r => { const a = r(2, 30); return [0, 1, 5, 6].includes(a % 10) ? null : [a, r(20, 99)]; },
];
const check = (t, p, pi) => {
  try {
    const r = t.f(p, pi); let correct, wrong;
    if (r.correctStr !== undefined) { correct = r.correctStr; wrong = r.wrongStr; }
    else if (r.str !== undefined) { correct = String(r.str); wrong = r.cands(); }
    else { if (!Number.isInteger(r.ans) || r.ans < 0) return null; correct = String(r.ans); wrong = r.cands(r.ans); }
    wrong = wrong.map(String); const w = [];
    for (const c of wrong) { if (c !== correct && !w.includes(c) && !/NaN|undefined|Infinity|^-|\.\d{3}/.test(c) && (correct.includes(".") || !c.includes("."))) w.push(c); }
    if (/NaN|undefined|\.\d{3}/.test(correct) || w.length < 4) return null;
    if (String(r.brute()) !== correct) return null;
    return r.q;
  } catch (e) { return null; }
};
T.forEach((t, qi) => {
  const rnd = mulberry(1000 + 7919 * (qi + 1)), r = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const arr = p => (Array.isArray(p) ? p : [p]);
  const texts = new Set(), keys = new Set();
  const NP = t.P.length; // 17
  for (let i = 0; i < NP; i++) { texts.add(check(t, t.P[i], i)); keys.add(JSON.stringify(t.P[i])); }
  for (let k = 0; k < NP; k++) {
    const group = [t.P[k]], gq = [check(t, t.P[k], k)];
    for (let s = 0; s < 4; s++) {
      const pi = NP + k * 4 + s; let best = null;
      for (let tries = 0; tries < 20000; tries++) {
        const p = GEN[qi](r); if (!p) continue; const key = JSON.stringify(p); if (keys.has(key)) continue;
        const q = check(t, p, pi); if (!q || gq.includes(q)) continue;
        const clash = group.some(g => arr(g).some((v, i) => v === arr(p)[i])); // share a number in same slot
        const seenText = texts.has(q);
        if (!best || (!clash && !seenText)) { if (!best || (!clash && !seenText)) best = { p, q, key }; }
        if (!clash && !seenText) break;
        if (tries > 3000 && best && !seenText) break;
      }
      if (!best) throw new Error(`level2 Q${qi + 1}: cannot generate practice set ${pi}`);
      t.P.push(best.p); group.push(best.p); gq.push(best.q); texts.add(best.q); keys.add(best.key);
    }
  }
});

module.exports = T;
