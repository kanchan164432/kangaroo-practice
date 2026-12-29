/* Kangaroo Corner: Tools & Calculators. Plain JS, no libraries, no eval, no network. */
(function () {
'use strict';

class Err extends Error { constructor(m, soft) { super(m); this.soft = !!soft; } }

/* ---------- exact rational numbers (BigInt) ---------- */
const babs = x => (x < 0n ? -x : x);
function bgcd(a, b) { a = babs(a); b = babs(b); while (b) { const t = a % b; a = b; b = t; } return a; }
function blcm(a, b) { return a / bgcd(a, b) * b; }
const p10 = k => 10n ** BigInt(k);
function mk(n, d) {
  if (d === 0n) throw new Err("A fraction can't have 0 on the bottom.");
  if (d < 0n) { n = -n; d = -d; }
  const g = bgcd(n, d) || 1n;
  return { n: n / g, d: d / g };
}
const radd = (a, b) => mk(a.n * b.d + b.n * a.d, a.d * b.d);
const rsub = (a, b) => mk(a.n * b.d - b.n * a.d, a.d * b.d);
const rmul = (a, b) => mk(a.n * b.n, a.d * b.d);
function rdiv(a, b) { if (b.n === 0n) throw new Err("You can't divide by zero."); return mk(a.n * b.d, a.d * b.n); }
const rcmp = (a, b) => { const x = a.n * b.d, y = b.n * a.d; return x < y ? -1 : x > y ? 1 : 0; };
const rint = n => ({ n: BigInt(n), d: 1n });
const rnum = r => Number(r.n) / Number(r.d);
const RZERO = rint(0);

function isqrt(n) {
  if (n < 2n) return n;
  let x = 1n << BigInt((n.toString(2).length + 1) >> 1);
  for (;;) { const y = (x + n / x) >> 1n; if (y >= x) return x; x = y; }
}
function ratSqrt(r) { // exact square root of a non-negative rational, or null
  if (r.n < 0n) return null;
  const a = isqrt(r.n), b = isqrt(r.d);
  return a * a === r.n && b * b === r.d ? { n: a, d: b } : null;
}

/* parse what a person might type: 3/4, 1 1/2, -2, 0.75, 1,000.5, 2e3 */
function parseRaw(s, label, pct) {
  label = label || 'that box';
  s = String(s == null ? '' : s).trim().replace(/\u2212/g, '-');
  if (pct) s = s.replace(/%$/, '').trim();
  if (s === '') throw new Err('Please fill in ' + label + '.', true);
  if (s.length > 60) throw new Err('The number in ' + label + ' is too long. Please use 60 characters or fewer.');
  if (/^[+-]?\d{1,3}(,\d{3})+(\.\d*)?$/.test(s)) s = s.replace(/,/g, '');
  const bad = () => new Err('"' + s + '" in ' + label + " isn't a number I understand. Try something like 3/4, 1 1/2, 0.5 or -2.");
  let m = /^([+-]?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
  if (m) {
    const w = BigInt(m[2]), nu = BigInt(m[3]), de = BigInt(m[4]);
    if (de === 0n) throw new Err("A fraction can't have 0 on the bottom.");
    const t = w * de + nu;
    return { n: m[1] === '-' ? -t : t, d: de, kind: 'mixed', text: s };
  }
  m = /^([+-]?)(\d+)\s*\/\s*(\d+)$/.exec(s);
  if (m) {
    const de = BigInt(m[3]);
    if (de === 0n) throw new Err("A fraction can't have 0 on the bottom.");
    const t = BigInt(m[2]);
    return { n: m[1] === '-' ? -t : t, d: de, kind: 'frac', text: s };
  }
  m = /^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d{1,2}))?$/.exec(s);
  if (!m || (m[2] + (m[3] || '')) === '') throw bad();
  const fr = m[3] || '';
  let n = BigInt(m[2] + fr), d = p10(fr.length);
  if (m[4]) { const e = parseInt(m[4], 10); if (e >= 0) n *= p10(e); else d *= p10(-e); }
  if (m[1] === '-') n = -n;
  return { n, d, kind: fr.length || m[4] ? 'dec' : 'int', text: s };
}
function parseRat(s, label, pct) { const r = parseRaw(s, label, pct); return mk(r.n, r.d); }
function parseOptRat(s, label, def, pct) { return String(s || '').trim() === '' ? def : parseRat(s, label, pct); }

/* ---------- number formatting ---------- */
function digitsToStr(q, e, sig) { // q has sig digits, value = q * 10^(e-sig+1)
  const digits = q.toString();
  if (e < -6 || e > 20) {
    let m = digits[0] + (digits.length > 1 ? '.' + digits.slice(1) : '');
    if (m.indexOf('.') >= 0) m = m.replace(/0+$/, '').replace(/\.$/, '');
    return m + 'e' + (e >= 0 ? '+' : '') + e;
  }
  let out;
  if (e >= 0) {
    const ip = digits.length > e + 1 ? digits.slice(0, e + 1) : digits + '0'.repeat(e + 1 - digits.length);
    const fp = digits.length > e + 1 ? digits.slice(e + 1) : '';
    out = fp ? ip + '.' + fp : ip;
  } else out = '0.' + '0'.repeat(-e - 1) + digits;
  if (out.indexOf('.') >= 0) out = out.replace(/0+$/, '').replace(/\.$/, '');
  return out;
}
function ratFmt(r, sig) {
  sig = sig || 12;
  if (r.n === 0n) return '0';
  const neg = r.n < 0n, n = babs(r.n), d = r.d;
  // exact when the decimal terminates and is short
  let dd = d, a2 = 0, a5 = 0;
  while (dd % 2n === 0n) { dd /= 2n; a2++; }
  while (dd % 5n === 0n) { dd /= 5n; a5++; }
  if (dd === 1n) {
    const k = Math.max(a2, a5), digs = (n * p10(k) / d).toString().padStart(k + 1, '0');
    if (digs.length <= 22) {
      let s = k ? digs.slice(0, digs.length - k) + '.' + digs.slice(digs.length - k) : digs;
      if (k) s = s.replace(/0+$/, '').replace(/\.$/, '');
      return (neg ? '-' : '') + s;
    }
  }
  let e = n.toString().length - d.toString().length;
  const ge = x => (x >= 0 ? n >= d * p10(x) : n * p10(-x) >= d);
  if (!ge(e)) e--;
  const k = sig - 1 - e;
  const num = k >= 0 ? n * p10(k) : n, den = k >= 0 ? d : d * p10(-k);
  let q = (2n * num + den) / (2n * den);
  if (q >= p10(sig)) { q /= 10n; e++; }
  return (neg ? '-' : '') + digitsToStr(q, e, sig);
}
function repDec(r) { // 1/6 -> 0.1(6)
  const neg = r.n < 0n, n = babs(r.n), d = r.d, ip = n / d;
  let rem = n % d;
  const sgn = neg ? '-' : '';
  if (rem === 0n) return sgn + ip;
  const digits = [], seen = new Map();
  while (rem !== 0n && !seen.has(rem) && digits.length < 60) {
    seen.set(rem, digits.length); rem *= 10n; digits.push(rem / d); rem %= d;
  }
  if (rem === 0n) return sgn + ip + '.' + digits.join('');
  if (seen.has(rem)) { const s = seen.get(rem); return sgn + ip + '.' + digits.slice(0, s).join('') + '(' + digits.slice(s).join('') + ')'; }
  return sgn + ip + '.' + digits.join('') + '...';
}
function group3(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function centsStr(c, neg) { // c: BigInt cents
  const s = c.toString().padStart(3, '0');
  return (neg && c > 0n ? '-' : '') + group3(s.slice(0, -2)) + '.' + s.slice(-2);
}
function moneyFmt(r) { // exact rational, round half up to cents
  const n = babs(r.n);
  return centsStr((2n * n * 100n + r.d) / (2n * r.d), r.n < 0n);
}
function moneyFloat(x) {
  if (!isFinite(x)) throw new Err('That number is too big for me to show.');
  return centsStr(BigInt(Math.round(Math.abs(x) * 100)), x < 0);
}
function fmtNum(x) { // floats, 12 significant digits, no 0.30000000000000004
  if (!isFinite(x)) return String(x);
  if (Number.isInteger(x) && Math.abs(x) < 1e21) return BigInt(x).toString();
  const n = Number(x.toPrecision(12));
  if (n === 0) return '0';
  const a = Math.abs(n);
  if (a >= 1e-6 && a < 1e21) return Number.isInteger(n) ? BigInt(n).toString() : String(n);
  return String(n);
}
const fracStr = (n, d) => (d === 1n ? n.toString() : n + '/' + d);
const pf = (n, d) => (n < 0n ? '(' + fracStr(n, d) + ')' : fracStr(n, d));
function mixedStr(r) {
  if (r.d === 1n || babs(r.n) < r.d) return null;
  const n = babs(r.n);
  return (r.n < 0n ? '-' : '') + n / r.d + ' ' + n % r.d + '/' + r.d;
}

/* ---------- 1. fractions ---------- */
function fracInputSteps(x, steps) {
  if (x.kind === 'mixed') steps.push(x.text + ' as an improper fraction = ' + x.n + '/' + x.d + '.');
  else if (x.kind === 'dec') steps.push(x.text + ' as a fraction = ' + x.n + '/' + x.d + '.');
}
function fracFinish(n, d, steps) {
  if (d < 0n) { n = -n; d = -d; }
  const g = bgcd(n, d) || 1n;
  if (n === 0n) steps.push('The top is 0, so the answer is 0.');
  else if (g > 1n) steps.push('Simplify: divide the top and bottom by ' + g + ' (their biggest common factor). ' + n + '/' + d + ' = ' + n / g + '/' + d / g + '.');
  else if (d !== 1n) steps.push('Check: nothing divides both ' + babs(n) + ' and ' + d + ', so this is already in simplest form.');
  const r = n === 0n ? RZERO : { n: n / g, d: d / g };
  const details = [];
  const mx = mixedStr(r);
  if (mx) details.push('As a mixed number: ' + mx);
  if (r.d !== 1n) details.push('As a decimal: ' + repDec(r));
  return { answer: fracStr(r.n, r.d), details, steps, data: r };
}
function fractionCalc(op, sa, sb) {
  const a = parseRaw(sa, 'the first fraction'), steps = [];
  fracInputSteps(a, steps);
  if (op === 'simplify') {
    steps.push('Biggest common factor of ' + babs(a.n) + ' and ' + a.d + ' is ' + (bgcd(a.n, a.d) || 1n) + '.');
    return fracFinish(a.n, a.d, steps);
  }
  const b = parseRaw(sb, 'the second fraction');
  fracInputSteps(b, steps);
  if (op === 'add' || op === 'sub') {
    const Lc = blcm(a.d, b.d), na = a.n * (Lc / a.d), nb = b.n * (Lc / b.d), s = op === 'add' ? na + nb : na - nb;
    steps.push('Make the bottom numbers (denominators) the same. The lowest common multiple of ' + a.d + ' and ' + b.d + ' is ' + Lc + '.');
    steps.push('Rewrite: ' + fracStr(a.n, a.d) + ' = ' + na + '/' + Lc + ' and ' + fracStr(b.n, b.d) + ' = ' + nb + '/' + Lc + '.');
    steps.push((op === 'add' ? 'Add' : 'Subtract') + ' the tops: ' + pf(na, 1n) + (op === 'add' ? ' + ' : ' - ') + pf(nb, 1n) + ' = ' + s + ', so we get ' + s + '/' + Lc + '.');
    return fracFinish(s, Lc, steps);
  }
  if (op === 'mul') {
    const n = a.n * b.n, d = a.d * b.d;
    steps.push('Multiply the tops: ' + pf(a.n, 1n) + ' x ' + pf(b.n, 1n) + ' = ' + n + '.');
    steps.push('Multiply the bottoms: ' + a.d + ' x ' + b.d + ' = ' + d + '.');
    return fracFinish(n, d, steps);
  }
  if (b.n === 0n) throw new Err("You can't divide by zero, so the second fraction can't be 0.");
  const fn = b.n < 0n ? -b.d : b.d, fd = babs(b.n);
  steps.push('Dividing by a fraction is the same as multiplying by its flip (reciprocal). The flip of ' + fracStr(b.n, b.d) + ' is ' + fracStr(fn, fd) + '.');
  const n = a.n * fn, d = a.d * fd;
  steps.push('Multiply the tops: ' + pf(a.n, 1n) + ' x ' + pf(fn, 1n) + ' = ' + n + '. Multiply the bottoms: ' + a.d + ' x ' + fd + ' = ' + d + '.');
  return fracFinish(n, d, steps);
}

/* ---------- 2. percentages ---------- */
function percentCalc(mode, v) {
  const steps = [], P = x => ratFmt(x) + '%';
  if (mode === 'of') {
    const x = parseRat(v.a, 'the percentage', true), y = parseRat(v.b, 'the number');
    const f = rdiv(x, rint(100)), ans = rmul(f, y);
    steps.push(P(x) + ' means ' + ratFmt(x) + ' / 100 = ' + ratFmt(f) + '.');
    steps.push('Multiply: ' + ratFmt(f) + ' x ' + ratFmt(y) + ' = ' + ratFmt(ans) + '.');
    return { answer: ratFmt(ans), details: [P(x) + ' of ' + ratFmt(y) + ' is ' + ratFmt(ans)], steps, data: ans };
  }
  if (mode === 'what') {
    const x = parseRat(v.a, 'the first number'), y = parseRat(v.b, 'the second number');
    if (y.n === 0n) throw new Err("You can't find a percentage of 0. Put a different number in the second box.");
    const f = rdiv(x, y), ans = rmul(f, rint(100));
    steps.push('Divide the part by the whole: ' + ratFmt(x) + ' / ' + ratFmt(y) + ' = ' + ratFmt(f) + '.');
    steps.push('Multiply by 100 to turn it into a percentage: ' + ratFmt(f) + ' x 100 = ' + ratFmt(ans) + '%.');
    return { answer: P(ans), details: [ratFmt(x) + ' is ' + P(ans) + ' of ' + ratFmt(y)], steps, data: ans };
  }
  if (mode === 'change') {
    const a = parseRat(v.a, 'the old value'), b = parseRat(v.b, 'the new value');
    if (a.n === 0n) throw new Err("Percent change from 0 can't be worked out (you'd divide by 0). Try a different starting value.");
    const diff = rsub(b, a), ans = rmul(rdiv(diff, { n: babs(a.n), d: a.d }), rint(100));
    steps.push('Change = new - old = ' + ratFmt(b) + ' - ' + ratFmt(a) + ' = ' + ratFmt(diff) + '.');
    steps.push('Divide by the old value: ' + ratFmt(diff) + ' / ' + ratFmt({ n: babs(a.n), d: a.d }) + ' = ' + ratFmt(rdiv(diff, { n: babs(a.n), d: a.d })) + '.');
    steps.push('Multiply by 100: ' + ratFmt(ans) + '%.');
    const word = ans.n > 0n ? 'increase' : ans.n < 0n ? 'decrease' : 'change';
    return { answer: ans.n === 0n ? 'No change (0%)' : P({ n: babs(ans.n), d: ans.d }) + ' ' + word, details: [], steps, data: ans };
  }
  // discount and sales tax
  const price = parseRat(v.a, 'the price'), dis = parseOptRat(v.b, 'the discount', RZERO, true), tax = parseOptRat(v.c, 'the tax rate', RZERO, true);
  if (price.n < 0n) throw new Err("The price can't be negative.");
  if (dis.n < 0n || rcmp(dis, rint(100)) > 0) throw new Err('The discount should be between 0% and 100%.');
  if (tax.n < 0n) throw new Err("The tax rate can't be negative.");
  const saved = rdiv(rmul(price, dis), rint(100)), sale = rsub(price, saved), taxAmt = rdiv(rmul(sale, tax), rint(100)), total = radd(sale, taxAmt);
  steps.push('Discount amount = ' + ratFmt(price) + ' x ' + ratFmt(dis) + '% = ' + moneyFmt(saved) + '.');
  steps.push('Price after discount = ' + ratFmt(price) + ' - ' + moneyFmt(saved) + ' = ' + moneyFmt(sale) + '.');
  steps.push('Tax = ' + moneyFmt(sale) + ' x ' + ratFmt(tax) + '% = ' + moneyFmt(taxAmt) + '.');
  steps.push('Total to pay = ' + moneyFmt(sale) + ' + ' + moneyFmt(taxAmt) + ' = ' + moneyFmt(total) + '.');
  return { answer: moneyFmt(total), details: ['You save ' + moneyFmt(saved), 'Price after discount: ' + moneyFmt(sale), 'Sales tax: ' + moneyFmt(taxAmt), 'Amounts are in the same currency as your price, rounded to 2 decimals.'], steps, data: { saved, sale, taxAmt, total } };
}

/* ---------- 3. unit converter (exact factors) ---------- */
const UNITS = {
  length: { base: 'metre', u: [['mm', 'millimetre (mm)', '0.001'], ['cm', 'centimetre (cm)', '0.01'], ['m', 'metre (m)', '1'], ['km', 'kilometre (km)', '1000'], ['in', 'inch (in)', '0.0254'], ['ft', 'foot (ft)', '0.3048'], ['yd', 'yard (yd)', '0.9144'], ['mi', 'mile (mi)', '1609.344'], ['nmi', 'nautical mile', '1852']] },
  weight: { base: 'kilogram', u: [['mg', 'milligram (mg)', '0.000001'], ['g', 'gram (g)', '0.001'], ['kg', 'kilogram (kg)', '1'], ['t', 'tonne (metric ton)', '1000'], ['oz', 'ounce (oz)', '0.028349523125'], ['lb', 'pound (lb)', '0.45359237'], ['st', 'stone (st)', '6.35029318'], ['ton', 'US short ton', '907.18474']] },
  volume: { base: 'litre', u: [['mL', 'millilitre (mL)', '0.001'], ['L', 'litre (L)', '1'], ['tsp', 'US teaspoon', '0.00492892159375'], ['tbsp', 'US tablespoon', '0.01478676478125'], ['floz', 'US fluid ounce', '0.0295735295625'], ['cup', 'US cup', '0.2365882365'], ['pt', 'US pint', '0.473176473'], ['qt', 'US quart', '0.946352946'], ['gal', 'US gallon', '3.785411784']] },
  speed: { base: 'metre per second', u: [['m/s', 'metres per second (m/s)', '1'], ['km/h', 'kilometres per hour (km/h)', '5/18'], ['mph', 'miles per hour (mph)', '0.44704'], ['kn', 'knots (kn)', '463/900'], ['ft/s', 'feet per second (ft/s)', '0.3048']] },
  area: { base: 'square metre', u: [['mm2', 'square millimetre (mm\u00b2)', '0.000001'], ['cm2', 'square centimetre (cm\u00b2)', '0.0001'], ['m2', 'square metre (m\u00b2)', '1'], ['ha', 'hectare (ha)', '10000'], ['km2', 'square kilometre (km\u00b2)', '1000000'], ['in2', 'square inch (in\u00b2)', '0.00064516'], ['ft2', 'square foot (ft\u00b2)', '0.09290304'], ['yd2', 'square yard (yd\u00b2)', '0.83612736'], ['ac', 'acre', '4046.8564224'], ['mi2', 'square mile (mi\u00b2)', '2589988.110336']] }
};
const TEMPS = [['C', 'Celsius (\u00b0C)'], ['F', 'Fahrenheit (\u00b0F)'], ['K', 'Kelvin (K)']];
function unitFactor(cat, id) { const u = UNITS[cat].u.find(x => x[0] === id); return { id, name: u[1], f: parseRat(u[2]) }; }
const R9 = { n: 9n, d: 5n }, R5 = { n: 5n, d: 9n }, R32 = rint(32), K0 = parseRat('273.15');
function toCelsius(v, from) { return from === 'C' ? v : from === 'F' ? rmul(rsub(v, R32), R5) : rsub(v, K0); }
function fromCelsius(c, to) { return to === 'C' ? c : to === 'F' ? radd(rmul(c, R9), R32) : radd(c, K0); }
function tempConvert(v, from, to) { return fromCelsius(toCelsius(v, from), to); }
function unitCalc(cat, v) {
  const x = parseRat(v.value, 'the value'), steps = [];
  if (cat === 'temperature') {
    const c = toCelsius(x, v.from);
    if (rcmp(c, parseRat('-273.15')) < 0) throw new Err("That's colder than absolute zero (-273.15 \u00b0C), which can't happen. Try a higher temperature.");
    const out = fromCelsius(c, v.to), nm = id => TEMPS.find(t => t[0] === id)[1];
    if (v.from === v.to) steps.push('Both units are the same, so the number stays the same.');
    else {
      if (v.from === 'F') steps.push('To get Celsius from Fahrenheit: (F - 32) x 5/9 = (' + ratFmt(x) + ' - 32) x 5/9 = ' + ratFmt(c) + ' \u00b0C.');
      if (v.from === 'K') steps.push('To get Celsius from Kelvin: K - 273.15 = ' + ratFmt(x) + ' - 273.15 = ' + ratFmt(c) + ' \u00b0C.');
      if (v.to === 'F') steps.push('To get Fahrenheit from Celsius: C x 9/5 + 32 = ' + ratFmt(c) + ' x 9/5 + 32 = ' + ratFmt(out) + ' \u00b0F.');
      if (v.to === 'K') steps.push('To get Kelvin from Celsius: C + 273.15 = ' + ratFmt(c) + ' + 273.15 = ' + ratFmt(out) + ' K.');
    }
    const details = TEMPS.filter(t => t[0] !== v.to).map(t => 'Also ' + ratFmt(tempConvert(x, v.from, t[0])) + ' ' + t[1]);
    return { answer: ratFmt(out) + ' ' + nm(v.to).replace(/.*\((.*)\)/, '$1'), details, steps, data: out };
  }
  const from = unitFactor(cat, v.from), to = unitFactor(cat, v.to), base = UNITS[cat].base;
  const inBase = rmul(x, from.f), out = rdiv(inBase, to.f);
  steps.push('1 ' + from.name + ' = ' + ratFmt(from.f) + ' ' + base + ' (our common unit).');
  steps.push('Change to ' + base + ': ' + ratFmt(x) + ' x ' + ratFmt(from.f) + ' = ' + ratFmt(inBase) + '.');
  steps.push('1 ' + to.name + ' = ' + ratFmt(to.f) + ' ' + base + '. Divide: ' + ratFmt(inBase) + ' / ' + ratFmt(to.f) + ' = ' + ratFmt(out) + '.');
  const short = n => n.replace(/^.*\(([^)]*)\)$/, '$1');
  const details = UNITS[cat].u.filter(u => u[0] !== v.to).map(u => 'Also ' + ratFmt(rdiv(inBase, parseRat(u[2]))) + ' ' + short(u[1]));
  return { answer: ratFmt(out) + ' ' + short(to.name), details, steps, data: out };
}

/* ---------- 4. average ---------- */
function parseList(s, label, max) {
  const parts = String(s || '').trim().split(/[\s,;]+/).filter(Boolean);
  if (!parts.length) throw new Err('Please type some ' + label + ', separated by spaces or commas.', true);
  if (parts.length > max) throw new Err('That is a lot! Please use ' + max + ' values or fewer.');
  return parts.map((p, i) => parseRaw(p, 'value ' + (i + 1)));
}
function averageCalc(text) {
  const items = parseList(text, 'numbers', 500).map(r => mk(r.n, r.d));
  const sorted = items.slice().sort(rcmp), n = items.length;
  let sum = RZERO; items.forEach(x => { sum = radd(sum, x); });
  const mean = rdiv(sum, rint(n));
  const median = n % 2 ? sorted[(n - 1) / 2] : rdiv(radd(sorted[n / 2 - 1], sorted[n / 2]), rint(2));
  const counts = [];
  sorted.forEach(x => { const l = counts[counts.length - 1]; if (l && rcmp(l.v, x) === 0) l.c++; else counts.push({ v: x, c: 1 }); });
  const top = Math.max.apply(null, counts.map(c => c.c));
  const modes = top > 1 ? counts.filter(c => c.c === top).map(c => c.v) : [];
  const range = rsub(sorted[n - 1], sorted[0]);
  const list = a => a.slice(0, 40).map(x => ratFmt(x)).join(', ') + (a.length > 40 ? ', ...' : '');
  const steps = [
    'Sorted from smallest to biggest: ' + list(sorted) + '.',
    'Mean: add them all up (' + ratFmt(sum) + ') and divide by how many there are (' + n + '): ' + ratFmt(sum) + ' / ' + n + ' = ' + ratFmt(mean) + '.',
    n % 2 ? 'Median: the middle number of the sorted list (number ' + (n + 1) / 2 + ' of ' + n + ') is ' + ratFmt(median) + '.'
      : 'Median: there are two middle numbers, ' + ratFmt(sorted[n / 2 - 1]) + ' and ' + ratFmt(sorted[n / 2]) + '. Half-way between them is ' + ratFmt(median) + '.',
    modes.length ? 'Mode: the most common value' + (modes.length > 1 ? 's are ' : ' is ') + list(modes) + ' (appears ' + top + ' times).' : 'Mode: no value appears more than once, so there is no mode.',
    'Range: biggest minus smallest = ' + ratFmt(sorted[n - 1]) + ' - ' + ratFmt(sorted[0]) + ' = ' + ratFmt(range) + '.'
  ];
  return { answer: 'Mean = ' + ratFmt(mean), details: ['Median = ' + ratFmt(median), modes.length ? 'Mode = ' + list(modes) : 'Mode = none', 'Range = ' + ratFmt(range), 'Sum = ' + ratFmt(sum) + ', count = ' + n, 'Smallest = ' + ratFmt(sorted[0]) + ', largest = ' + ratFmt(sorted[n - 1])], steps, data: { mean, median, modes, range, sum, n, min: sorted[0], max: sorted[n - 1] } };
}

/* ---------- 5. GCD and LCM ---------- */
function factorise(n) { // n: Number integer >= 1, <= 1e12
  const f = [];
  for (let p = 2; p * p <= n; p += p === 2 ? 1 : 2) {
    if (n % p === 0) { let e = 0; while (n % p === 0) { n /= p; e++; } f.push([p, e]); }
  }
  if (n > 1) f.push([n, 1]);
  return f;
}
const sup = e => (e === 1 ? '' : '^' + e);
const facStr = (n, f) => (n === 1 ? '1' : f.map(x => x[0] + sup(x[1])).join(' x '));
function gcdLcmCalc(text) {
  const raws = parseList(text, 'whole numbers', 8);
  const nums = raws.map((r, i) => {
    if (r.d !== 1n && (r.n % r.d !== 0n)) throw new Err('Whole numbers only please: "' + r.text + '" has a fraction or decimal part.');
    const v = r.n / r.d;
    if (v < 1n) throw new Err('Please use whole numbers 1 or bigger. "' + r.text + '" is not allowed.');
    if (v > 1000000000000n) throw new Err('Please keep numbers up to 1,000,000,000,000 (one trillion).');
    return Number(v);
  });
  const facs = nums.map(factorise), steps = [];
  nums.forEach((n, i) => steps.push('Prime factors of ' + n + ': ' + facStr(n, facs[i]) + (facs[i].length === 1 && facs[i][0][1] === 1 ? ' (a prime number)' : '') + '.'));
  if (nums.length === 1) {
    const n = nums[0];
    return { answer: n + ' = ' + facStr(n, facs[0]), details: [n === 1 ? '1 is neither prime nor composite.' : facs[0].length === 1 && facs[0][0][1] === 1 ? n + ' is a prime number.' : n + ' is a composite number.', 'Add a second number to find the GCD and LCM.'], steps, data: { factors: facs[0] } };
  }
  const primes = [...new Set([].concat(...facs.map(f => f.map(x => x[0]))))].sort((a, b) => a - b);
  const expo = (f, p) => { const x = f.find(y => y[0] === p); return x ? x[1] : 0; };
  let g = 1n, l = 1n; const gparts = [], lparts = [];
  primes.forEach(p => {
    const es = facs.map(f => expo(f, p)), mn = Math.min.apply(null, es), mx = Math.max.apply(null, es);
    if (mn > 0) { g *= BigInt(p) ** BigInt(mn); gparts.push(p + sup(mn)); }
    l *= BigInt(p) ** BigInt(mx); lparts.push(p + sup(mx));
  });
  steps.push('GCD: take only the primes that appear in every number, each with its smallest power: ' + (gparts.length ? gparts.join(' x ') + ' = ' + g : 'there are none, so the GCD is 1') + '.');
  steps.push('LCM: take every prime that appears anywhere, each with its biggest power: ' + lparts.join(' x ') + ' = ' + l + '.');
  if (nums.length === 2) {
    let a = BigInt(Math.max(nums[0], nums[1])), b = BigInt(Math.min(nums[0], nums[1]));
    const eu = [];
    while (b) { eu.push(a + ' = ' + a / b + ' x ' + b + ' + ' + a % b); const t = a % b; a = b; b = t; }
    steps.push('Check with Euclid\'s method (keep dividing, the last non-zero remainder is the GCD): ' + eu.slice(0, 30).join('; ') + ' \u2192 GCD ' + a + '.');
  }
  return { answer: 'GCD = ' + g + ', LCM = ' + l, details: [g === 1n ? 'The numbers are coprime (they share no factor except 1).' : 'GCD is the biggest number that divides all of them; LCM is the smallest number they all divide.'], steps, data: { gcd: g, lcm: l, factors: facs } };
}

/* ---------- 6. area and perimeter ---------- */
const UNIT_SUFFIX = ['', 'mm', 'cm', 'm', 'km', 'in', 'ft', 'yd', 'mi'];
function posNum(s, label) {
  const r = parseRat(s, label);
  if (r.n <= 0n) throw new Err('The ' + label + ' needs to be bigger than 0.');
  return rnum(r);
}
const SHAPES = {
  square: { label: 'Square', f: [['s', 'side length']], run(x, u) {
    const A = x.s * x.s, P = 4 * x.s; return { A, P, form: ['Area = side x side', 'Perimeter = 4 x side'], steps: ['Area = ' + fmtNum(x.s) + ' x ' + fmtNum(x.s) + ' = ' + fmtNum(A) + u + '\u00b2', 'Perimeter = 4 x ' + fmtNum(x.s) + ' = ' + fmtNum(P) + u] }; } },
  rectangle: { label: 'Rectangle', f: [['l', 'length'], ['w', 'width']], run(x, u) {
    const A = x.l * x.w, P = 2 * (x.l + x.w); return { A, P, form: ['Area = length x width', 'Perimeter = 2 x (length + width)'], steps: ['Area = ' + fmtNum(x.l) + ' x ' + fmtNum(x.w) + ' = ' + fmtNum(A) + u + '\u00b2', 'Perimeter = 2 x (' + fmtNum(x.l) + ' + ' + fmtNum(x.w) + ') = ' + fmtNum(P) + u] }; } },
  triangle3: { label: 'Triangle (three sides)', f: [['a', 'side a'], ['b', 'side b'], ['c', 'side c']], run(x, u) {
    const { a, b, c } = x;
    const q = [a, b, c].sort((m, n) => n - m);
    if (q[1] + q[2] <= q[0] * (1 + 1e-12)) throw new Err("These three sides can't make a triangle: the two shorter sides must add up to more than the longest side.");
    const s = (a + b + c) / 2, P = a + b + c;
    const A = Math.sqrt((q[0] + (q[1] + q[2])) * (q[2] - (q[0] - q[1])) * (q[2] + (q[0] - q[1])) * (q[0] + (q[1] - q[2]))) / 4; // Kahan's stable form of Heron's formula
    return { A, P, form: ["Perimeter = a + b + c", "Area (Heron's formula) = \u221a( s x (s-a) x (s-b) x (s-c) ), where s = half the perimeter"], steps: ['Perimeter = ' + fmtNum(a) + ' + ' + fmtNum(b) + ' + ' + fmtNum(c) + ' = ' + fmtNum(P) + u, 's = ' + fmtNum(P) + ' / 2 = ' + fmtNum(s), 'Area = \u221a(' + fmtNum(s) + ' x ' + fmtNum(s - a) + ' x ' + fmtNum(s - b) + ' x ' + fmtNum(s - c) + ') = ' + fmtNum(A) + u + '\u00b2'] }; } },
  triangleBH: { label: 'Triangle (base and height)', f: [['b', 'base'], ['h', 'height (straight up from the base)']], run(x, u) {
    const A = x.b * x.h / 2; return { A, P: null, form: ['Area = \u00bd x base x height', 'Perimeter needs all three sides, so use the "three sides" option for that.'], steps: ['Area = \u00bd x ' + fmtNum(x.b) + ' x ' + fmtNum(x.h) + ' = ' + fmtNum(A) + u + '\u00b2'] }; } },
  right: { label: 'Right-angled triangle', f: [['a', 'leg a'], ['b', 'leg b']], run(x, u) {
    const c = Math.sqrt(x.a * x.a + x.b * x.b), A = x.a * x.b / 2, P = x.a + x.b + c;
    return { A, P, extra: c, form: ['Hypotenuse = \u221a(a\u00b2 + b\u00b2)  (Pythagoras)', 'Area = \u00bd x a x b', 'Perimeter = a + b + hypotenuse'], steps: ['Hypotenuse = \u221a(' + fmtNum(x.a) + '\u00b2 + ' + fmtNum(x.b) + '\u00b2) = ' + fmtNum(c) + u, 'Area = \u00bd x ' + fmtNum(x.a) + ' x ' + fmtNum(x.b) + ' = ' + fmtNum(A) + u + '\u00b2', 'Perimeter = ' + fmtNum(x.a) + ' + ' + fmtNum(x.b) + ' + ' + fmtNum(c) + ' = ' + fmtNum(P) + u] }; } },
  parallelogram: { label: 'Parallelogram', f: [['b', 'base'], ['h', 'height (straight up, not the slanted side)'], ['s', 'slanted side']], run(x, u) {
    const A = x.b * x.h, P = 2 * (x.b + x.s); return { A, P, form: ['Area = base x height', 'Perimeter = 2 x (base + slanted side)'], steps: ['Area = ' + fmtNum(x.b) + ' x ' + fmtNum(x.h) + ' = ' + fmtNum(A) + u + '\u00b2', 'Perimeter = 2 x (' + fmtNum(x.b) + ' + ' + fmtNum(x.s) + ') = ' + fmtNum(P) + u] }; } },
  trapezoid: { label: 'Trapezoid (trapezium)', f: [['a', 'parallel side a'], ['b', 'parallel side b'], ['h', 'height between them'], ['c', 'slanted side c (optional, for perimeter)', true], ['d', 'slanted side d (optional, for perimeter)', true]], run(x, u) {
    const A = (x.a + x.b) / 2 * x.h, hasP = x.c != null && x.d != null, P = hasP ? x.a + x.b + x.c + x.d : null;
    const st = ['Area = (' + fmtNum(x.a) + ' + ' + fmtNum(x.b) + ') / 2 x ' + fmtNum(x.h) + ' = ' + fmtNum(A) + u + '\u00b2'];
    if (hasP) st.push('Perimeter = ' + fmtNum(x.a) + ' + ' + fmtNum(x.b) + ' + ' + fmtNum(x.c) + ' + ' + fmtNum(x.d) + ' = ' + fmtNum(P) + u);
    return { A, P, form: ['Area = (a + b) / 2 x height', 'Perimeter = a + b + c + d'], steps: st }; } },
  circle: { label: 'Circle', f: [['r', 'radius (centre to edge)']], run(x, u) {
    const A = Math.PI * x.r * x.r, P = 2 * Math.PI * x.r;
    return { A, P, perimeterName: 'Circumference', form: ['Area = \u03c0 x radius\u00b2', 'Circumference = 2 x \u03c0 x radius', '\u03c0 is about 3.14159265'], steps: ['Area = \u03c0 x ' + fmtNum(x.r) + '\u00b2 = ' + fmtNum(A) + u + '\u00b2', 'Circumference = 2 x \u03c0 x ' + fmtNum(x.r) + ' = ' + fmtNum(P) + u] }; } },
  polygon: { label: 'Regular polygon', f: [['n', 'number of sides (3 to 100)'], ['s', 'side length']], run(x, u) {
    if (!Number.isInteger(x.n) || x.n < 3 || x.n > 100) throw new Err('The number of sides must be a whole number from 3 to 100.');
    const A = x.n * x.s * x.s / (4 * Math.tan(Math.PI / x.n)), P = x.n * x.s;
    return { A, P, form: ['Perimeter = number of sides x side length', 'Area = n x side\u00b2 / (4 x tan(180\u00b0 / n))'], steps: ['Perimeter = ' + fmtNum(x.n) + ' x ' + fmtNum(x.s) + ' = ' + fmtNum(P) + u, 'Area = ' + fmtNum(x.n) + ' x ' + fmtNum(x.s) + '\u00b2 / (4 x tan(180\u00b0 / ' + fmtNum(x.n) + ')) = ' + fmtNum(A) + u + '\u00b2'] }; } }
};
function shapeCalc(shape, v) {
  const sh = SHAPES[shape], x = {};
  sh.f.forEach(f => { const raw = String(v[f[0]] == null ? '' : v[f[0]]).trim(); if (f[2] && raw === '') x[f[0]] = null; else x[f[0]] = posNum(raw, f[1].replace(/ \(.*$/, '')); });
  if (shape === 'trapezoid' && ((x.c == null) !== (x.d == null))) throw new Err('For the perimeter, fill in both slanted sides (c and d), or leave both empty.');
  const u = v.unit ? ' ' + v.unit : '', r = sh.run(x, u);
  const details = r.form.slice();
  const out = { answer: 'Area = ' + fmtNum(r.A) + u + '\u00b2', details: [], steps: r.steps, data: r };
  if (r.P != null) out.answer += ', ' + (r.perimeterName || 'Perimeter') + ' = ' + fmtNum(r.P) + u;
  out.details = ['Formulas used:'].concat(details.map(d => '  ' + d));
  return out;
}

/* ---------- 7. time and date ---------- */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function dfc(y, m, d) {
  y -= m <= 2 ? 1 : 0;
  const era = Math.floor(y / 400), yoe = y - era * 400, doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy - 719468;
}
function cfd(z) {
  z += 719468;
  const era = Math.floor(z / 146097), doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const y = yoe + era * 400, doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153), d = doy - Math.floor((153 * mp + 2) / 5) + 1, m = mp < 10 ? mp + 3 : mp - 9;
  return [y + (m <= 2 ? 1 : 0), m, d];
}
const isLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const dim = (y, m) => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
function parseDate(s, label) {
  s = String(s || '').trim();
  if (!s) throw new Err('Please pick ' + label + '.', true);
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (!m) throw new Err('Please enter ' + label + ' as year-month-day, like 2025-03-27.');
  const y = +m[1], mo = +m[2], d = +m[3];
  if (y < 1 || mo < 1 || mo > 12 || d < 1 || d > dim(y, mo)) throw new Err(label.charAt(0).toUpperCase() + label.slice(1) + ' (' + s + ") isn't a real calendar date.");
  return dfc(y, mo, d);
}
const wday = z => (((z + 4) % 7) + 7) % 7;
function dateStr(z) { const [y, m, d] = cfd(z); return WEEKDAYS[wday(z)] + ', ' + d + ' ' + MONTHS[m - 1] + ' ' + y; }
function addMonths(z, k) { // days number -> days number, day clamped to month end
  const [y, m, d] = cfd(z), t = y * 12 + (m - 1) + k, ny = Math.floor(t / 12), nm = t - ny * 12 + 1;
  return dfc(ny, nm, Math.min(d, dim(ny, nm)));
}
function ymd(s, e) { // s <= e
  const [sy, sm] = cfd(s), [ey, em] = cfd(e);
  let k = (ey - sy) * 12 + (em - sm);
  if (addMonths(s, k) > e) k--;
  return { years: Math.floor(k / 12), months: k % 12, days: e - addMonths(s, k), totalMonths: k };
}
function weekdaysBetween(s, e) { // Mon-Fri days in [s, e)
  const n = e - s, full = Math.floor(n / 7);
  let c = full * 5;
  for (let z = s + full * 7; z < e; z++) { const w = wday(z); if (w !== 0 && w !== 6) c++; }
  return c;
}
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
function ymdStr(r) { return [plural(r.years, 'year'), plural(r.months, 'month'), plural(r.days, 'day')].join(', '); }
function parseTime(s, label) {
  s = String(s || '').trim();
  if (!s) throw new Err('Please enter ' + label + '.', true);
  const m = /^(\d{1,2}):(\d{2})\s*([ap]m)?$/i.exec(s);
  if (!m) throw new Err('Please enter ' + label + ' like 14:30 or 2:30 pm.');
  let h = +m[1]; const mi = +m[2];
  if (m[3]) { if (h < 1 || h > 12) throw new Err('With am/pm the hour must be 1 to 12.'); h = h % 12 + (m[3].toLowerCase() === 'pm' ? 12 : 0); }
  if (h > 23 || mi > 59) throw new Err(label.charAt(0).toUpperCase() + label.slice(1) + " isn't a real time of day.");
  return h * 60 + mi;
}
const hm = t => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
function dateCalc(mode, v) {
  const steps = [];
  if (mode === 'between') {
    let s = parseDate(v.a, 'the start date'), e = parseDate(v.b, 'the end date');
    const swapped = e < s; if (swapped) { const t = s; s = e; e = t; }
    const incl = v.incl === 'yes', days = e - s + (incl ? 1 : 0), r = ymd(s, e);
    steps.push('Start: ' + dateStr(s) + '. End: ' + dateStr(e) + (swapped ? ' (I swapped them so the start comes first).' : '.'));
    steps.push('Count the days from the start to the end: ' + (e - s) + (incl ? ', plus 1 because the end date is included = ' + days : '') + '.');
    steps.push(days + ' days = ' + Math.floor(days / 7) + ' weeks and ' + days % 7 + ' days.');
    steps.push('In calendar terms: ' + ymdStr(r) + '.');
    const wd = weekdaysBetween(s, e + (incl ? 1 : 0));
    return { answer: plural(days, 'day'), details: [plural(Math.floor(days / 7), 'week') + ' and ' + plural(days % 7, 'day'), ymdStr(r), plural(wd, 'weekday') + ' (Monday to Friday) in that range'], steps, data: { days, r, wd } };
  }
  if (mode === 'add') {
    const s = parseDate(v.a, 'the start date'), nr = parseRat(v.n, 'the number of days');
    if (nr.d !== 1n) throw new Err('Please use a whole number of days.');
    const n = Number(nr.n) * (v.dir === 'sub' ? -1 : 1);
    if (Math.abs(n) > 3000000) throw new Err('That is too many days. Please use less than 3,000,000.');
    const z = s + n, [y] = cfd(z);
    if (y < 1 || y > 9999) throw new Err('That lands outside the years 1 to 9999.');
    steps.push('Start: ' + dateStr(s) + '.');
    steps.push((n >= 0 ? 'Add ' : 'Go back ') + Math.abs(n) + ' days (' + Math.floor(Math.abs(n) / 7) + ' weeks and ' + Math.abs(n) % 7 + ' days).');
    steps.push('That gives ' + dateStr(z) + '.');
    return { answer: dateStr(z), details: [], steps, data: { z } };
  }
  if (mode === 'age') {
    const b = parseDate(v.a, 'the birth date'), t = parseDate(v.b, 'the "as of" date');
    if (t < b) throw new Err('That birth date is after the "as of" date. Please check them.');
    const r = ymd(b, t), total = t - b, nb = addMonths(b, 12 * (r.years + 1)), until = nb - t;
    steps.push('Born ' + dateStr(b) + '; as of ' + dateStr(t) + '.');
    steps.push('Whole years: ' + r.years + '. Then ' + plural(r.months, 'month') + ' and ' + plural(r.days, 'day') + ' since the last birthday.');
    steps.push('Total days alive: ' + total + ' (about ' + Math.floor(total / 7) + ' weeks).');
    steps.push('Next birthday (' + (r.years + 1) + '): ' + dateStr(nb) + ', which is in ' + plural(until, 'day') + '.');
    const bday = r.months === 0 && r.days === 0 && r.years > 0;
    return { answer: ymdStr(r), details: [(bday ? 'Happy birthday! ' : '') + 'Age in years: ' + r.years, 'Total days: ' + total, 'Next birthday in ' + plural(until, 'day'), 'If the birthday is 29 February, non-leap years count it on 28 February.'], steps, data: { r, total, until } };
  }
  if (mode === 'span') {
    const a = parseTime(v.a, 'the start time'), b = parseTime(v.b, 'the end time');
    const d = (b - a + 1440) % 1440;
    steps.push(hm(a) + ' is ' + a + ' minutes after midnight and ' + hm(b) + ' is ' + b + ' minutes after midnight.');
    steps.push(b >= a ? 'Subtract: ' + b + ' - ' + a + ' = ' + d + ' minutes.' : 'The end is earlier than the start, so it must be the next day: ' + b + ' + 1440 - ' + a + ' = ' + d + ' minutes.');
    return { answer: Math.floor(d / 60) + ' h ' + d % 60 + ' min', details: [d + ' minutes in total', fmtNum(d / 60) + ' hours as a decimal', b < a ? 'This crosses midnight.' : (d === 0 ? 'The two times are the same, so the gap is 0. For a full day, that would be 24 h.' : '')].filter(Boolean), steps, data: { minutes: d } };
  }
  // shift: time +/- hours and minutes
  const t = parseTime(v.a, 'the time'), h = parseRat(v.h || '0', 'the hours'), mi = parseRat(v.m || '0', 'the minutes');
  if (h.d !== 1n || mi.d !== 1n || h.n < 0n || mi.n < 0n) throw new Err('Please use whole numbers (0 or more) for hours and minutes.');
  const delta = (Number(h.n) * 60 + Number(mi.n)) * (v.dir === 'sub' ? -1 : 1), tot = t + delta;
  const days = Math.floor(tot / 1440), res = tot - days * 1440;
  steps.push('Change the amount to minutes: ' + h.n + ' h ' + mi.n + ' min = ' + Math.abs(delta) + ' minutes.');
  steps.push(hm(t) + ' is ' + t + ' minutes after midnight; ' + (delta >= 0 ? 'add' : 'subtract') + ' to get ' + tot + '.');
  steps.push(days === 0 ? 'That is ' + hm(res) + ' on the same day.' : 'Wrap around the 24-hour clock: ' + hm(res) + ' (' + plural(Math.abs(days), 'day') + (days > 0 ? ' later' : ' earlier') + ').');
  return { answer: hm(res) + (days > 0 ? ' (+' + days + ' day' + (days > 1 ? 's' : '') + ')' : days < 0 ? ' (' + days + ' day' + (days < -1 ? 's' : '') + ')' : ''), details: [], steps, data: { res, days } };
}

/* ---------- 8. interest ---------- */
function interestCalc(mode, v) {
  const P = parseRat(v.p, 'the starting amount'), rate = parseRat(v.r, 'the interest rate', true), steps = [];
  if (P.n < 0n) throw new Err("The starting amount can't be negative.");
  if (rate.n < 0n || rcmp(rate, rint(1000)) > 0) throw new Err('Please use an interest rate between 0% and 1000%.');
  let t = parseRat(v.t, 'the time');
  if (t.n < 0n) throw new Err("The time can't be negative.");
  if (v.tu === 'm') { t = rdiv(t, rint(12)); }
  if (rcmp(t, rint(1000)) > 0) throw new Err('Please use a time of 1000 years or less.');
  if (mode === 'simple') {
    const I = rdiv(rmul(rmul(P, rate), t), rint(100)), A = radd(P, I);
    steps.push('Simple interest = Principal x Rate x Time / 100.');
    steps.push('= ' + ratFmt(P) + ' x ' + ratFmt(rate) + ' x ' + ratFmt(t) + ' years / 100 = ' + moneyFmt(I) + '.');
    steps.push('Total = principal + interest = ' + moneyFmt(P) + ' + ' + moneyFmt(I) + ' = ' + moneyFmt(A) + '.');
    return { answer: 'Interest = ' + moneyFmt(I), details: ['Total amount = ' + moneyFmt(A), 'Interest is worked out on the starting amount only.'], steps, data: { I, A } };
  }
  const nf = v.n === 'cont' ? 0 : parseInt(v.n, 10), p = rnum(P), rr = rnum(rate) / 100, tt = rnum(t);
  if (nf && nf * tt > 1e6) throw new Err('That is too many compounding periods. Try a shorter time.');
  const bal = yrs => (nf ? p * Math.pow(1 + rr / nf, nf * yrs) : p * Math.exp(rr * yrs));
  const A = bal(tt);
  if (!isFinite(A) || A > 1e18) throw new Err('That grows into a number too big to show. Try a lower rate or shorter time.');
  steps.push(nf ? 'Compound interest: Amount = P x (1 + r/n)^(n x t), where r is the rate as a decimal (' + fmtNum(rr) + '), n = ' + nf + ' times per year and t = ' + fmtNum(tt) + ' years.'
    : 'Continuous compounding: Amount = P x e^(r x t), where r = ' + fmtNum(rr) + ' and t = ' + fmtNum(tt) + ' years.');
  steps.push(nf ? 'Amount = ' + ratFmt(P) + ' x (1 + ' + fmtNum(rr) + '/' + nf + ')^(' + nf + ' x ' + fmtNum(tt) + ') = ' + moneyFloat(A) + '.' : 'Amount = ' + ratFmt(P) + ' x e^(' + fmtNum(rr) + ' x ' + fmtNum(tt) + ') = ' + moneyFloat(A) + '.');
  const ye = Math.ceil(tt - 1e-12), lines = [];
  for (let y = 1; y <= Math.min(ye, 50); y++) { const yy = Math.min(y, tt); lines.push('Year ' + (y > tt ? fmtNum(tt) : y) + ': ' + moneyFloat(bal(yy))); }
  if (lines.length) steps.push('Balance year by year: ' + lines.join('; ') + (ye > 50 ? '; ...' : '') + '.');
  return { answer: 'Total = ' + moneyFloat(A), details: ['Interest earned = ' + moneyFloat(A - p), 'Compare: simple interest would give ' + moneyFmt(radd(P, rdiv(rmul(rmul(P, rate), t), rint(100))))], steps, data: { A } };
}

/* ---------- 9. ratio and proportion ---------- */
function ratioList(s, minN) {
  const parts = String(s || '').trim().split(/\s*[:,;]\s*|\s+/).filter(Boolean);
  if (parts.length < minN) throw new Err('Please type at least ' + minN + ' numbers, like 12:18 or 4 6 10.', true);
  if (parts.length > 6) throw new Err('Please use 6 numbers or fewer.');
  return parts.map((p, i) => { const r = parseRat(p, 'number ' + (i + 1)); if (r.n < 0n) throw new Err("Ratios can't have negative numbers."); return r; });
}
function ratioSimplify(rs) {
  let L = 1n; rs.forEach(r => { L = blcm(L, r.d); });
  const ints = rs.map(r => r.n * (L / r.d));
  let g = 0n; ints.forEach(x => { g = bgcd(g, x); });
  if (g === 0n) throw new Err("The numbers can't all be 0.");
  return { L, ints, g, out: ints.map(x => x / g) };
}
function ratioCalc(mode, v) {
  const steps = [];
  if (mode === 'simplify') {
    const rs = ratioList(v.a, 2), s = ratioSimplify(rs), shown = rs.map(r => ratFmt(r)).join(' : ');
    if (s.L > 1n) steps.push('Turn everything into whole numbers by multiplying by ' + s.L + ': ' + s.ints.join(' : ') + '.');
    steps.push('Find the biggest number that divides them all (GCD): ' + s.g + '.');
    steps.push('Divide each part by ' + s.g + ': ' + s.out.join(' : ') + '.');
    return { answer: s.out.join(' : '), details: [shown + ' simplifies to ' + s.out.join(' : ')], steps, data: s.out };
  }
  if (mode === 'proportion') {
    const keys = ['a', 'b', 'c', 'd'], blank = keys.filter(k => String(v[k] || '').trim() === '');
    if (blank.length !== 1) throw new Err('Fill in exactly three of the four boxes and leave the one you want to find empty.', blank.length > 1);
    const x = {}; keys.forEach(k => { if (k !== blank[0]) x[k] = parseRat(v[k], 'box ' + k.toUpperCase()); });
    const u = blank[0];
    let ans;
    try {
      if (u === 'd') ans = rdiv(rmul(x.b, x.c), x.a);
      if (u === 'c') ans = rdiv(rmul(x.a, x.d), x.b);
      if (u === 'a') ans = rdiv(rmul(x.b, x.c), x.d);
      if (u === 'b') ans = rdiv(rmul(x.a, x.d), x.c);
    } catch (e) { throw new Err("That can't be solved because it would mean dividing by 0. Try different numbers."); }
    const f = k => (k === u ? 'x' : ratFmt(x[k]));
    steps.push('Write it as a ratio equation: ' + f('a') + ' : ' + f('b') + ' = ' + f('c') + ' : ' + f('d') + '.');
    steps.push('Cross-multiply: A x D = B x C, so ' + f('a') + ' x ' + f('d') + ' = ' + f('b') + ' x ' + f('c') + '.');
    steps.push('Solve for x: x = ' + (u === 'd' ? 'B x C / A' : u === 'c' ? 'A x D / B' : u === 'a' ? 'B x C / D' : 'A x D / C') + ' = ' + ratFmt(ans) + '.');
    const det = ans.d === 1n ? [] : ['As a fraction: ' + fracStr(ans.n, ans.d)];
    return { answer: 'x = ' + ratFmt(ans), details: det, steps, data: ans };
  }
  // share
  const amt = parseRat(v.a, 'the amount to share'), rs = ratioList(v.b, 2);
  if (amt.n < 0n) throw new Err("The amount can't be negative.");
  let sum = RZERO; rs.forEach(r => { sum = radd(sum, r); });
  if (sum.n === 0n) throw new Err("The ratio parts can't all be 0.");
  const part = rdiv(amt, sum), shares = rs.map(r => rmul(part, r));
  steps.push('Add the parts: ' + rs.map(r => ratFmt(r)).join(' + ') + ' = ' + ratFmt(sum) + ' parts in total.');
  steps.push('One part = ' + ratFmt(amt) + ' / ' + ratFmt(sum) + ' = ' + ratFmt(part) + '.');
  steps.push('Multiply each ratio number by one part: ' + rs.map((r, i) => ratFmt(r) + ' x ' + ratFmt(part) + ' = ' + ratFmt(shares[i])).join('; ') + '.');
  let chk = RZERO; shares.forEach(r => { chk = radd(chk, r); });
  steps.push('Check: the shares add up to ' + ratFmt(chk) + '.');
  return { answer: shares.map(r => ratFmt(r)).join(' : '), details: ['Shares for ' + rs.map(r => ratFmt(r)).join(' : ') + ' of ' + ratFmt(amt)], steps, data: shares };
}

/* ---------- 10. number bases ---------- */
const BASE_NAMES = { 2: 'binary', 8: 'octal', 10: 'decimal', 16: 'hexadecimal' };
function parseBase(str, base) {
  let s = String(str || '').trim().toLowerCase().replace(/[\s_]/g, '');
  if (!s) throw new Err('Please type a number.', true);
  if (s.length > 300) throw new Err('That number is too long. Please use 300 digits or fewer.');
  let neg = false;
  if (s[0] === '-' || s[0] === '+') { neg = s[0] === '-'; s = s.slice(1); }
  const pre = { 2: '0b', 8: '0o', 16: '0x' }[base];
  if (/^0[box]/.test(s)) {
    if (pre && s.slice(0, 2) === pre) s = s.slice(2);
    else throw new Err('That number starts with ' + s.slice(0, 2) + ' which does not match the base you chose. Change "Your number is in" to match, or remove the prefix.');
  }
  if (!s) throw new Err('Please type some digits.', true);
  let v = 0n;
  const B = BigInt(base);
  for (const ch of s) {
    const dgt = '0123456789abcdef'.indexOf(ch);
    if (dgt < 0 || dgt >= base) throw new Err('"' + ch.toUpperCase() + "\" isn't a valid " + BASE_NAMES[base] + ' digit.' + (base === 2 ? ' Binary uses only 0 and 1.' : base === 8 ? ' Octal uses 0 to 7.' : base === 10 ? ' Decimal uses 0 to 9.' : ' Hex uses 0-9 and A-F.'));
    v = v * B + BigInt(dgt);
  }
  return neg ? -v : v;
}
function baseCalc(str, base) {
  base = parseInt(base, 10);
  const v = parseBase(str, base), neg = v < 0n, a = babs(v), steps = [], sgn = neg ? '-' : '';
  const out = b => sgn + a.toString(b).toUpperCase();
  const bin = a.toString(2), grouped = bin.padStart(Math.ceil(bin.length / 4) * 4, '0').replace(/(.{4})(?=.)/g, '$1 ');
  const digs = a.toString(base).toUpperCase();
  if (base !== 10 && digs.length <= 16) {
    const terms = digs.split('').map((ch, i) => parseInt(ch, 16) + ' x ' + base + '^' + (digs.length - 1 - i));
    steps.push('Add up the place values of ' + digs + ' (' + BASE_NAMES[base] + '): ' + terms.join(' + ') + ' = ' + a + ' in decimal.');
  } else if (base === 10) steps.push('Your number is already in decimal: ' + a + '.');
  else steps.push('The decimal value is ' + a + ' (too many digits to list every place value).');
  [2, 8, 16].forEach(b => {
    if (b === base) return;
    if (a === 0n) { steps.push('0 is 0 in every base.'); return; }
    if (a >= (1n << 64n)) { steps.push('To get ' + BASE_NAMES[b] + ', divide by ' + b + ' again and again and read the remainders from last to first: ' + a.toString(b).toUpperCase() + '.'); return; }
    const parts = []; let q = a;
    while (q > 0n) { const r = q % BigInt(b); parts.push(q + ' / ' + b + ' = ' + q / BigInt(b) + ' remainder ' + r.toString(16).toUpperCase()); q /= BigInt(b); }
    steps.push('To ' + BASE_NAMES[b] + ': ' + parts.join('; ') + '. Read the remainders from the last to the first: ' + a.toString(b).toUpperCase() + '.');
  });
  return { answer: base === 10 ? sgn + a + ' = ' + sgn + grouped + ' in binary' : str.trim() + ' (' + BASE_NAMES[base] + ') = ' + sgn + a.toString(10) + ' in decimal', details: ['Binary: ' + sgn + grouped, 'Octal: ' + out(8), 'Decimal: ' + out(10), 'Hexadecimal: ' + out(16)], steps, data: { v, bin: out(2), oct: out(8), dec: out(10), hex: out(16) } };
}

/* ---------- 11. Roman numerals ---------- */
const ROMAN = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
function toRoman(n) { let s = ''; ROMAN.forEach(([v, r]) => { while (n >= v) { s += r; n -= v; } }); return s; }
const ROMAN_RE = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;
function fromRoman(s) {
  if (!s || !ROMAN_RE.test(s)) return null;
  const vals = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let t = 0;
  for (let i = 0; i < s.length; i++) { const a = vals[s[i]], b = vals[s[i + 1]] || 0; t += a < b ? -a : a; }
  return t;
}
function romanCalc(text) {
  const s = String(text || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!s) throw new Err('Please type a number (like 1994) or a Roman numeral (like MCMXCIV).', true);
  const steps = [];
  if (/^\d+$/.test(s)) {
    if (s.length > 7) throw new Err('Roman numerals in the usual form go from 1 to 3999.');
    const n = parseInt(s, 10);
    if (n < 1 || n > 3999) throw new Err('Roman numerals in the usual form go from 1 to 3999 (there is no zero). Try a number in that range.');
    const parts = []; let rest = n;
    ROMAN.forEach(([v, r]) => { while (rest >= v) { parts.push([v, r]); rest -= v; } });
    steps.push(n + ' = ' + parts.map(p => p[0]).join(' + ') + '.');
    steps.push('Write each part in Roman: ' + parts.map(p => p[1]).join(' + ') + '.');
    steps.push('Join them together: ' + toRoman(n) + '.');
    return { answer: toRoman(n), details: [n + ' in Roman numerals'], steps, data: toRoman(n) };
  }
  if (!/^[IVXLCDM]+$/.test(s)) throw new Err('Roman numerals use only the letters I, V, X, L, C, D and M. Or type an ordinary number.');
  const n = fromRoman(s);
  if (n === null) throw new Err(s + " isn't a correctly written Roman numeral. For example 4 is IV (not IIII), and letters like V, L and D are never repeated.");
  const toks = s.match(/CM|CD|XC|XL|IX|IV|[MDCLXVI]/g), vals = toks.map(t => fromRoman(t) || 0);
  steps.push('Split into pieces (a smaller letter before a bigger one is subtracted): ' + toks.join(' + ') + '.');
  steps.push('Value of each piece: ' + toks.map((t, i) => t + ' = ' + (t.length === 2 ? { CM: 900, CD: 400, XC: 90, XL: 40, IX: 9, IV: 4 }[t] : { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 }[t])).join(', ') + '.');
  steps.push('Add them up: ' + n + '.');
  return { answer: String(n), details: [s + ' as an ordinary number'], steps, data: n };
}

/* ---------- 12. quadratic equation ---------- */
function polyStr(a, b, c) {
  const t = (x, v) => { const s = ratFmt(babs(x.n) === 0n ? x : { n: babs(x.n), d: x.d }); return s === '1' && v ? v : s + v; };
  let out = (a.n < 0n ? '-' : '') + t(a, 'x\u00b2');
  if (b.n !== 0n) out += (b.n < 0n ? ' - ' : ' + ') + t(b, 'x');
  if (c.n !== 0n) out += (c.n < 0n ? ' - ' : ' + ') + t({ n: babs(c.n), d: c.d }, '');
  return out + ' = 0';
}
function quadraticCalc(v) {
  const a = parseRat(v.a, 'the box for a'), b = parseRat(v.b, 'the box for b'), c = parseRat(v.c, 'the box for c'), steps = [];
  if (a.n === 0n) {
    if (b.n === 0n) throw new Err(c.n === 0n ? 'With a, b and c all 0 every x works, so there is nothing to solve.' : 'With a = 0 and b = 0 there is no x left, and ' + ratFmt(c) + ' = 0 is never true. No solution.');
    const x = rdiv(rmul(c, rint(-1)), b);
    steps.push('Because a = 0 this is not a quadratic. It is the straight-line equation ' + ratFmt(b) + 'x + ' + ratFmt(c) + ' = 0.');
    steps.push('x = -c / b = ' + ratFmt(rmul(c, rint(-1))) + ' / ' + ratFmt(b) + ' = ' + ratFmt(x) + '.');
    return { answer: 'x = ' + ratFmt(x), details: ['a = 0, so there is just one solution.'], steps, data: { kind: 'linear', x } };
  }
  const D = rsub(rmul(b, b), rmul(rint(4), rmul(a, c))), two = rmul(rint(2), a);
  steps.push('Write it as ' + polyStr(a, b, c) + ', so a = ' + ratFmt(a) + ', b = ' + ratFmt(b) + ', c = ' + ratFmt(c) + '.');
  steps.push('Discriminant D = b\u00b2 - 4ac = ' + ratFmt(rmul(b, b)) + ' - 4 x ' + pf(a.n, a.d) + ' x ' + pf(c.n, c.d) + ' = ' + ratFmt(D) + '.');
  const vx = rdiv(rmul(b, rint(-1)), two), vy = radd(rmul(a, rmul(vx, vx)), radd(rmul(b, vx), c));
  const vertex = 'Vertex (turning point) at x = -b / 2a = ' + ratFmt(vx) + ', y = ' + ratFmt(vy) + '.';
  if (D.n < 0n) {
    const im2 = rdiv(rmul(D, rint(-1)), rmul(rint(4), rmul(a, a))), sq = ratSqrt(im2);
    const re = vx, imS = sq ? ratFmt(sq) : fmtNum(Math.sqrt(rnum(im2)));
    steps.push('D is negative, so there are no real roots. The roots are a complex pair: x = (-b \u00b1 \u221aD) / 2a, with \u221aD = \u221a(' + ratFmt(rmul(D, rint(-1))) + ') x i.');
    steps.push('Real part = -b / 2a = ' + ratFmt(re) + '. Imaginary part = \u221a(' + ratFmt(rmul(D, rint(-1))) + ') / ' + ratFmt({ n: babs(two.n), d: two.d }) + ' = ' + imS + '.');
    const r1 = ratFmt(re) + (re.n === 0n ? '' : ' + ') + imS + 'i', r2 = ratFmt(re) + (re.n === 0n ? '' : ' - ') + imS + 'i';
    const ans = re.n === 0n ? '+' + imS + 'i and -' + imS + 'i' : r1 + ' and ' + r2;
    return { answer: 'x = ' + (re.n === 0n ? '\u00b1' + imS + 'i' : ratFmt(re) + ' \u00b1 ' + imS + 'i'), details: ['Two complex roots: ' + ans, vertex, 'The curve never crosses the x-axis.'], steps, data: { kind: 'complex', re: rnum(re), im: sq ? rnum(sq) : Math.sqrt(rnum(im2)) } };
  }
  const sq = ratSqrt(D);
  if (D.n === 0n) {
    steps.push('D = 0, so there is exactly one (repeated) root: x = -b / 2a = ' + ratFmt(vx) + '.');
    return { answer: 'x = ' + ratFmt(vx), details: ['One repeated root (the curve just touches the x-axis).', vertex], steps, data: { kind: 'real', roots: [rnum(vx)], exact: [vx] } };
  }
  if (sq) {
    const x1 = rdiv(radd(rmul(b, rint(-1)), sq), two), x2 = rdiv(rsub(rmul(b, rint(-1)), sq), two);
    steps.push('D is positive and a perfect square (\u221a' + ratFmt(D) + ' = ' + ratFmt(sq) + '), so the roots are nice numbers.');
    steps.push('x = (-b \u00b1 \u221aD) / 2a = (' + ratFmt(rmul(b, rint(-1))) + ' \u00b1 ' + ratFmt(sq) + ') / ' + ratFmt(two) + '.');
    steps.push('x = ' + ratFmt(x1) + ' and x = ' + ratFmt(x2) + '.');
    return { answer: 'x = ' + ratFmt(x1) + ' or x = ' + ratFmt(x2), details: ['Two real roots.', vertex], steps, data: { kind: 'real', roots: [rnum(x1), rnum(x2)], exact: [x1, x2] } };
  }
  const bn = rnum(b), an = rnum(a), cn = rnum(c), sd = Math.sqrt(rnum(D));
  const q = -(bn + (bn < 0 ? -sd : sd)) / 2, x1 = q / an, x2 = q === 0 ? 0 : cn / q;
  steps.push('D is positive but not a perfect square, so the roots are not neat. \u221a' + ratFmt(D) + ' \u2248 ' + fmtNum(sd) + '.');
  steps.push('x = (-b \u00b1 \u221aD) / 2a = (' + ratFmt(rmul(b, rint(-1))) + ' \u00b1 ' + fmtNum(sd) + ') / ' + ratFmt(two) + '.');
  steps.push('x \u2248 ' + fmtNum(x1) + ' and x \u2248 ' + fmtNum(x2) + '.');
  return { answer: 'x \u2248 ' + fmtNum(x1) + ' or x \u2248 ' + fmtNum(x2), details: ['Two real roots (shown to about 12 digits).', vertex], steps, data: { kind: 'real', roots: [x1, x2] } };
}

/* ---------- 13. expression evaluator (own parser, no eval) ---------- */
const FUNCS = Object.assign(Object.create(null), {
  sqrt: 1, cbrt: 1, sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1, sinh: 1, cosh: 1, tanh: 1, ln: 1, log: 1, log10: 1, log2: 1,
  exp: 1, abs: 1, floor: 1, ceil: 1, round: 1, trunc: 1, sign: 1, fact: 1, min: -1, max: -1, pow: 2
});
const CONSTS = Object.assign(Object.create(null), { pi: Math.PI, e: Math.E, tau: 2 * Math.PI });
function tokenize(src) {
  const toks = [];
  let i = 0;
  const s = src.replace(/\u2212/g, '-').replace(/[\u00d7\u00b7]/g, '*').replace(/\u00f7/g, '/').replace(/\u03c0/g, ' pi ').replace(/\u221a/g, ' sqrt ');
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    let m;
    if ((m = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(s.slice(i)))) { const nv = parseFloat(m[0]); if (!isFinite(nv)) throw new Err('That number is too big for me.'); toks.push({ t: 'num', v: nv }); i += m[0].length; continue; }
    if ((m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(s.slice(i)))) {
      const w = m[0].toLowerCase();
      // split things like "2pi" are handled by the number regex; "sinx" is an error
      toks.push({ t: 'id', v: w }); i += m[0].length; continue;
    }
    if (s.slice(i, i + 2) === '**') { toks.push({ t: 'op', v: '^' }); i += 2; continue; }
    if ('+-*/^!%(),'.indexOf(ch) >= 0) { toks.push({ t: 'op', v: ch }); i++; continue; }
    throw new Err('I don\'t understand the character "' + ch + '". You can use numbers, + - * / ^ ! %, brackets and functions like sqrt(16).');
  }
  return toks;
}
function evalExpr(src, opts) {
  opts = opts || {};
  src = String(src == null ? '' : src);
  if (!src.trim()) throw new Err('Type a calculation, like 2 + 3 x 4 or sqrt(144).', true);
  if (src.length > 300) throw new Err('That is too long. Please keep it under 300 characters.');
  const toks = tokenize(src), deg = opts.deg !== false, trace = [];
  let pos = 0, depth = 0;
  const peek = () => toks[pos], isOp = o => toks[pos] && toks[pos].t === 'op' && toks[pos].v === o;
  const log = s => { if (trace.length < 40) trace.push(s); };
  const num = x => { if (!isFinite(x)) throw new Err(Number.isNaN(x) ? "That doesn't give a real number." : 'That number is too big for me.'); return x; };
  const toRad = x => (deg ? x * Math.PI / 180 : x), fromRad = x => (deg ? x * 180 / Math.PI : x);
  function enter() { if (++depth > 60) throw new Err('That has too many brackets inside each other.'); }
  function startsPrimary() { const t = peek(); return !!t && ((t.t === 'id' && t.v !== 'mod') || (t.t === 'op' && t.v === '(')); }
  function expr() {
    let v = term();
    for (;;) {
      if (isOp('+')) { pos++; const r = term(); const o = v; v = num(v + r); log(fmtNum(o) + ' + ' + fmtNum(r) + ' = ' + fmtNum(v)); }
      else if (isOp('-')) { pos++; const r = term(); const o = v; v = num(v - r); log(fmtNum(o) + ' - ' + fmtNum(r) + ' = ' + fmtNum(v)); }
      else return v;
    }
  }
  function term() {
    let v = unary();
    for (;;) {
      const t = peek();
      if (t && t.t === 'op' && (t.v === '*' || t.v === '/')) {
        pos++; const r = unary(), o = v;
        if (t.v === '/') { if (r === 0) throw new Err("You can't divide by zero."); v = num(o / r); log(fmtNum(o) + ' / ' + fmtNum(r) + ' = ' + fmtNum(v)); }
        else { v = num(o * r); log(fmtNum(o) + ' x ' + fmtNum(r) + ' = ' + fmtNum(v)); }
      } else if (t && t.t === 'id' && t.v === 'mod') {
        pos++; const r = unary(), o = v;
        if (r === 0) throw new Err("You can't take a remainder when dividing by zero.");
        v = num(o % r); log(fmtNum(o) + ' mod ' + fmtNum(r) + ' = ' + fmtNum(v));
      } else if (startsPrimary()) { const r = unary(), o = v; v = num(o * r); log(fmtNum(o) + ' x ' + fmtNum(r) + ' = ' + fmtNum(v)); }
      else return v;
    }
  }
  function unary() {
    if (isOp('-')) { pos++; enter(); const v = unary(); depth--; return v === 0 ? 0 : -v; }
    if (isOp('+')) { pos++; enter(); const v = unary(); depth--; return v; }
    return power();
  }
  function power() {
    const b = postfix();
    if (isOp('^')) {
      pos++; enter(); const e = unary(); depth--;
      const r = Math.pow(b, e);
      if (Number.isNaN(r)) throw new Err('That power doesn\'t give a real number (for example, a negative number to a fractional power).');
      log(fmtNum(b) + ' ^ ' + fmtNum(e) + ' = ' + fmtNum(num(r)));
      return r;
    }
    return b;
  }
  function postfix() {
    let v = primary();
    for (;;) {
      if (isOp('!')) {
        pos++;
        v = factorial(v);
      } else if (isOp('%')) { pos++; const o = v; v = v / 100; log(fmtNum(o) + '% = ' + fmtNum(v)); }
      else return v;
    }
  }
  function factorial(v) {
    if (!Number.isInteger(v) || v < 0) throw new Err('Factorial (!) only works on whole numbers 0 or bigger.');
    if (v > 170) throw new Err('That factorial is too big for me (the limit is 170!).');
    let r = 1; for (let i = 2; i <= v; i++) r *= i;
    log(fmtNum(v) + '! = ' + fmtNum(r)); return r;
  }
  function args() {
    if (!isOp('(')) throw new Err('Functions need brackets, like sqrt(16).');
    pos++; enter();
    const a = [];
    if (isOp(')')) { pos++; depth--; return a; }
    for (;;) {
      a.push(expr());
      if (isOp(',')) { pos++; continue; }
      if (isOp(')')) { pos++; depth--; return a; }
      throw new Err('A closing bracket ")" is missing.');
    }
  }
  function callFn(name, a) {
    const need = FUNCS[name];
    if (need > 0 && a.length !== need) throw new Err(name + ' needs ' + need + ' value' + (need > 1 ? 's' : '') + ' inside the brackets.');
    if (need < 0 && a.length < 1) throw new Err(name + ' needs at least one value.');
    const x = a[0]; let r;
    const dom = ok => { if (!ok) throw new Err("That's outside what " + name + ' can do (it would not give a real number).'); };
    switch (name) {
      case 'sqrt': dom(x >= 0); r = Math.sqrt(x); break;
      case 'cbrt': r = Math.cbrt(x); break;
      case 'sin': r = Math.sin(toRad(x)); if (Math.abs(r) < 1e-15) r = 0; break;
      case 'cos': r = Math.cos(toRad(x)); if (Math.abs(r) < 1e-15) r = 0; break;
      case 'tan': { if (deg && ((x % 180) + 180) % 180 === 90) throw new Err('tan is undefined at that angle.'); r = Math.tan(toRad(x)); if (Math.abs(r) < 1e-15) r = 0; if (Math.abs(r) > 1e14) throw new Err('tan is undefined at that angle.'); break; }
      case 'asin': dom(x >= -1 && x <= 1); r = fromRad(Math.asin(x)); break;
      case 'acos': dom(x >= -1 && x <= 1); r = fromRad(Math.acos(x)); break;
      case 'atan': r = fromRad(Math.atan(x)); break;
      case 'sinh': r = Math.sinh(x); break;
      case 'cosh': r = Math.cosh(x); break;
      case 'tanh': r = Math.tanh(x); break;
      case 'ln': dom(x > 0); r = Math.log(x); break;
      case 'log': case 'log10': dom(x > 0); r = Math.log10(x); break;
      case 'log2': dom(x > 0); r = Math.log2(x); break;
      case 'exp': r = Math.exp(x); break;
      case 'abs': r = Math.abs(x); break;
      case 'floor': r = Math.floor(x); break;
      case 'ceil': r = Math.ceil(x); break;
      case 'round': r = x < 0 ? -Math.round(-x) : Math.round(x); break;
      case 'trunc': r = Math.trunc(x); break;
      case 'sign': r = Math.sign(x); break;
      case 'fact': return factorial(x);
      case 'min': r = Math.min.apply(null, a); break;
      case 'max': r = Math.max.apply(null, a); break;
      case 'pow': r = Math.pow(a[0], a[1]); dom(!Number.isNaN(r)); break;
      default: throw new Err('Unknown function ' + name + '.');
    }
    r = num(r);
    if (r === 0) r = 0;
    log(name + '(' + a.map(fmtNum).join(', ') + ') = ' + fmtNum(r));
    return r;
  }
  function primary() {
    const t = peek();
    if (!t) throw new Err('The calculation ends too early. Something is missing at the end.');
    if (t.t === 'num') { pos++; return t.v; }
    if (t.t === 'id') {
      pos++;
      if (t.v === 'ans') { if (opts.ans == null) throw new Err('There is no previous answer yet.'); return opts.ans; }
      if (t.v in FUNCS) {
        if (isOp('(')) return callFn(t.v, args());
        if (startsPrimaryNoParen()) { enter(); const x = power(); depth--; return callFn(t.v, [x]); }
        throw new Err('Functions need brackets, like ' + t.v + '(9).');
      }
      if (t.v in CONSTS) return CONSTS[t.v];
      if (isOp('(')) throw new Err('I don\'t know a function called "' + t.v + '".');
      throw new Err('I don\'t know what "' + t.v + '" means. Try pi, e, or a function like sqrt(16).');
    }
    if (t.v === '(') {
      pos++; enter();
      const v = expr();
      if (!isOp(')')) throw new Err('A closing bracket ")" is missing.');
      pos++; depth--; return v;
    }
    if (t.v === ')') throw new Err('There is a ")" without a matching "(".');
    throw new Err('I was expecting a number here but found "' + t.v + '".');
  }
  function startsPrimaryNoParen() { const t = peek(); return !!t && (t.t === 'num' || (t.t === 'id' && (t.v in CONSTS || t.v === 'ans'))); }
  const val = expr();
  if (pos < toks.length) {
    if (isOp(')')) throw new Err('There is a ")" without a matching "(".');
    throw new Err('I got stuck at "' + (toks[pos].v) + '". Check for a missing + - x / sign.');
  }
  return { value: val, trace };
}
function exprCalc(v, ctx) {
  const r = evalExpr(v.expr, { deg: v.angle !== 'rad', ans: ctx && ctx.ans });
  if (ctx) ctx.ans = r.value;
  return { answer: '= ' + fmtNum(r.value), details: r.value !== 0 && Math.abs(r.value) < 1e-6 || Math.abs(r.value) >= 1e21 ? ['Shown to 12 significant digits (e-notation: 1e-7 means 0.0000001).'] : [], steps: r.trace.length ? r.trace.map((s, i) => 'Step ' + (i + 1) + ': ' + s) : ['Nothing to work out: that is already a single number.'], data: r.value };
}

