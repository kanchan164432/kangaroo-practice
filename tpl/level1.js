// Level 1 (Explorer, grades 3-4): 24 templates x 17 param sets.
const H = require('./helpers');
const { pad, lcm } = H;
const NAMES0 = H.NAMES.length >= 17 ? H.NAMES : H.NAMES.concat(['Eli', 'Nina', 'Jack', 'Hana', 'Leo']); // 17 papers need 17 names
const NAMES = NAMES0.concat(['Maya', 'Finn', 'Ivy', 'Sam', 'Ana', 'Dev', 'Lucy', 'Max', 'Yara', 'Theo', 'Ruby', 'Arjun', 'Chloe', 'Ali', 'Emma', 'Jonas', 'Tara', 'Oscar', 'Leila', 'Ryan', 'Nora', 'Kabir', 'Elsa', 'Hugo', 'Mina', 'Dan', 'Rosa', 'Isaac', 'Amy', 'Zack', 'Lily', 'Omid', 'Sofia', 'Colin', 'Dina', 'Evan', 'Gita', 'Joel', 'Kira', 'Luca', 'Nadia', 'Paul', 'Rita', 'Seth', 'Uma', 'Vera', 'Will', 'Xena', 'Yusuf', 'Zara', 'Abby', 'Boris', 'Cleo', 'Drew', 'Esha', 'Fay', 'Glen', 'Heidi', 'Ian', 'Jade', 'Kofi', 'Lara', 'Milo', 'Nell', 'Owen', 'Pia', 'Quinn', 'Remy', 'Sia', 'Tobi']).filter((v, i, a) => a.indexOf(v) === i);
const pos = a => a.filter(v => Number.isFinite(v) && v > 0 && Number.isInteger(v));
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const T = [
  // Q1 subtraction with borrowing
  { P: [[82, 37], [91, 48], [75, 29], [63, 38], [100, 46], [84, 57], [72, 35], [90, 64], [61, 27], [56, 19], [83, 45], [94, 68], [87, 49], [93, 56], [71, 34], [66, 28], [85, 58]],
    f: ([a, b], k) => ({
      q: `${NAMES[k]}'s collection album holds ${a} stickers. After swapping ${b} of them away at school, how many stickers are still in the album?`,
      ans: a - b,
      cands: x => pos([x + 10, x - 10, x + 1, x - 1, Math.abs((a % 10) - (b % 10)) + (Math.floor(a / 10) - Math.floor(b / 10)) * 10, x + 2, x - 2]),
      explain: `${a} − ${b} = ${a - b}.`,
      brute: () => { let n = 0; for (let i = b; i < a; i++) n++; return n; } }) },
  // Q2 boxes plus extras
  { P: [[4, 12, 5], [6, 10, 7], [3, 24, 9], [5, 8, 6], [7, 6, 9], [8, 5, 3], [9, 4, 8], [4, 15, 6], [6, 12, 4], [5, 16, 3], [7, 9, 5], [8, 8, 7], [6, 14, 3], [7, 11, 8], [9, 6, 5], [4, 18, 7], [5, 13, 9]],
    f: ([n, per, l], k) => ({
      q: `For art club, ${NAMES[k]} picks up ${n} packs of crayons with ${per} crayons in every pack, plus ${l} loose crayons from the shelf. What is the total number of crayons?`,
      ans: n * per + l,
      cands: x => pos([n * per, n + per + l, x + 10, x - 10, x + 1, x - 1, n * (per + l)]),
      explain: `${n} × ${per} = ${n * per}, and ${n * per} + ${l} = ${n * per + l}.`,
      brute: () => { let t = l; for (let i = 0; i < n; i++) for (let j = 0; j < per; j++) t++; return t; } }) },
  // Q3 change from a payment
  { P: [[3, 15, 50], [4, 12, 100], [5, 9, 50], [6, 7, 50], [2, 35, 100], [4, 18, 100], [3, 24, 100], [7, 8, 100], [5, 16, 100], [6, 13, 100], [8, 6, 100], [9, 5, 50], [4, 17, 100], [3, 19, 100], [5, 14, 100], [6, 11, 100], [7, 9, 100]],
    f: ([n, pr, pay], k) => ({
      q: `At the school shop, every notebook is priced at $${pr}. ${NAMES[k]} takes ${n} notebooks to the till and hands over $${pay}. How much money comes back as change?`,
      ans: pay - n * pr,
      cands: x => pos([n * pr, pay - pr, x + 5, x - 5, x + 10, x + 1, x - 1]),
      explain: `${n} notebooks cost ${n} × ${pr} = ${n * pr}. Then ${pay} − ${n * pr} = ${pay - n * pr}.`,
      brute: () => { let c = pay; for (let i = 0; i < n; i++) c -= pr; return c; } }) },
  // Q4 queue position
  { P: [[4, 6], [7, 5], [3, 9], [8, 8], [5, 12], [10, 4], [6, 9], [9, 7], [12, 3], [11, 6], [2, 13], [7, 10], [6, 8], [9, 9], [5, 11], [13, 4], [8, 7]],
    f: ([a, b], k) => ({
      q: `People are waiting in line for the bus. Counting from the first person, ${NAMES[k]} is in place ${a}; counting from the last person, ${NAMES[k]} is in place ${b}. How many people are waiting altogether?`,
      ans: a + b - 1,
      cands: x => pos([a + b, x - 1, x + 1, a * b, x + 2, Math.abs(a - b) + 1, x - 2]),
      explain: `Adding ${a} + ${b} counts ${NAMES[k]} twice, so the queue has ${a} + ${b} − 1 = ${a + b - 1} people.`,
      brute: () => { for (let N = 1; N < 100; N++) if (N - a + 1 === b) return N; } }) },
  // Q5 duration between two times
  { P: [[1, 20, 3, 5], [3, 45, 5, 10], [9, 10, 11, 0], [4, 35, 6, 20], [7, 50, 9, 15], [10, 25, 12, 5], [2, 40, 4, 10], [5, 15, 7, 0], [8, 30, 10, 50], [6, 55, 8, 40], [11, 5, 1, 30], [1, 55, 3, 40], [2, 15, 4, 50], [6, 40, 8, 5], [9, 35, 11, 20], [4, 5, 6, 50], [8, 15, 10, 40]],
    f: ([h1, m1, h2, m2]) => { const t1 = h1 * 60 + m1, t2 = ((h2 < h1 ? h2 + 12 : h2) * 60) + m2, d = t2 - t1; return {
      q: `A film show begins at ${h1}:${pad(m1)} and the credits finish at ${h2}:${pad(m2)}. For how many minutes does the show run?`,
      ans: d,
      cands: x => pos([x + 10, x - 10, x + 5, x - 5, x + 15, x - 15, x + 20, x + 40]),
      explain: `From ${h1}:${pad(m1)} to ${h2}:${pad(m2)} is ${d} minutes.`,
      brute: () => { let m = t1, c = 0; while (m < t2) { m++; c++; } return c; } }; } },
  // Q6 alternating step pattern
  { P: [[2, 3, 1], [5, 4, 2], [1, 5, 3], [10, 6, 2], [3, 2, 4], [4, 7, 1], [6, 3, 5], [2, 6, 4], [8, 2, 5], [1, 4, 6], [7, 5, 3], [3, 8, 2], [4, 3, 2], [7, 2, 5], [2, 7, 3], [9, 4, 1], [5, 6, 2]],
    f: ([s, a, b]) => { const seq = [s]; for (let i = 0; i < 5; i++) seq.push(seq[i] + (i % 2 === 0 ? a : b)); const last = seq[5]; return {
      q: `Here is a number chain that grows in a repeating way: ${seq.join(', ')}, ... Which number should come after the last one shown?`,
      ans: last + b,
      cands: x => pos([last + a, last + a + b, x + 1, x - 1, last + 1, x + 2, x - 2]),
      explain: `The steps go +${a}, +${b}, +${a}, +${b}, +${a}, so the next step is +${b}: ${last} + ${b} = ${last + b}.`,
      brute: () => { const t = [s]; for (let i = 0; i < 6; i++) t.push(t[i] + [a, b][i % 2]); return t[6]; } }; } },
  // Q7 remainder when sharing
  { P: [[47, 6], [58, 7], [83, 9], [65, 8], [90, 7], [71, 6], [100, 8], [59, 4], [75, 9], [86, 5], [94, 6], [67, 5], [53, 6], [79, 8], [88, 9], [62, 7], [97, 6]],
    f: ([n, kids]) => ({
      q: `A baker has ${n} cherry tarts to put on ${kids} plates, with the same number on every plate and as many per plate as possible. How many tarts cannot be placed?`,
      ans: n % kids,
      cands: x => pos([Math.floor(n / kids), x + 1, x + 2, kids - x, kids - 1, x + 3, x - 1]),
      explain: `${kids} × ${Math.floor(n / kids)} = ${kids * Math.floor(n / kids)}, and ${n} − ${kids * Math.floor(n / kids)} = ${n % kids}.`,
      brute: () => { let left = n; while (left >= kids) left -= kids; return left; } }) },
  // Q8 metres and centimetres
  { P: [[2, 35], [3, 8], [1, 75], [4, 20], [2, 5], [5, 60], [3, 45], [1, 9], [6, 25], [2, 90], [4, 5], [7, 50], [3, 15], [2, 65], [5, 5], [4, 85], [6, 40]],
    f: ([m, c], k) => ({
      q: `A skipping rope measures ${m} m ${c} cm (remember 1 m = 100 cm). Write its length using centimetres only.`,
      ans: m * 100 + c,
      cands: x => pos([m * 10 + c, m + c, m * 100 + c * 10, x + 10, x - 10, x + 100, x - 100]),
      explain: `${m} m = ${m * 100} cm, and ${m * 100} + ${c} = ${m * 100 + c} cm.`,
      brute: () => { let t = 0; for (let i = 0; i < m; i++) t += 100; for (let i = 0; i < c; i++) t++; return t; } }) },
  // Q9 unit fraction lost
  { P: [[36, 4], [45, 5], [48, 6], [56, 7], [64, 8], [72, 9], [60, 3], [80, 5], [84, 7], [90, 6], [96, 8], [54, 3], [42, 6], [63, 7], [70, 5], [88, 4], [75, 3]],
    f: ([N, b], k) => ({
      q: `A jar holds ${N} buttons belonging to ${NAMES[k]}. One day 1/${b} of the buttons roll away under the sofa. How many buttons are still in the jar?`,
      ans: N - N / b,
      cands: x => pos([N / b, N - b, x + N / b, x + 1, x - 1, x + 2, x - 2]),
      explain: `1/${b} of ${N} is ${N / b}, so ${N} − ${N / b} = ${N - N / b} are left.`,
      brute: () => { let t = 0; for (let g = 0; g < b - 1; g++) for (let i = 0; i < N / b; i++) t++; return t; } }) },
  // Q10 fence with a gate
  { P: [[20, 15, 3], [18, 12, 2], [25, 10, 4], [30, 20, 5], [16, 14, 2], [22, 18, 3], [24, 16, 4], [35, 15, 5], [28, 12, 2], [26, 14, 6], [40, 10, 3], [32, 18, 4], [27, 13, 3], [34, 16, 4], [21, 19, 2], [38, 12, 5], [29, 17, 3]],
    f: ([l, w, g]) => ({
      q: `A vegetable garden is a rectangle, ${l} m by ${w} m. A wire fence is put along the whole edge, but a ${g} m opening is left free for a door. What length of wire fence is used?`,
      ans: 2 * (l + w) - g,
      cands: x => pos([2 * (l + w), 2 * (l + w) + g, l + w - g, l * w - g, x + 2, x - 2, x + 1]),
      explain: `All the way round is 2 × (${l} + ${w}) = ${2 * (l + w)} m. Take away the gate: ${2 * (l + w)} − ${g} = ${2 * (l + w) - g}.`,
      brute: () => { let t = 0; for (const s of [l, w, l, w]) t += s; return t - g; } }) },
  // Q11 two ages
  { P: [[8, 2], [9, 3], [7, 5], [10, 4], [11, 3], [12, 6], [6, 4], [13, 5], [9, 7], [10, 2], [14, 4], [7, 3], [15, 3], [12, 4], [8, 6], [16, 2], [11, 5]],
    f: ([y, d], k) => { const S = 2 * y + d, A = NAMES[k], B = NAMES[(k + 5) % 12]; return {
      q: `${A} and ${B} are cousins. ${A} is ${d} years older, and the sum of their two ages is ${S}. What is ${B}'s age?`,
      ans: y,
      cands: x => pos([x + d, S - d, x + 1, x - 1, x + 2, S - x - 1, d]),
      explain: `Take away the ${d} extra years: ${S} − ${d} = ${S - d}. Half of that is ${y}, so ${B} is ${y}.`,
      brute: () => { for (let b = 1; b < S; b++) if (b + (b + d) === S) return b; } }; } },
  // Q12 handshakes
  { P: [[3], [4], [5], [6], [7], [8], [9], [10], [11], [12], [13], [14], [15], [16], [17], [18], [19]],
    f: ([n]) => ({
      q: `${n} players meet before a chess tournament. Every player greets each of the other players with exactly one fist bump. How many fist bumps are there in all?`,
      ans: H.C(n, 2),
      cands: x => pos([n * (n - 1), n * n, x + n, x - 1, x + 1, 2 * n, x - n]),
      explain: `Each player bumps fists with ${n - 1} others, giving ${n} × ${n - 1}, but each fist bump is counted twice. So ${n * (n - 1)} ÷ 2 = ${H.C(n, 2)}.`,
      brute: () => { let c = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) c++; return c; } }) },
  // Q13 think of a number
  { P: [[3, 5, 7], [4, 6, 9], [2, 9, 12], [5, 4, 8], [6, 3, 6], [3, 8, 11], [4, 2, 13], [7, 5, 5], [2, 15, 10], [5, 10, 6], [8, 4, 7], [3, 12, 9], [9, 7, 4], [3, 14, 8], [6, 11, 5], [5, 9, 12], [8, 6, 3]],
    f: ([m, a, x], k) => { const T = m * x + a; return {
      q: `${NAMES[k]} has a secret number. Times it by ${m}, add ${a}, and the result is ${T}. What is the secret number?`,
      ans: x,
      cands: x2 => pos([T - a, x2 + 1, x2 - 1, x2 + 2, x2 - 2, Math.round(T / m), x2 + a]),
      explain: `Undo the steps: ${T} − ${a} = ${T - a}, then ${T - a} ÷ ${m} = ${x}.`,
      brute: () => { for (let n = 1; n < 1000; n++) if (n * m + a === T) return n; } }; } },
  // Q14 two-digit numbers with given digit sum
  { P: [[5], [7], [8], [9], [10], [11], [12], [13], [14], [15], [16], [6], [3], [4], [2], [17], [18]],
    f: ([S]) => ({
      q: `Among the numbers from 10 to 99, how many have a digit total (tens digit plus units digit) equal to ${S}?`,
      ans: S <= 9 ? S : 19 - S,
      cands: x => pos([x + 1, x - 1, x + 2, x - 2, S, 10 - S + 1, x + 3]),
      explain: `List them by tens digit: for each tens digit from 1 to 9 the units digit is ${S} minus it, and it must be between 0 and 9. That gives ${S <= 9 ? S : 19 - S} numbers.`,
      brute: () => { let c = 0; for (let n = 10; n <= 99; n++) if (Math.floor(n / 10) + (n % 10) === S) c++; return c; } }) },
  // Q15 day of the week
  { P: [[0, 10], [1, 17], [2, 30], [3, 45], [4, 100], [5, 22], [6, 60], [0, 52], [2, 75], [4, 40], [5, 90], [1, 365], [4, 33], [2, 58], [0, 120], [6, 29], [3, 200]],
    f: ([s, n]) => { const r = (s + n) % 7; return {
      q: `A library book is borrowed on a ${DAYS[s]}. On which day of the week does it fall exactly ${n} days later?`,
      str: DAYS[r],
      cands: () => [DAYS[(r + 1) % 7], DAYS[(r + 6) % 7], DAYS[(r + 2) % 7], DAYS[(r + 5) % 7], DAYS[(r + 3) % 7], DAYS[(r + 4) % 7]],
      explain: `${n} days is ${Math.floor(n / 7)} full weeks and ${n % 7} extra days. Counting ${n % 7} days on from ${DAYS[s]} gives ${DAYS[r]}.`,
      brute: () => { let d = s; for (let i = 0; i < n; i++) d = (d + 1) % 7; return DAYS[d]; } }; } },
  // Q16 unit price
  { P: [[4, 36, 7, 'notebooks'], [3, 27, 5, 'pencil cases'], [5, 45, 8, 'rulers'], [6, 54, 4, 'puzzles'], [2, 18, 9, 'badges'], [8, 64, 5, 'sketchbooks'], [4, 28, 9, 'erasers'], [3, 21, 10, 'balloons'], [5, 35, 12, 'cards'], [6, 42, 11, 'stamps'], [7, 63, 4, 'toy cars'], [9, 72, 6, 'bookmarks'], [4, 32, 9, 'oranges'], [6, 48, 5, 'markers'], [3, 24, 11, 'lollipops'], [5, 40, 7, 'notepads'], [8, 56, 3, 'comic books']],
    f: ([n, c, m, it]) => ({
      q: `A shopkeeper sells ${n} ${it} for $${c} in total, every one at an equal price. What would ${m} of those ${it} come to?`,
      ans: c / n * m,
      cands: x => pos([c + m, x + c / n, x - c / n, c * m, x + 1, x - 1, c + n]),
      explain: `One costs ${c} ÷ ${n} = $${c / n}. So ${m} cost ${m} × ${c / n} = $${c / n * m}.`,
      brute: () => { for (let p = 1; p <= c; p++) if (p * n === c) { let t = 0; for (let i = 0; i < m; i++) t += p; return t; } } }) },
  // Q17 hens and cows
  { P: [[10, 4], [12, 5], [15, 6], [9, 3], [14, 7], [20, 8], [11, 4], [16, 9], [13, 6], [18, 5], [17, 7], [19, 10], [21, 8], [22, 9], [24, 11], [23, 7], [25, 12]],
    f: ([Hh, c]) => { const L = 2 * Hh + 2 * c; return {
      q: `A small yard holds just ducks (2 legs each) and goats (4 legs each). There are ${Hh} animals in the yard and ${L} legs in total. How many goats are in the yard?`,
      ans: c,
      cands: x => pos([Hh - c, Math.floor(L / 4), x + 1, x - 1, x + 2, x - 2, L / 2 - Hh + 1]),
      explain: `If all ${Hh} animals were ducks there would be ${2 * Hh} legs. The extra ${L - 2 * Hh} legs come from goats, 2 extra each, so ${(L - 2 * Hh) / 2} goats.`,
      brute: () => { for (let cows = 0; cows <= Hh; cows++) if (4 * cows + 2 * (Hh - cows) === L) return cows; } }; } },
  // Q18 lamp posts on a road
  { P: [[60, 5], [90, 10], [48, 6], [100, 4], [72, 8], [120, 15], [84, 7], [150, 25], [36, 3], [200, 20], [96, 12], [135, 9], [80, 16], [110, 10], [144, 12], [175, 25], [63, 7]],
    f: ([L, d]) => ({
      q: `Along a ${L} m footpath, flags are planted at the very start, at the very end, and at equal steps of ${d} m between them. How many flags are planted?`,
      ans: L / d + 1,
      cands: x => pos([L / d, x + 1, x - 2, x + 2, x - 1, L / d - 1, d + 1]),
      explain: `${L} ÷ ${d} = ${L / d} gaps between flags, and there is one more flag than there are gaps: ${L / d + 1}.`,
      brute: () => { let c = 0; for (let pos2 = 0; pos2 <= L; pos2++) if (pos2 % d === 0) c++; return c; } }) },
  // Q19 five consecutive even numbers
  { P: [[4], [10], [16], [22], [6], [12], [18], [24], [8], [14], [20], [2], [26], [28], [30], [32], [34]],
    f: ([x]) => { const S = 5 * x + 20; return {
      q: `Five even numbers follow each other with no even number missing in between, and their sum is ${S}. Which is the biggest of them?`,
      ans: x + 8,
      cands: a => pos([a + 2, a - 2, a - 4, S / 5, a - 1, a + 1, a + 4]),
      explain: `The middle number is ${S} ÷ 5 = ${S / 5}. The numbers are ${x}, ${x + 2}, ${x + 4}, ${x + 6}, ${x + 8}, so the largest is ${x + 8}.`,
      brute: () => { for (let s = 2; s < 1000; s += 2) if (s + (s + 2) + (s + 4) + (s + 6) + (s + 8) === S) return s + 8; } }; } },
  // Q20 two-step fractions backwards
  { P: [[2, 4, 64], [2, 3, 60], [3, 4, 48], [2, 5, 100], [3, 5, 75], [2, 3, 90], [4, 3, 48], [2, 4, 80], [3, 2, 60], [5, 2, 50], [2, 5, 150], [4, 5, 80], [2, 6, 120], [2, 4, 96], [3, 3, 81], [4, 2, 64], [3, 6, 72]],
    f: ([a, b, M], k) => { const r = M * (a - 1) / a * (b - 1) / b; return {
      q: `${NAMES[k]} opens a purse and pays 1/${a} of its money for a toy. Next, 1/${b} of what remains goes on a drink. After both purchases, $${r} is left. How much was in the purse to begin with?`,
      ans: M,
      cands: x => pos([r * a, r * b, r * (a + b), x + 10, x - 10, x + 5, x - 5, r * 2]),
      explain: `Work backwards. Before the snack, ${b - 1}/${b} was left, so there was $${r / (b - 1) * b}. Before the book, ${a - 1}/${a} was left, so the start was $${M}.`,
      brute: () => { for (let m = 1; m <= 2000; m++) { if (m % a) continue; const m2 = m - m / a; if (m2 % b) continue; if (m2 - m2 / b === r) return m; } } }; } },
  // Q21 multiples of a or b
  { P: [[3, 5, 30], [2, 3, 40], [4, 6, 48], [3, 4, 36], [2, 5, 50], [6, 8, 48], [3, 7, 42], [4, 5, 60], [5, 6, 60], [2, 7, 56], [3, 8, 48], [4, 10, 60], [3, 10, 60], [4, 7, 56], [5, 8, 80], [6, 9, 54], [2, 9, 72]],
    f: ([a, b, N]) => { const both = Math.floor(N / lcm(a, b)); return {
      q: `Count the whole numbers between 1 and ${N} (including both ends) that can be divided exactly by ${a}, by ${b}, or by both.`,
      ans: Math.floor(N / a) + Math.floor(N / b) - both,
      cands: x => pos([x + both, x + 1, x - 1, x + 2, x - 2, Math.floor(N / a), Math.floor(N / b)]),
      explain: `${Math.floor(N / a)} multiples of ${a} and ${Math.floor(N / b)} multiples of ${b}, but ${both} of them are in both lists. ${Math.floor(N / a)} + ${Math.floor(N / b)} − ${both} = ${Math.floor(N / a) + Math.floor(N / b) - both}.`,
      brute: () => { let c = 0; for (let n = 1; n <= N; n++) if (n % a === 0 || n % b === 0) c++; return c; } }; } },
  // Q22 squares in a grid
  { P: [[3, 2], [3, 3], [4, 2], [4, 3], [4, 4], [5, 2], [5, 3], [5, 4], [5, 5], [6, 3], [6, 4], [6, 2], [6, 5], [7, 2], [7, 3], [8, 2], [8, 3]],
    f: ([w, h]) => { let t = 0; for (let s = 1; s <= Math.min(w, h); s++) t += (w - s + 1) * (h - s + 1); return {
      q: `A tile floor is laid out as ${w} tiles in each row and ${h} rows. Counting single tiles and also bigger square blocks of tiles (2 by 2, 3 by 3 and so on) whose edges follow the tile lines, how many squares can be traced?`,
      ans: t,
      cands: x => pos([w * h, x + 1, x - 1, x + 2, x - 2, x + w, x - h]),
      explain: `Count by size: ${Array.from({ length: Math.min(w, h) }, (_, i) => `${i + 1} by ${i + 1}: ${(w - i) * (h - i)}`).join('; ')}. Total ${t}.`,
      brute: () => { let c = 0; for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) for (let s = 1; s <= 10; s++) if (x + s <= w && y + s <= h) c++; return c; } }; } },
  // Q23 digit count
  { P: [[1, 30], [2, 45], [3, 60], [1, 50], [4, 70], [5, 80], [2, 99], [6, 90], [7, 66], [9, 95], [3, 39], [8, 88], [4, 49], [5, 55], [6, 75], [7, 100], [8, 48]],
    f: ([d, N], k) => { const units = N >= d ? Math.floor((N - d) / 10) + 1 : 0, tens = Math.max(0, Math.min(N, 10 * d + 9) - 10 * d + 1); return {
      q: `${NAMES[k]} numbers the pages of a booklet from 1 up to ${N}. How many times is the digit ${d} printed in all the page numbers?`,
      ans: units + tens,
      cands: x => pos([units, tens, Math.floor(N / 10), x + 1, x - 1, x + 2, x - 2]),
      explain: `The digit ${d} appears ${units} time${units === 1 ? '' : 's'} as a units digit and ${tens} time${tens === 1 ? '' : 's'} as a tens digit, so ${units + tens} in all.`,
      brute: () => { let s = ''; for (let n = 1; n <= N; n++) s += n; return s.split('').filter(ch => ch === String(d)).length; } }; } },
  // Q24 balance of fruits
  { P: [[2, 3, 40, 6], [3, 4, 30, 9], [2, 5, 20, 8], [4, 3, 60, 8], [3, 2, 90, 6], [5, 4, 50, 10], [2, 7, 30, 4], [3, 5, 24, 6], [4, 5, 32, 12], [3, 7, 21, 9], [2, 9, 10, 10], [5, 6, 40, 15], [3, 6, 20, 7], [4, 6, 10, 5], [5, 10, 12, 4], [6, 4, 15, 9], [3, 4, 45, 5]],
    f: ([a, b, w, m]) => { const ap = b * w / a; return {
      q: `On a balance scale, ${a} mangoes exactly match ${b} kiwis. Each kiwi weighs ${w} g. What is the weight in grams of ${m} mangoes?`,
      ans: m * ap,
      cands: x => pos([m * w, Math.round(m * w * a / b), m * b, x + ap, x - ap, x + 10, x - 10]),
      explain: `${b} kiwis weigh ${b * w} g, so ${a} mangoes weigh ${b * w} g and one mango weighs ${ap} g. Then ${m} mangoes weigh ${m * ap} g.`,
      brute: () => { for (let x = 1; x <= 1000; x++) if (a * x === b * w) { let t = 0; for (let i = 0; i < m; i++) t += x; return t; } } }; } },
];

