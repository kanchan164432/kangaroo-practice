// Level 0 (Felix, grades 1-2): 24 templates x 60 param sets (12 papers, then 4 practice sets per paper, generated below). Text-only, very simple.
const H = require('./helpers');
const { NAMES } = H;
const NM = ['Amara', 'Tomas', 'Priya', 'Oscar', 'Lena', 'Kofi', 'Mei', 'Diego', 'Freya', 'Omar', 'Sofia', 'Kenji', 'Zara', 'Mateo', 'Ingrid', 'Noor', 'Hana', 'Luca', 'Tariq', 'Elsa', 'Bruno', 'Aisha', 'Pablo', 'Ruth', 'Jonas', 'Leila', 'Arjun', 'Greta', 'Emeka', 'Sana', 'Viktor', 'Chloe'];
const nm = (k, o = 0) => NM[k < 12 ? (k + o) % 12 : (k * 5 + o * 11) % NM.length];
const pos = a => a.filter(v => Number.isFinite(v) && v > 0 && Number.isInteger(v));
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const THINGS = ['lollipops', 'oranges', 'ribbons', 'acorns', 'tickets', 'tulips', 'biscuits', 'feathers', 'seashells', 'toy boats', 'markers', 'postcards'];
const TH = [...THINGS, 'paper clips', 'cherries', 'dice', 'rubber bands', 'plums', 'carrots', 'balls', 'daisies', 'conkers', 'badges', 'cupcakes', 'scarves', 'pears', 'puzzles', 'coasters', 'walnuts'];
const th = (k, o = 0) => TH[k < 12 ? (k + o) % 12 : (k * 5 + o * 3) % TH.length];
const ADJ = ['red', 'blue', 'green', 'yellow', 'big', 'small', 'old', 'new', 'white', 'black', 'pink', 'orange', 'purple', 'brown'];
const ORD = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10 < 4 ? n % 10 : 0]);
const COLS = [['red', 'blue'], ['green', 'yellow'], ['big', 'small'], ['old', 'new'], ['white', 'black'], ['pink', 'orange'], ['red', 'green'], ['blue', 'yellow'], ['big', 'small'], ['old', 'new'], ['white', 'red'], ['green', 'blue']];
const cols = k => { if (k < 12) return COLS[k]; const i = (k * 3) % 14; return [ADJ[i], ADJ[(i + 1 + (k % 5)) % 14]]; };
const clock = n => `${(((n - 1) % 12) + 12) % 12 + 1} o'clock`;
const half = n => `half past ${(((n - 1) % 12) + 12) % 12 + 1}`;
const VEH = [['bus', 'buses'], ['boat', 'boats'], ['van', 'vans'], ['tram', 'trams'], ['minibus', 'minibuses'], ['taxi', 'taxis'], ['coach', 'coaches'], ['train', 'trains']];
const SH = { triangle: 3, square: 4, pentagon: 5, hexagon: 6 };