/* ---------- calculator specs for the page ---------- */
const F = (n, label, o) => Object.assign({ n, label, type: 'text' }, o || {});
const UNIT_OPTS = [['', 'no unit'], ['mm', 'mm'], ['cm', 'cm'], ['m', 'm'], ['km', 'km'], ['in', 'inches'], ['ft', 'feet'], ['yd', 'yards'], ['mi', 'miles']];
const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const ctxAns = { ans: null };
const SPECS = [
  { id: 'fractions', title: 'Fraction calculator', modes: [
    { id: 'add', label: 'Add', fields: [F('a', 'First fraction', { def: '1/2', ph: 'e.g. 3/4 or 1 1/2' }), F('b', 'Second fraction', { def: '1/3', ph: 'e.g. 2/5' })], run: v => fractionCalc('add', v.a, v.b) },
    { id: 'sub', label: 'Subtract', fields: [F('a', 'First fraction', { def: '3/4' }), F('b', 'Second fraction', { def: '1/6' })], run: v => fractionCalc('sub', v.a, v.b) },
    { id: 'mul', label: 'Multiply', fields: [F('a', 'First fraction', { def: '2/3' }), F('b', 'Second fraction', { def: '3/4' })], run: v => fractionCalc('mul', v.a, v.b) },
    { id: 'div', label: 'Divide', fields: [F('a', 'First fraction', { def: '3/4' }), F('b', 'Second fraction', { def: '1/2' })], run: v => fractionCalc('div', v.a, v.b) },
    { id: 'simplify', label: 'Simplify / mixed number', fields: [F('a', 'Fraction', { def: '18/24', ph: 'e.g. 18/24 or 7/3' })], run: v => fractionCalc('simplify', v.a) }
  ] },
  { id: 'percentages', title: 'Percentage calculator', modes: [
    { id: 'of', label: 'What is X% of Y?', fields: [F('a', 'Percentage (%)', { def: '15', dec: 1 }), F('b', 'Of this number', { def: '80', dec: 1 })], run: v => percentCalc('of', v) },
    { id: 'what', label: 'X is what percent of Y?', fields: [F('a', 'Part (X)', { def: '12', dec: 1 }), F('b', 'Whole (Y)', { def: '48', dec: 1 })], run: v => percentCalc('what', v) },
    { id: 'change', label: 'Percent change (old to new)', fields: [F('a', 'Old value', { def: '50' }), F('b', 'New value', { def: '65' })], run: v => percentCalc('change', v) },
    { id: 'discount', label: 'Discount and sales tax', fields: [F('a', 'Original price', { def: '59.99', dec: 1 }), F('b', 'Discount (%)', { def: '20', dec: 1 }), F('c', 'Sales tax (%) - optional', { def: '8.25', dec: 1 })], run: v => percentCalc('discount', v) }
  ] },
  { id: 'units', title: 'Unit converter', swap: true, modes: [].concat(Object.keys(UNITS).map(cat => ({ id: cat, label: cat.charAt(0).toUpperCase() + cat.slice(1), fields: [F('value', 'Value', { def: '1' }), F('from', 'From', { type: 'select', opts: UNITS[cat].u.map(u => [u[0], u[1]]), def: UNITS[cat].u[cat === 'length' ? 7 : 4][0] }), F('to', 'To', { type: 'select', opts: UNITS[cat].u.map(u => [u[0], u[1]]), def: UNITS[cat].u[cat === 'length' ? 3 : 2][0] })], run: v => unitCalc(cat, v) })),
    [{ id: 'temperature', label: 'Temperature', fields: [F('value', 'Value', { def: '100' }), F('from', 'From', { type: 'select', opts: TEMPS, def: 'C' }), F('to', 'To', { type: 'select', opts: TEMPS, def: 'F' })], run: v => unitCalc('temperature', v) }]) },
  { id: 'average', title: 'Average calculator (mean, median, mode, range)', modes: [{ id: 'avg', label: 'Average', fields: [F('list', 'Your numbers (separated by spaces or commas)', { type: 'textarea', def: '4, 8, 15, 16, 23, 42, 8' })], run: v => averageCalc(v.list) }] },
  { id: 'gcd-lcm', title: 'GCD and LCM calculator with prime factors', modes: [{ id: 'g', label: 'GCD / LCM', fields: [F('list', 'Whole numbers (2 to 8, separated by spaces or commas)', { def: '84, 126', ph: 'e.g. 12 18' })], run: v => gcdLcmCalc(v.list) }] },
  { id: 'shapes', title: 'Area and perimeter calculator', modes: Object.keys(SHAPES).map(k => ({ id: k, label: SHAPES[k].label, fields: SHAPES[k].f.map(f => F(f[0], f[1][0].toUpperCase() + f[1].slice(1), { dec: 1, def: f[2] ? '' : ({ polygon: f[0] === 'n' ? '6' : '5' }[k] || String(3 + SHAPES[k].f.indexOf(f))) })).concat([F('unit', 'Unit', { type: 'select', opts: UNIT_OPTS, def: 'cm' })]), run: v => shapeCalc(k, v) })) },
  { id: 'dates', title: 'Time and date calculator', modes: [
    { id: 'between', label: 'Days between two dates', fields: [F('a', 'Start date', { type: 'date', def: '2025-01-01' }), F('b', 'End date', { type: 'date', def: '2025-12-25' }), F('incl', 'Count the end date too?', { type: 'select', opts: [['no', 'No'], ['yes', 'Yes, include it']], def: 'no' })], run: v => dateCalc('between', v) },
    { id: 'add', label: 'Add or subtract days', fields: [F('a', 'Start date', { type: 'date', def: '2025-01-01' }), F('dir', 'Do you want to', { type: 'select', opts: [['add', 'Add days'], ['sub', 'Go back days']], def: 'add' }), F('n', 'Number of days', { def: '100', dec: 1 })], run: v => dateCalc('add', v) },
    { id: 'age', label: 'Age calculator', fields: [F('a', 'Birth date', { type: 'date', def: '2015-06-15' }), F('b', 'Age on this date', { type: 'date', def: todayStr })], run: v => dateCalc('age', v) },
    { id: 'span', label: 'Time between two clock times', fields: [F('a', 'Start time', { type: 'time', def: '09:30' }), F('b', 'End time', { type: 'time', def: '17:45' })], run: v => dateCalc('span', v) },
    { id: 'shift', label: 'Add or subtract time', fields: [F('a', 'Start time', { type: 'time', def: '14:30' }), F('dir', 'Do you want to', { type: 'select', opts: [['add', 'Add'], ['sub', 'Subtract']], def: 'add' }), F('h', 'Hours', { def: '3', dec: 1 }), F('m', 'Minutes', { def: '45', dec: 1 })], run: v => dateCalc('shift', v) }
  ] },
  { id: 'interest', title: 'Simple and compound interest calculator', modes: [
    { id: 'simple', label: 'Simple interest', fields: [F('p', 'Starting amount', { def: '1000', dec: 1 }), F('r', 'Interest rate per year (%)', { def: '5', dec: 1 }), F('t', 'Time', { def: '3', dec: 1 }), F('tu', 'Time is in', { type: 'select', opts: [['y', 'years'], ['m', 'months']], def: 'y' })], run: v => interestCalc('simple', v) },
    { id: 'compound', label: 'Compound interest', fields: [F('p', 'Starting amount', { def: '1000', dec: 1 }), F('r', 'Interest rate per year (%)', { def: '5', dec: 1 }), F('t', 'Time', { def: '10', dec: 1 }), F('tu', 'Time is in', { type: 'select', opts: [['y', 'years'], ['m', 'months']], def: 'y' }), F('n', 'Compounded', { type: 'select', opts: [['1', 'Yearly'], ['2', 'Twice a year'], ['4', 'Quarterly'], ['12', 'Monthly'], ['52', 'Weekly'], ['365', 'Daily'], ['cont', 'Continuously']], def: '12' })], run: v => interestCalc('compound', v) }
  ] },
  { id: 'ratio', title: 'Ratio and proportion calculator', modes: [
    { id: 'simplify', label: 'Simplify a ratio', fields: [F('a', 'Ratio (numbers separated by : or spaces)', { def: '12:18:30' })], run: v => ratioCalc('simplify', v) },
    { id: 'proportion', label: 'Solve A : B = C : D', fields: [F('a', 'A', { def: '3', dec: 1 }), F('b', 'B', { def: '4', dec: 1 }), F('c', 'C', { def: '9', dec: 1 }), F('d', 'D (leave one box empty to find it)', { def: '', dec: 1 })], run: v => ratioCalc('proportion', v) },
    { id: 'share', label: 'Share an amount in a ratio', fields: [F('a', 'Amount to share', { def: '500', dec: 1 }), F('b', 'Ratio', { def: '2:3' })], run: v => ratioCalc('share', v) }
  ] },
  { id: 'bases', title: 'Number base converter (binary, octal, decimal, hex)', modes: [{ id: 'b', label: 'Base', fields: [F('v', 'Your number', { def: '255' }), F('base', 'Your number is in', { type: 'select', opts: [['10', 'Decimal (base 10)'], ['2', 'Binary (base 2)'], ['8', 'Octal (base 8)'], ['16', 'Hexadecimal (base 16)']], def: '10' })], run: v => baseCalc(v.v, v.base) }] },
  { id: 'roman', title: 'Roman numeral converter', modes: [{ id: 'r', label: 'Roman', fields: [F('v', 'A number (1-3999) or a Roman numeral', { def: '1994', ph: 'e.g. 2025 or MMXXV' })], run: v => romanCalc(v.v) }] },
  { id: 'quadratic', title: 'Quadratic equation solver', modes: [{ id: 'q', label: 'Quadratic', fields: [F('a', 'a (the x\u00b2 number)', { def: '1' }), F('b', 'b (the x number)', { def: '-3' }), F('c', 'c (the plain number)', { def: '2' })], run: v => quadraticCalc(v) }] },
  { id: 'scientific', title: 'Scientific calculator (type an expression)', keys: ['(', ')', '^', 'sqrt(', '!', '%', 'pi', 'sin(', 'cos(', 'tan(', 'ln(', 'log(', 'abs(', 'ans'], modes: [{ id: 'e', label: 'Expression', fields: [F('expr', 'Calculation', { def: '2 * (3 + 4)^2 / 7', ph: 'e.g. sqrt(144) + 5!' }), F('angle', 'Angles in', { type: 'select', opts: [['deg', 'Degrees'], ['rad', 'Radians']], def: 'deg' })], run: v => exprCalc(v, ctxAns) }] }
];