// ---- Practice sets: 68 extra param sets per template (P[17 + (paper-1)*4 + (set-1)]), generated deterministically ----
const ITEMS = ['notebooks', 'pencil cases', 'rulers', 'puzzles', 'badges', 'sketchbooks', 'erasers', 'balloons', 'cards', 'stamps', 'toy cars', 'bookmarks', 'oranges', 'markers', 'lollipops', 'notepads', 'comic books', 'stickers', 'crayons', 'cupcakes', 'postcards', 'apples', 'muffins', 'key rings', 'magnets', 'cookies', 'pens', 'bananas', 'ice creams', 'water bottles'];
const gcd2 = (a, b) => b ? gcd2(b, a % b) : a;
const mk = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const GEN = [
  r => { const a = r(50, 100), b = r(18, a - 12); return (b % 10 > a % 10) ? [a, b] : null; },
  r => [r(3, 12), r(4, 25), r(2, 12)],
  r => { const pay = [20, 50, 100, 200][r(0, 3)], pr = r(3, 40), n = r(2, 9); return n * pr < pay && n * pr >= pay / 4 ? [n, pr, pay] : null; },
  r => [r(2, 15), r(3, 15)],
  r => { const h1 = r(1, 11), m1 = r(0, 11) * 5, d = r(8, 40) * 5, t = h1 * 60 + m1 + d; let h2 = Math.floor(t / 60) % 12; if (h2 === 0) h2 = 12; return [h1, m1, h2, t % 60]; },
  r => { const a = r(2, 9), b = r(1, 9); return a !== b ? [r(1, 15), a, b] : null; },
  r => { const n = r(40, 120), k = r(4, 12); return n % k ? [n, k] : null; },
  r => [r(1, 9), r(3, 95)],
  r => { const b = r(3, 9); return [b * r(5, 16), b]; },
  r => [r(12, 45), r(10, 30), r(2, 6)],
  r => [r(5, 20), r(2, 8)],
  r => [r(3, 30)],
  r => [r(2, 9), r(2, 20), r(3, 20)],
  r => [r(2, 18)],
  r => { const n = r(8, 400); return n % 7 ? [r(0, 6), n] : null; },
  r => [r(2, 9), r(3, 15), r(3, 14), ITEMS[r(0, ITEMS.length - 1)]],
  r => { const h = r(8, 30); return [h, r(3, h - 2)]; },
  r => { const d = r(3, 25), g = r(4, 14); return [d * g, d]; },
  r => [2 * r(1, 150)],
  r => { const a = r(2, 6), b = r(2, 6); return [a, b, a * b * r(1, 12)]; },
  r => { const a = r(2, 10), b = r(2, 10); return a !== b ? [a, b, r(30, 120)] : null; },
  r => [r(3, 10), r(2, 7)],
  r => [r(1, 9), r(20, 130)],
  r => { const a = r(2, 6), b = r(2, 9), w = r(10, 90); return a !== b && (b * w) % a === 0 ? [a, b, w, r(3, 14)] : null; },
];
const okSet = (t, p, idx) => { try {
  const r = t.f(p, idx); let c, w;
  if (r.correctStr !== undefined) { c = r.correctStr; w = r.wrongStr.map(String); }
  else { c = r.str !== undefined ? String(r.str) : String(r.ans); const cs = r.str !== undefined ? r.cands() : r.cands(r.ans); w = []; for (const v of cs) { const s = String(v); if (s !== c && !w.includes(s)) w.push(s); } if (w.length < 4 && /^-?\d+$/.test(c)) for (const d of [1, -1, 2, -2, 3, -3, 4, 5, 6, 10, -10]) { const s = String(+c + d); if (+s >= 0 && s !== c && !w.includes(s)) w.push(s); } w = w.slice(0, 4); }
  if (w.length !== 4 || new Set([c, ...w]).size !== 5) return null;
  if (String(r.brute()) !== c) return null;
  if (/NaN|undefined|Infinity/.test(r.q + c + r.explain) || (/^-?\d+(\.\d+)?$/.test(c) && (!Number.isInteger(+c) || +c <= 0))) return null;
  return r.q; } catch (e) { return null; } };