const T = [
  // Q1 add two groups
  { P: [[6, 5], [7, 4], [8, 6], [9, 5], [4, 9], [7, 7], [8, 3], [6, 9], [5, 8], [9, 9], [3, 8], [7, 6]],
    f: ([a, b], k) => ({
      q: `${nm(k)} keeps ${a} ${cols(k)[0]} ${th(k, 0)} on a shelf and ${b} ${cols(k)[1]} ${th(k, 0)} in a drawer. How many ${th(k, 0)} does ${nm(k)} have in total?`,
      ans: a + b,
      cands: x => pos([x + 1, x - 1, x + 2, x - 2, a, b, x + 10]),
      explain: `${a} and ${b} together make ${a + b}.`,
      brute: () => { let c = 0; for (let i = 0; i < a; i++) c++; for (let i = 0; i < b; i++) c++; return c; } }) },
  // Q2 how many left
  { P: [[15, 6], [12, 5], [18, 9], [14, 8], [20, 7], [16, 9], [13, 4], [17, 8], [19, 6], [11, 5], [20, 12], [18, 5]],
    f: ([n, e], k) => ({
      q: `A bag held ${n} ${th(k, 3)}. ${nm(k)} removed ${e} of them. How many ${th(k, 3)} remain in the bag?`,
      ans: n - e,
      cands: x => pos([n + e, x + 1, x - 1, x + 2, x - 2, e, x + 10]),
      explain: `${n} take away ${e} leaves ${n - e}.`,
      brute: () => { let c = n, r = 0; for (let i = 0; i < e; i++) c--; r = c; return r; } }) },
  // Q3 biggest of five
  { P: [[34, 43, 29, 38, 24], [56, 65, 49, 59, 46], [71, 17, 77, 70, 7], [88, 80, 98, 89, 79], [45, 54, 35, 53, 44], [62, 26, 66, 60, 36], [91, 19, 81, 99, 90], [27, 72, 37, 73, 23], [68, 86, 76, 67, 58], [15, 51, 55, 41, 14], [39, 93, 33, 83, 30], [64, 46, 74, 47, 69]],
    f: ps => { const m = Math.max(...ps); return {
      q: `Here are five numbers: ${ps.join(', ')}. Pick out the largest one.`,
      ans: m,
      cands: x => ps.filter(v => v !== x),
      explain: `${m} is the biggest number in the list.`,
      brute: () => [...ps].sort((a, b) => a - b)[4] }; } },
  // Q4 smallest of five
  { P: [[52, 25, 45, 54, 32], [73, 37, 63, 78, 47], [81, 18, 68, 80, 28], [94, 49, 59, 90, 39], [66, 61, 16, 69, 19], [87, 78, 28, 82, 38], [43, 34, 53, 31, 13], [75, 57, 70, 17, 77], [92, 29, 22, 96, 69], [58, 85, 55, 48, 84], [36, 63, 33, 26, 46], [79, 97, 71, 17, 72]],
    f: ps => { const m = Math.min(...ps); return {
      q: `Five numbers are written on a card: ${ps.join(', ')}. Which one is the lowest?`,
      ans: m,
      cands: x => ps.filter(v => v !== x),
      explain: `${m} is the smallest number in the list.`,
      brute: () => { let s = ps[0]; for (const v of ps) if (v < s) s = v; return s; } }; } },
  // Q5 how many even numbers
  { P: [[2, 7, 4, 9, 6, 11], [10, 3, 8, 5, 12, 1], [14, 15, 16, 17, 18, 19], [21, 22, 23, 24, 25, 26], [30, 7, 32, 9, 34, 11], [13, 40, 15, 42, 17, 44], [1, 2, 3, 4, 5, 8], [6, 8, 10, 11, 13, 15], [20, 31, 22, 33, 24, 35], [50, 51, 52, 53, 55, 57], [9, 18, 27, 36, 45, 54], [12, 25, 38, 41, 64, 77]],
    f: ps => { const e = ps.filter(n => n % 2 === 0).length; return {
      q: `Read this list: ${ps.join(', ')}. Count the numbers in it that are even.`,
      ans: e,
      cands: x => pos([6 - x, x + 1, x - 1, x + 2, x - 2, x + 3]),
      explain: `Even numbers end in 0, 2, 4, 6 or 8. There are ${e} of them.`,
      brute: () => { let c = 0; for (const n of ps) if (n - 2 * Math.floor(n / 2) === 0) c++; return c; } }; } },
  // Q6 ten more
  { P: [[23], [35], [48], [52], [17], [64], [29], [71], [36], [45], [58], [27]],
    f: ([n], k) => ({
      q: `${nm(k)} starts at ${n} and adds one ten. Which number does ${nm(k)} reach?`,
      ans: n + 10,
      cands: x => pos([n + 1, n + 9, n - 10, x + 1, x - 1, x + 10, x + 2]),
      explain: `Adding 10 makes the tens digit one bigger: ${n} + 10 = ${n + 10}.`,
      brute: () => { let c = n; for (let i = 0; i < 10; i++) c++; return c; } }) },
  // Q7 skip counting pattern
  { P: [[2, 3], [5, 5], [1, 4], [10, 10], [3, 2], [4, 5], [6, 2], [2, 10], [1, 3], [7, 3], [5, 2], [20, 5]],
    f: ([s, d]) => { const seq = [0, 1, 2, 3].map(i => s + d * i); return {
      q: `A number pattern begins ${seq.join(', ')}, ... Which number should come next?`,
      ans: s + 4 * d,
      cands: x => pos([x + 1, x - 1, seq[3] + 1, x + d, x - d - 1, x + 2, seq[3] + 2 * d]),
      explain: `The numbers go up by ${d} each time, so after ${seq[3]} comes ${s + 4 * d}.`,
      brute: () => { let c = seq[3]; c += d; return c; } }; } },
  // Q8 double
  { P: [[6], [8], [9], [7], [12], [15], [11], [14], [13], [16], [18], [10]],
    f: ([n], k) => ({
      q: `${nm(k)} owns ${n} ${th(k, 5)}. ${nm(k, 1)} owns twice as many. How many ${th(k, 5)} does ${nm(k, 1)} own?`,
      ans: 2 * n,
      cands: x => pos([n, n + 2, n + 1, x + 1, x - 1, x + 2, x - 2]),
      explain: `Double ${n} is ${n} + ${n} = ${2 * n}.`,
      brute: () => { let c = 0; for (let i = 0; i < 2; i++) c += n; return c; } }) },
  // Q9 half
  { P: [[12], [18], [20], [16], [24], [30], [14], [26], [22], [40], [36], [50]],
    f: ([n], k) => ({
      q: `Out of ${n} ${th(k, 2)}, ${nm(k)} hands exactly half to a neighbour. How many ${th(k, 2)} does ${nm(k)} hand over?`,
      ans: n / 2,
      cands: x => pos([n, x + 1, x - 1, x + 2, x - 2, n - 2, x * 2 + 2]),
      explain: `Half of ${n} is ${n / 2}, because ${n / 2} + ${n / 2} = ${n}.`,
      brute: () => { let h = 0; while (h + h < n) h++; return h; } }) },
  // Q10 share equally
  { P: [[3, 4], [2, 9], [5, 3], [4, 4], [3, 6], [5, 5], [2, 8], [4, 5], [3, 7], [5, 4], [4, 3], [2, 10]],
    f: ([kids, each], k) => ({
      q: `A pile of ${kids * each} ${th(k, 7)} is divided equally among ${kids} ${k < 12 || k % 2 ? 'pupils' : 'cousins'}. How many does each ${k < 12 || k % 2 ? 'pupil' : 'cousin'} receive?`,
      ans: each,
      cands: x => pos([x + 1, x - 1, kids, x + 2, x - 2, kids * each - kids, x * 2]),
      explain: `${kids * each} shared into ${kids} equal groups makes ${each} in each group.`,
      brute: () => { let g = 0, left = kids * each; while (left >= kids) { left -= kids; g++; } return g; } }) },
  // Q11 shapes: corners altogether
  { P: [['triangle', 4], ['square', 3], ['pentagon', 2], ['hexagon', 3], ['triangle', 6], ['square', 5], ['pentagon', 4], ['hexagon', 2], ['triangle', 5], ['square', 6], ['pentagon', 3], ['hexagon', 4]],
    f: ([sh, n], k) => ({
      q: k < 12 ? `Every ${sh} has ${SH[sh]} corners. How many corners are there on ${n} ${sh}s in total?` : [`${nm(k)} sticks ${n} ${sh}s onto a poster. Each ${sh} has ${SH[sh]} corners. How many corners are on the poster?`, `${nm(k)} cuts ${n} ${sh}s out of card. Counting ${SH[sh]} corners on each ${sh}, how many corners is that altogether?`, `A tile pattern made by ${nm(k)} uses ${n} ${sh}s. A ${sh} has ${SH[sh]} corners. How many corners does the pattern have?`][k % 3],
      ans: SH[sh] * n,
      cands: x => pos([SH[sh] + n, x + SH[sh], x - SH[sh], x + 1, x - 1, x + 2, x - 2]),
      explain: `${n} shapes with ${SH[sh]} corners each: ${SH[sh]} × ${n} = ${SH[sh] * n}.`,
      brute: () => { let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < SH[sh]; j++) c++; return c; } }) },
  // Q12 o'clock backwards
  { P: [[5, 2], [9, 3], [4, 1], [11, 4], [8, 5], [3, 2], [10, 6], [7, 3], [12, 2], [6, 4], [2, 1], [9, 5]],
    f: ([h, x], k) => ({
      q: k < 12 ? `The clock on the wall says ${h} o'clock. What did it say ${x} ${x === 1 ? 'hour' : 'hours'} earlier?` : [`${nm(k)} glances at a watch showing ${h} o'clock. What time was it ${x} ${x === 1 ? 'hour' : 'hours'} before that?`, `The library closes at ${h} o'clock. What time was it ${x} ${x === 1 ? 'hour' : 'hours'} before closing?`, `${nm(k)} sits down for dinner at ${h} o'clock. What time was it ${x} ${x === 1 ? 'hour' : 'hours'} earlier?`][k % 3],
      str: clock(h - x),
      cands: () => [clock(h + x), clock(h - x + 1), clock(h - x - 1), clock(h), clock(h + x + 1), clock(h - x + 2), clock(h - x - 2)],
      explain: `Going back ${x} from ${h} gives ${clock(h - x)}.`,
      brute: () => { let t = h; for (let i = 0; i < x; i++) t = t === 1 ? 12 : t - 1; return `${t} o'clock`; } }) },
  // Q13 half past plus hours
  { P: [[2, 1], [4, 2], [6, 3], [8, 1], [10, 2], [3, 4], [5, 5], [7, 2], [9, 1], [11, 3], [1, 6], [12, 2]],
    f: ([h, x], k) => ({
      q: k < 12 ? `The clock reads half past ${h}. What will it read ${x} ${x === 1 ? 'hour' : 'hours'} from now?` : [`${nm(k)} checks a watch and sees half past ${h}. What time will the watch show ${x} ${x === 1 ? 'hour' : 'hours'} later?`, `A puppet show begins at half past ${h}. What time is it ${x} ${x === 1 ? 'hour' : 'hours'} after the start?`, `${nm(k)} sets off on a walk at half past ${h}. What time is it ${x} ${x === 1 ? 'hour' : 'hours'} after leaving?`][k % 3],
      str: half(h + x),
      cands: () => [half(h + x + 1), half(h + x - 1), clock(h + x), clock(h + x + 1), half(h), half(h + x + 2), half(h + x - 2)],
      explain: `Adding ${x} to ${h} gives ${h + x > 12 ? h + x - 12 : h + x}, still half past.`,
      brute: () => { let t = h; for (let i = 0; i < x; i++) t = t === 12 ? 1 : t + 1; return `half past ${t}`; } }) },
  // Q14 days after
  { P: [[0, 3], [1, 4], [2, 5], [3, 2], [4, 3], [5, 2], [6, 1], [2, 6], [4, 4], [1, 5], [3, 6], [5, 4]],
    f: ([d, n], k) => ({
      q: k < 12 ? `This week, today is ${DAYS[d]}. Which day of the week comes ${n} ${n === 1 ? 'day' : 'days'} later?` : [`${nm(k)} points at the calendar: it is ${DAYS[d]}. Which day will it be ${n} ${n === 1 ? 'day' : 'days'} from now?`, `${nm(k)} is flying to see grandparents ${n} ${n === 1 ? 'day' : 'days'} from today, and today is ${DAYS[d]}. On which day is the flight?`, `A picnic is planned for ${n} ${n === 1 ? 'day' : 'days'} after ${DAYS[d]}. On which day is the picnic?`][k % 3],
      str: DAYS[(d + n) % 7],
      cands: () => [DAYS[(d + n + 1) % 7], DAYS[(d + n + 6) % 7], DAYS[(d + n + 2) % 7], DAYS[(d + n + 5) % 7], DAYS[(d + n + 3) % 7], DAYS[(d + n + 4) % 7]],
      explain: `Count ${n} ${n === 1 ? 'day' : 'days'} on from ${DAYS[d]} to reach ${DAYS[(d + n) % 7]}.`,
      brute: () => { let i = d; for (let j = 0; j < n; j++) i = (i + 1) % 7; return DAYS[i]; } }) },
  // Q15 months after
  { P: [[0, 3], [1, 2], [2, 5], [4, 4], [5, 3], [6, 2], [7, 4], [8, 3], [9, 2], [10, 5], [3, 6], [11, 3]],
    f: ([m, n], k) => ({
      q: k < 12 ? `Months of the year run January, February, March and so on. Which month is ${n} months after ${MONTHS[m]}?` : [`Months of the year run January, February, March and so on. ${nm(k)}'s sister was born ${n} months after ${MONTHS[m]} began. In which month is her birthday?`, `The calendar shows ${MONTHS[m]}. Which month will it show ${n} months from now?`, `${nm(k)} joins a chess club in ${MONTHS[m]}, and the course lasts ${n} months. In which month does the course finish?`][k % 3],
      str: MONTHS[(m + n) % 12],
      cands: () => [MONTHS[(m + n + 1) % 12], MONTHS[(m + n + 11) % 12], MONTHS[(m + n + 2) % 12], MONTHS[(m + n + 10) % 12], MONTHS[(m + n + 3) % 12], MONTHS[(m + n + 9) % 12]],
      explain: `Counting ${n} months on from ${MONTHS[m]} lands on ${MONTHS[(m + n) % 12]}.`,
      brute: () => { let i = m; for (let j = 0; j < n; j++) { i++; if (i === 12) i = 0; } return MONTHS[i]; } }) },
  // Q16 coins
  { P: [[2, 1, 3], [3, 2, 4], [1, 3, 2], [4, 1, 5], [2, 4, 1], [3, 3, 3], [5, 2, 2], [1, 5, 4], [4, 3, 1], [2, 2, 6], [3, 1, 7], [5, 1, 3]],
    f: ([a, b, c], k) => ({
      q: `${k < 12 ? 'Noa' : nm(k, 7)}'s purse holds ${a} ten-cent ${a === 1 ? 'coin' : 'coins'}, ${b} five-cent ${b === 1 ? 'coin' : 'coins'} and ${c} one-cent ${c === 1 ? 'coin' : 'coins'}. What is the total value in cents?`,
      ans: 10 * a + 5 * b + c,
      cands: x => pos([a + b + c, x + 5, x - 5, x + 10, x - 10, x + 1, x - 1]),
      explain: `${10 * a} + ${5 * b} + ${c} = ${10 * a + 5 * b + c}.`,
      brute: () => { let t = 0; for (let i = 0; i < a; i++) t += 10; for (let i = 0; i < b; i++) t += 5; for (let i = 0; i < c; i++) t += 1; return t; } }) },
  // Q17 number line jumps
  { P: [[5, 7, 3], [8, 6, 4], [10, 9, 5], [12, 5, 8], [6, 8, 7], [15, 4, 9], [9, 9, 6], [11, 7, 10], [4, 12, 5], [14, 6, 3], [7, 10, 9], [13, 8, 6]],
    f: ([s, a, b], k) => ({
      q: `On a number line, a ${k < 12 ? 'frog' : ['frog', 'bunny', 'grasshopper', 'toad', 'cricket'][k % 5]} starts at ${s}. It leaps ${a} steps right and then ${b} steps back left. Which number does it land on?`,
      ans: s + a - b,
      cands: x => pos([s + a + b, x + 1, x - 1, x + 2, x - 2, s + b - a, a - b + 1]),
      explain: `${s} + ${a} = ${s + a}, then ${s + a} − ${b} = ${s + a - b}.`,
      brute: () => { let p = s; for (let i = 0; i < a; i++) p++; for (let i = 0; i < b; i++) p--; return p; } }) },
  // Q18 line: how many behind
  { P: [[12, 5], [15, 9], [10, 4], [18, 7], [14, 6], [20, 8], [11, 3], [16, 10], [13, 5], [17, 12], [19, 11], [9, 6]],
    f: ([n, p], k) => ({
      q: `${n} pupils wait in a queue, and ${nm(k)} is ${ORD(p)} from the front. How many pupils stand after ${nm(k)}?`,
      ans: n - p,
      cands: x => pos([n - p + 1, n - p - 1, n - p + 2, p - 1, n, n - p - 2, n + p]),
      explain: `${p} children are at the front, including ${nm(k)}. ${n} − ${p} = ${n - p} are behind.`,
      brute: () => { let c = 0; for (let pos2 = p + 1; pos2 <= n; pos2++) c++; return c; } }) },
  // Q19 tally marks
  { P: [[2, 3], [3, 1], [4, 2], [1, 4], [3, 3], [2, 2], [5, 1], [4, 4], [1, 3], [3, 2], [2, 4], [5, 3]],
    f: ([g, r], k) => ({
      q: k < 12 ? `A tally sheet has ${g} bundled ${g === 1 ? 'group' : 'groups'} of five and ${r} loose ${r === 1 ? 'stroke' : 'strokes'}. How many strokes is that in total?` : [`${nm(k)} tallies votes for a class pet: ${g} bundled ${g === 1 ? 'group' : 'groups'} of five plus ${r} loose ${r === 1 ? 'stroke' : 'strokes'}. How many votes were cast?`, `On a chart there are ${g} bundled ${g === 1 ? 'group' : 'groups'} of five tally strokes and ${r} extra ${r === 1 ? 'stroke' : 'strokes'}. How many strokes are drawn in all?`, `For every ${['bird', 'car', 'dog', 'boat'][k % 4]} spotted, ${nm(k)} draws one stroke. The sheet shows ${g} bundled ${g === 1 ? 'group' : 'groups'} of five and ${r} extra ${r === 1 ? 'stroke' : 'strokes'}. How many ${['birds', 'cars', 'dogs', 'boats'][k % 4]} were spotted?`][k % 3],
      ans: 5 * g + r,
      cands: x => pos([g + r, 4 * g + r, 6 * g + r, x + 1, x - 1, x + 5, x - 5]),
      explain: `${g} ${g === 1 ? 'group' : 'groups'} of five is ${5 * g}, and ${r} more makes ${5 * g + r}.`,
      brute: () => { let t = 0; for (let i = 0; i < g; i++) t += 5; return t + r; } }) },
  // Q20 two-step
  { P: [[8, 7, 5], [9, 6, 4], [12, 8, 9], [10, 9, 6], [14, 5, 8], [7, 8, 6], [11, 9, 7], [13, 7, 9], [6, 9, 8], [15, 6, 10], [9, 9, 7], [16, 5, 12]],
    f: ([a, b, c], k) => ({
      q: `${nm(k)} begins with ${a} ${th(k, 8)}. A cousin adds ${b} more to the collection, and later ${c} go missing. How many ${th(k, 8)} are left with ${nm(k)}?`,
      ans: a + b - c,
      cands: x => pos([a + b + c, a + b, a - b + c, x + 1, x - 1, x + 2, x - 2, a + c - b]),
      explain: `${a} + ${b} = ${a + b}, then ${a + b} − ${c} = ${a + b - c}.`,
      brute: () => { let t = a; for (let i = 0; i < b; i++) t++; for (let i = 0; i < c; i++) t--; return t; } }) },
  // Q21 legs
  { P: [[2, 3], [3, 2], [4, 1], [1, 5], [3, 4], [2, 6], [5, 2], [4, 3], [1, 7], [3, 5], [5, 4], [2, 8]],
    f: ([d, b], k) => { const A = k < 12 ? ['dog', 'bird'] : [['dog', 'bird'], ['cow', 'hen'], ['cat', 'duck'], ['horse', 'goose'], ['pig', 'parrot']][k % 5]; return ({
      q: `On a farm there are ${d} ${A[0]}${d === 1 ? '' : 's'} and ${b} ${A[1]}${b === 1 ? '' : 's'}. Each ${A[0]} stands on 4 legs and each ${A[1]} on 2 legs. How many legs is that in total?`,
      ans: 4 * d + 2 * b,
      cands: x => pos([d + b, 2 * d + 4 * b, 4 * (d + b), 2 * (d + b), x + 2, x - 2, x + 4]),
      explain: `${d} × 4 = ${4 * d} and ${b} × 2 = ${2 * b}. ${4 * d} + ${2 * b} = ${4 * d + 2 * b}.`,
      brute: () => { let t = 0; for (let i = 0; i < d; i++) t += 4; for (let i = 0; i < b; i++) t += 2; return t; } }); } },
  // Q22 age puzzle
  { P: [[5, 2, 3], [6, 3, 4], [7, 1, 5], [4, 4, 2], [8, 2, 6], [5, 5, 3], [6, 1, 7], [7, 3, 2], [4, 3, 6], [8, 1, 4], [6, 4, 5], [5, 3, 8]],
    f: ([a, b, c], k) => ({
      q: `${nm(k)} turned ${a} this year, and ${nm(k, 1)} is ${b} ${b === 1 ? 'year' : 'years'} older. What age will ${nm(k, 1)} reach after another ${c} ${c === 1 ? 'year' : 'years'}?`,
      ans: a + b + c,
      cands: x => pos([a + b, a + c, b + c, x + 1, x - 1, x - c, x + 2]),
      explain: `${nm(k, 1)} is ${a} + ${b} = ${a + b} now, so in ${c} ${c === 1 ? 'year' : 'years'} ${a + b} + ${c} = ${a + b + c}.`,
      brute: () => { let o = a; o += b; for (let i = 0; i < c; i++) o++; return o; } }) },
  // Q23 buses needed
  { P: [[23, 5], [17, 4], [31, 10], [26, 6], [19, 5], [34, 8], [22, 7], [41, 10], [29, 6], [35, 9], [47, 10], [38, 8]],
    f: ([n, s], k) => ({
      q: `${n} pupils are travelling to a museum. One ${VEH[k < 12 ? k % 4 : k % 8][0]} seats ${s} pupils. At least how many ${VEH[k < 12 ? k % 4 : k % 8][1]} are needed so that nobody is left standing?`,
      ans: Math.ceil(n / s),
      cands: x => pos([x - 1, x + 1, x + 2, Math.floor(n / s) - 1, n - s, x - 2, x + 3]),
      explain: `${Math.floor(n / s)} full ${VEH[k < 12 ? k % 4 : k % 8][1]} are not enough, because ${n % s} pupils are left over, so we need one more: ${Math.ceil(n / s)}.`,
      brute: () => { let left = n, c = 0; while (left > 0) { left -= s; c++; } return c; } }) },
  // Q24 sum and difference
  { P: [[10, 2], [12, 4], [14, 2], [16, 6], [18, 4], [20, 8], [22, 6], [24, 2], [26, 10], [28, 4], [30, 6], [32, 8]],
    f: ([S, D], k) => ({
      q: k < 12 ? `I am thinking of two numbers. Together they make ${S}, and one exceeds the other by ${D}. Which is the larger number?` : [`Two secret numbers make ${S} when added, and one exceeds the other by ${D}. Which is the larger number?`, `${nm(k)} hides two numbers whose total is ${S}. One of them is ${D} greater than the other. What is the larger one?`, `Add two numbers and you get ${S}; subtract the smaller from the larger and you get ${D}. What is the larger number?`][k % 3],
      ans: (S + D) / 2,
      cands: x => pos([S / 2, x - D, x + D, S - D, x + 1, x - 1, x + 2]),
      explain: `The numbers are ${(S - D) / 2} and ${(S + D) / 2}: they add up to ${S} and differ by ${D}. The bigger is ${(S + D) / 2}.`,
      brute: () => { for (let b = 1; b < S; b++) if (b + (b - D) === S) return b; } }) },
];