const L = { SPECS, Err, parseRaw, parseRat, ratFmt, repDec, fmtNum, moneyFmt, moneyFloat, mk, fractionCalc, percentCalc, UNITS, unitCalc, tempConvert, averageCalc, gcdLcmCalc, factorise, shapeCalc, SHAPES, dfc, cfd, dim, addMonths, ymd, weekdaysBetween, wday, parseDate, dateCalc, interestCalc, ratioCalc, baseCalc, parseBase, toRoman, fromRoman, romanCalc, quadraticCalc, evalExpr, exprCalc, ratSqrt, isqrt };
if (typeof module !== 'undefined' && module.exports) { module.exports = L; return; }
if (typeof document === 'undefined') return;

/* ---------- page wiring ---------- */
const $ = (t, a, kids) => { const e = document.createElement(t); if (a) Object.keys(a).forEach(k => { if (k === 'text') e.textContent = a[k]; else if (k === 'class') e.className = a[k]; else e.setAttribute(k, a[k]); }); (kids || []).forEach(c => e.appendChild(c)); return e; };
function showResult(out, res, err) {
  out.replaceChildren();
  if (err) { out.appendChild($('p', { class: err.soft ? 'muted' : 'bad-t', text: err.message })); return; }
  out.appendChild($('div', { class: 'ans', text: res.answer }));
  if (res.details && res.details.length) { const ul = $('ul', { class: 'det' }); res.details.forEach(d => ul.appendChild($('li', { text: d }))); out.appendChild(ul); }
  if (res.steps && res.steps.length) {
    out.appendChild($('h3', { text: 'Working' }));
    const ol = $('ol', { class: 'steps' }); res.steps.forEach(s => ol.appendChild($('li', { text: s }))); out.appendChild(ol);
  }
}
function buildPanel(sec, spec) {
  const box = sec.querySelector('.cbox'), form = $('form', { novalidate: '', autocomplete: 'off' }), out = $('div', { class: 'res', 'aria-live': 'polite' });
  let mode = spec.modes[0];
  const fieldsDiv = $('div', { class: 'fields' });
  const uid = spec.id + '-';
  let modeSel = null;
  if (spec.modes.length > 1) {
    modeSel = $('select', { id: uid + 'mode', name: 'mode' });
    spec.modes.forEach(m => modeSel.appendChild($('option', { value: m.id, text: m.label })));
    form.appendChild($('label', { class: 'f', for: uid + 'mode' }, [$('span', { text: 'What do you want to work out?' }), modeSel]));
  }
  form.appendChild(fieldsDiv);
  const calcBtn = $('button', { type: 'submit', class: 'btn', text: 'Calculate' });
  const btns = $('div', { class: 'row' }, [calcBtn]);
  if (spec.swap) { const sw = $('button', { type: 'button', class: 'btn alt', text: '\u21c5 Swap units' }); sw.addEventListener('click', () => { const f = form.elements.from, t = form.elements.to; const x = f.value; f.value = t.value; t.value = x; run(); }); btns.appendChild(sw); }
  const clr = $('button', { type: 'button', class: 'btn alt', text: 'Reset' });
  btns.appendChild(clr);
  form.appendChild(btns);
  box.appendChild(form); box.appendChild(out);
  function renderFields() {
    fieldsDiv.replaceChildren();
    mode.fields.forEach((f, i) => {
      const id = uid + mode.id + '-' + f.n; let inp;
      const def = typeof f.def === 'function' ? f.def() : f.def;
      if (f.type === 'select') { inp = $('select', { id, name: f.n }); f.opts.forEach(o => inp.appendChild($('option', { value: o[0], text: o[1] }))); inp.value = def; }
      else if (f.type === 'textarea') { inp = $('textarea', { id, name: f.n, rows: '3' }); inp.value = def; }
      else {
        inp = $('input', { id, name: f.n, type: f.type === 'date' ? 'date' : f.type === 'time' ? 'time' : 'text', autocapitalize: 'off', spellcheck: 'false' });
        if (f.dec) inp.setAttribute('inputmode', 'decimal');
        if (f.ph) inp.setAttribute('placeholder', f.ph);
        inp.value = def;
      }
      fieldsDiv.appendChild($('label', { class: 'f', for: id }, [$('span', { text: f.label }), inp]));
    });
    if (spec.keys) {
      const kp = $('div', { class: 'keys', role: 'group', 'aria-label': 'Quick insert buttons' });
      spec.keys.forEach(k => { const b = $('button', { type: 'button', class: 'pill', text: k }); b.addEventListener('click', () => { const inp = form.elements.expr, s = inp.selectionStart == null ? inp.value.length : inp.selectionStart, e = inp.selectionEnd == null ? s : inp.selectionEnd; inp.value = inp.value.slice(0, s) + k + inp.value.slice(e); inp.focus(); const p = s + k.length; inp.setSelectionRange(p, p); run(); }); kp.appendChild(b); });
      fieldsDiv.appendChild(kp);
    }
  }
  function values() { const v = {}; mode.fields.forEach(f => { v[f.n] = form.elements[f.n].value; }); return v; }
  function run() {
    try { showResult(out, mode.run(values())); }
    catch (e) { if (e instanceof Err) showResult(out, null, e); else showResult(out, null, new Err('Something about that input confused me. Please check the numbers and try again.')); }
  }
  form.addEventListener('submit', ev => { ev.preventDefault(); run(); });
  form.addEventListener('input', run); form.addEventListener('change', run);
  clr.addEventListener('click', () => { renderFields(); run(); });
  if (modeSel) modeSel.addEventListener('change', () => { mode = spec.modes.find(m => m.id === modeSel.value); renderFields(); run(); });
  renderFields(); run();
}
const secs = {};
document.querySelectorAll('section[data-calc]').forEach(s => { secs[s.getAttribute('data-calc')] = s; });
SPECS.forEach(sp => { if (secs[sp.id]) buildPanel(secs[sp.id], sp); });
const ids = SPECS.map(s => s.id).filter(i => secs[i]);
function route() {
  let h = (location.hash || '').replace(/^#/, '').toLowerCase();
  if (ids.indexOf(h) < 0) h = ids[0];
  ids.forEach(i => { secs[i].hidden = i !== h; });
  document.querySelectorAll('nav.pills a').forEach(a => { const on = a.getAttribute('href') === '#' + h; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.title = SPECS.find(s => s.id === h).title + ' | Kangaroo Corner Tools';
}
window.addEventListener('hashchange', route);
route();
})();