T.forEach((t, qi) => {
  const rng = mk(1000 + 77 * qi), r = (a, b) => a + Math.floor(rng() * (b - a + 1));
  const used = new Set(), seenP = new Set(); const texts = [];
  t.P.slice(0, 17).forEach((p, i) => { used.add(t.f(p, i).q); seenP.add(JSON.stringify(p)); });
  for (let k = 0; k < 17; k++) {
    const grp = [t.P[k]];
    for (let s = 0; s < 4; s++) {
      const idx = 17 + k * 4 + s; let found = null;
      for (let at = 0; at < 6000 && !found; at++) {
        const p = GEN[qi](r); if (!p || (at < 2000 && seenP.has(JSON.stringify(p)))) continue;
        const need = at < 3000 ? Math.min(2, p.length) : 1;
        if (!grp.every(g => p.filter((v, j) => v !== g[j]).length >= need)) continue;
        const q = okSet(t, p, idx); if (!q) continue;
        if (at < 4000 && used.has(q)) continue;
        if (grp.some((g, gi) => t.f(g, gi === 0 ? k : 17 + k * 4 + gi - 1).q === q)) continue;
        found = p; used.add(q);
      }
      if (!found) throw new Error(`level1 Q${qi + 1}: cannot generate set ${s + 1} for paper ${k + 1}`);
      seenP.add(JSON.stringify(found)); grp.push(found); t.P.push(found);
    }
  }
});
module.exports = T;