// ---- Practice sets: P[12 + (paper-1)*4 + (set-1)], generated with a seeded PRNG (deterministic) ----
const mulberry = seed => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const distinctNums = (R, n, lo, hi) => { const s = new Set(); while (s.size < n) s.add(R(lo, hi)); return [...s]; };
const five = (R, r) => { let a = R(1, 9), b = R(1, 9); while (b === a) b = R(1, 9); const s = new Set([10 * a + b, 10 * b + a]); while (s.size < 5) s.add(R(11, 99)); return shuffle([...s], r); };
// generators: (R = random integer in [lo, hi], r = prng) => params
const GEN = [
  R => [R(3, 12), R(2, 12)],
  R => { const n = R(12, 30); return [n, R(3, Math.min(15, n - 3))]; },
  five,
  five,
  (R, r) => { const e = R(1, 5); return shuffle([...distinctNums(R, e, 1, 30).map(v => 2 * v), ...distinctNums(R, 6 - e, 0, 29).map(v => 2 * v + 1)], r); },
  R => [R(11, 89)],
  R => [R(1, 20), [2, 3, 4, 5, 6, 10][R(0, 5)]],
  R => [R(5, 30)],
  R => [2 * R(3, 30)],
  R => [R(2, 6), R(2, 10)],
  R => [['triangle', 'square', 'pentagon', 'hexagon'][R(0, 3)], R(2, 9)],
  R => [R(1, 12), R(1, 6)],
  R => [R(1, 12), R(1, 6)],
  R => [R(0, 6), R(2, 6)],
  R => [R(0, 11), R(2, 6)],
  R => [R(1, 5), R(1, 5), R(1, 8)],
  R => { const s = R(4, 15), a = R(4, 12); return [s, a, R(3, Math.min(12, s + a - 2))]; },
  R => { const n = R(9, 25); return [n, R(3, n - 2)]; },
  R => [R(1, 6), R(1, 4)],
  R => { const a = R(6, 16), b = R(5, 9); return [a, b, R(4, Math.min(12, a + b - 2))]; },
  R => [R(1, 6), R(1, 8)],
  R => [R(4, 9), R(1, 6), R(2, 8)],
  R => { for (;;) { const n = R(11, 49), s = R(4, 10); if (n % s) return [n, s]; } },
  R => { const S = 2 * R(5, 20), D = 2 * R(1, 10); return (S - D) / 2 >= 2 ? [S, D] : [S + 2 * D, D]; },
];
// what must differ inside one paper's group of 5 (original + 4 practice sets)
const grpKey = (p, qi) => qi === 2 ? Math.max(...p) : qi === 3 ? Math.min(...p) : qi === 4 ? p.reduce((a, b) => a + b, 0) : qi === 10 ? p[1] : qi === 9 ? p[0] * p[1] : qi === 15 || qi === 18 || qi === 20 ? p.join() : p[0];
function valid(t, p, idx) {
  try {
    const r = t.f(p, idx); let correct, wrong;
    if (r.str !== undefined) { correct = String(r.str); if (String(r.brute()) !== correct) return false; wrong = r.cands().map(String); }
    else { correct = String(r.ans); if (String(r.brute()) !== correct || !(r.ans > 0)) return false; wrong = r.cands(r.ans).map(String); }
    return /^\d+$/.test(correct) || new Set(wrong.filter(w => w !== correct)).size >= 4;
  } catch (e) { return false; }
}
T.forEach((t, qi) => {
  const rnd = mulberry(1000 + 7919 * (qi + 1)), R = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
  const usedKeys = new Set(t.P.map(p => JSON.stringify(p))), usedTexts = new Set(t.P.map((p, i) => t.f(p, i).q));
  for (let j = 0; j < 48; j++) {
    const paper = Math.floor(j / 4), idx = 12 + j;
    const grp = [t.P[paper], ...t.P.slice(12 + paper * 4, idx)];
    let best = null;
    for (let tries = 0; tries < 3000 && !best; tries++) {
      const p = GEN[qi](R, rnd);
      if (!valid(t, p, idx)) continue;
      if (grp.some(g => grpKey(g, qi) === grpKey(p, qi))) continue; // clearly different numbers inside the group
      const q = t.f(p, idx).q;
      if (usedTexts.has(q) && tries < 2500) continue; // prefer text not seen anywhere in this template
      if (usedKeys.has(JSON.stringify(p)) && tries < 1500) continue;
      best = p;
    }
    if (!best) throw new Error(`level0 Q${qi + 1}: cannot generate practice set ${j}`);
    t.P.push(best); usedKeys.add(JSON.stringify(best)); usedTexts.add(t.f(best, idx).q);
  }
});
module.exports = T;
