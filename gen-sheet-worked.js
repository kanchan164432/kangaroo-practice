/* Worked examples for the /sheets/ grade pages. Used by gen-sheet-pages.js.
   Each example takes a real generated question (from worksheets.js) and writes the step-by-step working by computing it
   from the numbers in the question text. The answer the working reaches is compared with the generator's own answer:
   if they ever disagree, the example is dropped (and the build reports it), so a wrong example can never be published. */
'use strict';

var PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'];
var MINUS = '\u2212', TIMES = '\u00d7', DIV = '\u00f7';

function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
function num(s) { return parseFloat(String(s).replace(/[,$]/g, '')); }
function digitsOf(n) { return String(n).split('').map(Number); }
function dec(n) { /* number of decimals in a string like "22.8" */ var m = /\.(\d+)$/.exec(n); return m ? m[1].length : 0; }
function scaled(s, dp) { /* "22.8" with dp 2 -> 2280 as an integer, with no floating point error */
  var parts = String(s).replace(/,/g, '').split('.'), f = (parts[1] || '');
  while (f.length < dp) f += '0';
  return parseInt(parts[0] + f, 10);
}
function unscale(n, dp) { /* integer -> decimal text with trailing zeros removed */
  var neg = n < 0; if (neg) n = -n;
  var s = String(n); while (s.length <= dp) s = '0' + s;
  var w = s.slice(0, s.length - dp), f = s.slice(s.length - dp).replace(/0+$/, '');
  return (neg ? '-' : '') + (f ? w + '.' + f : w);
}
function roundLead(n) { /* round to the leading place: 4862 -> 5000, 47 -> 50 */
  var s = String(n); if (s.length === 1) return n;
  var p = Math.pow(10, s.length - 1); return Math.round(n / p) * p;
}

/* ---------- add ---------- */
function addWork(A, B) {
  var S = [], sum = A + B, big = Math.max(A, B), small = Math.min(A, B);
  if (sum <= 20) {
    if (big < 10 && sum > 10) {
      var need = 10 - big, left = small - need;
      S.push('Start with the bigger number, ' + big + '. It needs ' + need + ' more to reach 10.');
      S.push('Split ' + small + ' into ' + need + ' and ' + left + '.');
      S.push(big + ' + ' + need + ' = 10, and 10 + ' + left + ' = ' + sum + '.');
    } else if (big >= 10) {
      var ones = big - 10;
      S.push(big + ' is 10 and ' + ones + '. Keep the 10 aside and add the ones: ' + ones + ' + ' + small + ' = ' + (ones + small) + '.');
      S.push('Put the 10 back: 10 + ' + (ones + small) + ' = ' + sum + '.');
    } else {
      var cnt = [], k;
      for (k = 1; k <= small; k++) cnt.push(big + k);
      S.push('Start at ' + big + ' (the bigger number) and count on ' + small + ': ' + cnt.join(', ') + '.');
      S.push('You land on ' + sum + '.');
    }
    return { steps: S, ans: sum };
  }
  var da = digitsOf(A).reverse(), db = digitsOf(B).reverse(), carry = 0, out = [], n = Math.max(da.length, db.length), i;
  S.push('Write the numbers one under the other so the ' + PLACES[0] + ' line up, then add from the right.');
  for (i = 0; i < n; i++) {
    var x = da[i] || 0, y = db[i] || 0, t = x + y + carry, w = t % 10, cOut = t >= 10 ? 1 : 0;
    S.push(cap(PLACES[i]) + ': ' + x + ' + ' + y + (carry ? ' + ' + carry + ' (carried)' : '') + ' = ' + t + '. ' +
      (cOut ? 'Write ' + w + ' and carry 1 to the ' + (PLACES[i + 1] || 'next') + ' column.' : 'Write ' + w + '.'));
    out.push(w); carry = cOut;
  }
  if (carry) S.push('The last carry of 1 goes in front, so the answer is ' + fmt(sum) + '.');
  else S.push('Reading the digits from the left gives ' + fmt(sum) + '.');
  if (A >= 100 && B >= 100) {
    S.push('Check by estimating: ' + fmt(roundLead(A)) + ' + ' + fmt(roundLead(B)) + ' = ' + fmt(roundLead(A) + roundLead(B)) + ', which is roughly ' + fmt(sum) + ', so the answer is sensible.');
  }
  return { steps: S, ans: sum };
}
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

/* ---------- subtract ---------- */
function subWork(A, B) {
  var S = [], diff = A - B;
  if (A <= 20) {
    S.push('Think of the matching addition instead: ' + B + ' + ? = ' + A + '.');
    if (B < 10 && A > 10) {
      S.push('From ' + B + ' to 10 is ' + (10 - B) + ' steps, and from 10 to ' + A + ' is ' + (A - 10) + ' more.');
      S.push((10 - B) + ' + ' + (A - 10) + ' = ' + diff + ', so ' + A + ' ' + MINUS + ' ' + B + ' = ' + diff + '.');
    } else if (diff === 0) {
      S.push('Nothing is left to add, because ' + B + ' is already ' + A + '. The answer is 0.');
    } else {
      var cnt = [], k; for (k = 1; k <= diff; k++) cnt.push(B + k);
      S.push('Count up from ' + B + ' until you reach ' + A + ': ' + cnt.join(', ') + '. That is ' + diff + ' steps.');
      S.push('So ' + A + ' ' + MINUS + ' ' + B + ' = ' + diff + '.');
    }
    return { steps: S, ans: diff };
  }
  var da = digitsOf(A).reverse(), db = digitsOf(B).reverse(), lent = 0, i, n = da.length;
  S.push('Write ' + fmt(A) + ' above ' + fmt(B) + ' with the places lined up, and subtract from the right.');
  for (i = 0; i < n; i++) {
    var top = da[i] - lent, bot = db[i] || 0, nm = cap(PLACES[i]), nextP = PLACES[i + 1] || 'next';
    if (top >= bot) {
      S.push(nm + ': ' + top + ' ' + MINUS + ' ' + bot + ' = ' + (top - bot) + (lent ? ' (after lending 1 to the column on its right)' : '') + '.');
      lent = 0;
    } else if (top < 0) {
      S.push(nm + ': this digit is 0 and has already lent 1, so it must borrow from the ' + nextP + ' column. 9 ' + MINUS + ' ' + bot + ' = ' + (9 - bot) + '.');
      lent = 1;
    } else {
      S.push(nm + ': ' + top + ' is smaller than ' + bot + ', so exchange 1 from the ' + nextP + ' column. ' + (top + 10) + ' ' + MINUS + ' ' + bot + ' = ' + (top + 10 - bot) + '.');
      lent = 1;
    }
  }
  S.push('Reading the digits from the left gives ' + fmt(diff) + '.');
  S.push('Check by adding back: ' + fmt(diff) + ' + ' + fmt(B) + ' = ' + fmt(diff + B) + ', which is the starting number.');
  return { steps: S, ans: diff };
}

/* ---------- multiply ---------- */
function stripZeros(n) { var z = 0; while (n % 10 === 0 && n > 0) { n /= 10; z++; } return { core: n, z: z }; }
function mulWork(A, B) {
  var S = [], prod = A * B, small = Math.min(A, B), large = Math.max(A, B), k;
  if (large <= 12) {
    if (small <= 3) {
      var parts = []; for (k = 0; k < small; k++) parts.push(large);
      S.push(small + ' groups of ' + large + ' means ' + parts.join(' + ') + '.');
      S.push('That adds up to ' + prod + '.');
    } else if (small === 4) {
      S.push('Multiplying by 4 is doubling twice. Double ' + large + ' is ' + 2 * large + '.');
      S.push('Double ' + 2 * large + ' is ' + prod + '.');
    } else if (small === 5) {
      S.push('Multiplying by 5 is half of multiplying by 10. 10 ' + TIMES + ' ' + large + ' = ' + 10 * large + '.');
      S.push('Half of ' + 10 * large + ' is ' + prod + '.');
    } else if (small === 10) {
      S.push('Multiplying by 10 moves each digit one place left, which puts a 0 on the end of ' + large + '.');
      S.push('So ' + large + ' ' + TIMES + ' 10 = ' + prod + '.');
    } else {
      var rest = small - 5;
      S.push('Split ' + small + ' into 5 and ' + rest + ', then multiply ' + large + ' by each part.');
      S.push('5 ' + TIMES + ' ' + large + ' = ' + 5 * large + ' and ' + rest + ' ' + TIMES + ' ' + large + ' = ' + rest * large + '.');
      S.push('Add the two parts: ' + 5 * large + ' + ' + rest * large + ' = ' + prod + '.');
    }
    return { steps: S, ans: prod };
  }
  var sa = stripZeros(A), sb = stripZeros(B), zeros = sa.z + sb.z, a = A, b = B;
  if (zeros) {
    a = sa.core; b = sb.core;
    S.push('Both numbers end in zeros that can wait. Work with ' + fmt(a) + ' ' + TIMES + ' ' + fmt(b) + ' first and put ' + (zeros === 1 ? 'the zero' : zeros + ' zeros') + ' back at the end.');
  }
  var lo = Math.min(a, b), hi = Math.max(a, b), splitNum = lo, other = hi;
  if (nonzeroPlaces(lo) < 2) { splitNum = hi; other = lo; }
  var pl = places(splitNum), partials = [];
  S.push('Break ' + fmt(splitNum) + ' into place values: ' + pl.map(fmt).join(' + ') + '.');
  pl.forEach(function (p) { partials.push(p * other); S.push(fmt(p) + ' ' + TIMES + ' ' + fmt(other) + ' = ' + fmt(p * other) + '.'); });
  var running = partials[0], line = [fmt(partials[0])];
  if (partials.length > 1) {
    S.push('Add the parts: ' + partials.map(fmt).join(' + ') + ' = ' + fmt(partials.reduce(function (s, v) { return s + v; }, 0)) + '.');
  }
  var core = partials.reduce(function (s, v) { return s + v; }, 0);
  if (zeros) S.push('Put the zeros back: ' + fmt(core) + ' becomes ' + fmt(prod) + '.');
  S.push('Check by estimating: about ' + fmt(roundLead(A)) + ' ' + TIMES + ' ' + fmt(roundLead(B)) + ' = ' + fmt(roundLead(A) * roundLead(B)) + ', which is near ' + fmt(prod) + '.');
  return { steps: S, ans: prod };
}
function places(n) { var s = String(n), out = []; s.split('').forEach(function (d, i) { if (d !== '0') out.push(+d * Math.pow(10, s.length - 1 - i)); }); return out; }
function nonzeroPlaces(n) { return places(n).length; }

/* ---------- divide ---------- */
function divWork(A, B) {
  var S = [], q = A / B, k;
  if (q <= 12 && A <= 144 && A < 100) {
    var ms = []; for (k = 1; k <= q; k++) ms.push(B * k);
    S.push('Ask: how many ' + B + 's make ' + A + '? Count up in ' + B + 's: ' + ms.join(', ') + '.');
    S.push('You reach ' + A + ' after ' + q + ' jumps, so ' + A + ' ' + DIV + ' ' + B + ' = ' + q + '.');
    S.push('Check: ' + q + ' ' + TIMES + ' ' + B + ' = ' + A + '.');
    return { steps: S, ans: q };
  }
  var a = A, b = B;
  if (A % 10 === 0 && B % 10 === 0) {
    a = A / 10; b = B / 10;
    S.push('Both numbers end in 0, so divide each by 10 first: ' + fmt(A) + ' ' + DIV + ' ' + fmt(B) + ' is the same as ' + fmt(a) + ' ' + DIV + ' ' + fmt(b) + '.');
  }
  var ds = digitsOf(a), cur = 0, started = false, qd = [], used = '', i;
  for (i = 0; i < ds.length; i++) {
    cur = cur * 10 + ds[i]; used += ds[i];
    if (!started && cur < b) continue;
    var d = Math.floor(cur / b), r = cur - d * b;
    if (!started) {
      S.push('Take the first digits: ' + used + '. ' + fmt(b) + ' goes into ' + used + ' ' + d + ' time' + (d === 1 ? '' : 's') + ' (' + d + ' ' + TIMES + ' ' + b + ' = ' + d * b + '), remainder ' + r + '.');
    } else if (d === 0) {
      S.push('Bring down ' + ds[i] + ' to make ' + cur + '. ' + b + ' goes into ' + cur + ' no times, so write 0 in the answer.');
    } else {
      S.push('Bring down ' + ds[i] + ' to make ' + cur + '. ' + b + ' goes into ' + cur + ' ' + d + ' time' + (d === 1 ? '' : 's') + ' (' + d + ' ' + TIMES + ' ' + b + ' = ' + d * b + '), remainder ' + r + '.');
    }
    started = true; qd.push(d); cur = r;
  }
  var res = parseInt(qd.join(''), 10);
  S.push('The digits written above the line read ' + fmt(res) + ', with nothing left over' + (cur ? ' (remainder ' + cur + ')' : '') + '.');
  S.push('Check by multiplying back: ' + fmt(res) + ' ' + TIMES + ' ' + fmt(B) + ' = ' + fmt(res * B) + '.');
  return { steps: S, ans: cur ? NaN : res };
}

/* ---------- decimals ---------- */
function decWork(q) {
  var m = /^([\d.,]+) ([+\u2212\u00d7\u00f7]) ([\d.,]+) = ___$/.exec(q); if (!m) return null;
  var s1 = m[1], s2 = m[3], op = m[2], S = [], d1 = dec(s1), d2 = dec(s2), dp, r, ans;
  if (op === '+' || op === MINUS) {
    dp = Math.max(d1, d2);
    var a = scaled(s1, dp), b = scaled(s2, dp), unit = dp === 1 ? 'tenths' : 'hundredths';
    S.push('Line up the decimal points. Write both numbers with ' + dp + ' decimal place' + (dp > 1 ? 's' : '') + ' (' + unscale(a, dp) + ' and ' + unscale(b, dp) + ') so every column has a digit.');
    S.push('Ignore the point for a moment and think in ' + unit + ': ' + fmt(a) + ' ' + op + ' ' + fmt(b) + ' = ' + fmt(op === '+' ? a + b : a - b) + ' ' + unit + '.');
    r = op === '+' ? a + b : a - b; ans = unscale(r, dp);
    S.push('Put the decimal point back, ' + dp + ' place' + (dp > 1 ? 's' : '') + ' from the right: ' + ans + '.');
    return { steps: S, ans: ans, op: op };
  }
  if (op === TIMES) {
    var m1 = scaled(s1, d1), m2 = scaled(s2, d2);
    S.push('Ignore the decimal point and multiply ' + fmt(m1) + ' ' + TIMES + ' ' + fmt(m2) + ' = ' + fmt(m1 * m2) + '.');
    S.push('Count the decimal places in the question: ' + s1 + ' has ' + d1 + ' and ' + s2 + ' has ' + d2 + ', so the answer needs ' + (d1 + d2) + '.');
    ans = unscale(m1 * m2, d1 + d2);
    S.push('Move the point ' + (d1 + d2) + ' place' + (d1 + d2 > 1 ? 's' : '') + ' in from the right: ' + ans + '.');
    S.push('Check by estimating: ' + roundLead(Math.round(num(s1))) + ' ' + TIMES + ' ' + roundLead(Math.round(num(s2))) + ' = ' + roundLead(Math.round(num(s1))) * roundLead(Math.round(num(s2))) + ', which is near ' + ans + '.');
    return { steps: S, ans: ans, op: op };
  }
  var dv = scaled(s1, d1), dd = parseInt(s2, 10);
  if (d2 !== 0 || dv % dd !== 0) return null;
  S.push('Ignore the decimal point and divide ' + fmt(dv) + ' ' + DIV + ' ' + dd + ' = ' + fmt(dv / dd) + '.');
  ans = unscale(dv / dd, d1);
  S.push(s1 + ' has ' + d1 + ' decimal places, so the answer does too. Put the point ' + d1 + ' places from the right: ' + ans + '.');
  S.push('Check by multiplying back: ' + ans + ' ' + TIMES + ' ' + dd + ' = ' + unscale(dv, d1) + '.');
  return { steps: S, ans: ans, op: op };
}

/* ---------- place value ---------- */
function placeWork(q) {
  var m, S = [];
  if ((m = /^What is the value of the digit (\d) in ([\d,]+)\? ___$/.exec(q))) {
    var ds = m[2].replace(/,/g, ''), i = ds.indexOf(m[1]), pos = ds.length - 1 - i, v = +m[1] * Math.pow(10, pos);
    S.push('Find the digit ' + m[1] + ' in ' + m[2] + '. Counting from the right, it is in the ' + PLACES[pos] + ' place.');
    S.push('A digit in the ' + PLACES[pos] + ' place is worth that digit ' + TIMES + ' ' + fmt(Math.pow(10, pos)) + '.');
    S.push(m[1] + ' ' + TIMES + ' ' + fmt(Math.pow(10, pos)) + ' = ' + fmt(v) + '.');
    return { steps: S, ans: fmt(v) };
  }
  if ((m = /^Which digit is in the ([a-z ]+) place of ([\d,]+)\? ___$/.exec(q))) {
    var ds2 = m[2].replace(/,/g, ''), p = PLACES.indexOf(m[1]); if (p < 0) return null;
    S.push('Label the places from the right: ' + PLACES.slice(0, ds2.length).join(', ') + '.');
    S.push('The ' + m[1] + ' place is number ' + (p + 1) + ' from the right in ' + m[2] + '.');
    var dig = ds2.charAt(ds2.length - 1 - p);
    S.push('The digit there is ' + dig + '.');
    return { steps: S, ans: dig };
  }
  if ((m = /^Write as a number: (.+) = ___$/.exec(q))) {
    var parts = m[1].split(' + '), total = 0, vals = [], ok = true;
    parts.forEach(function (pt) {
      var mm = /^(\d) (ten thousands?|hundred thousands?|thousands?|hundreds?|tens?|ones?)$/.exec(pt);
      if (!mm) { ok = false; return; }
      var nm = mm[2].replace(/s$/, ''), idx = ['one', 'ten', 'hundred', 'thousand', 'ten thousand', 'hundred thousand'].indexOf(nm);
      if (nm === 'one') idx = 0;
      var val = +mm[1] * Math.pow(10, idx); total += val; vals.push(fmt(val));
    });
    if (!ok) return null;
    S.push('Turn each part into its value: ' + vals.join(', ') + '.');
    S.push('Add them: ' + vals.join(' + ') + ' = ' + fmt(total) + '.');
    S.push('A part that says 0 adds nothing, but it holds its place so the other digits stay where they belong.');
    return { steps: S, ans: fmt(total) };
  }
  return null;
}

/* ---------- rounding ---------- */
function roundWork(q) {
  var m, S = [];
  if ((m = /^Round ([\d,]+) to the nearest (ten|hundred|thousand|ten thousand|hundred thousand)\. ___$/.exec(q))) {
    var n = num(m[1]), p = { 'ten': 10, 'hundred': 100, 'thousand': 1000, 'ten thousand': 10000, 'hundred thousand': 100000 }[m[2]];
    var keep = Math.floor(n / p) * p, nextDigit = Math.floor((n % p) / (p / 10)), up = nextDigit >= 5, res = up ? keep + p : keep;
    S.push('Find the ' + m[2] + 's place and underline it. The number ' + m[1] + ' sits between ' + fmt(keep) + ' and ' + fmt(keep + p) + '.');
    S.push('Look at the digit just to the right, which is ' + nextDigit + '. A digit of 5 or more rounds up, and 4 or less rounds down.');
    S.push(nextDigit + ' is ' + (up ? '5 or more, so round up to ' : '4 or less, so round down to ') + fmt(res) + '.');
    return { steps: S, ans: fmt(res) };
  }
  if ((m = /^Round ([\d.]+) to the nearest (whole number|tenth)\. ___$/.exec(q))) {
    var dp = m[2] === 'tenth' ? 1 : 0, sc = scaled(m[1], 2), unit = dp === 1 ? 10 : 100;
    var keep2 = Math.floor(sc / unit) * unit, nd = Math.floor((sc % unit) / (unit / 10)), up2 = nd >= 5, r2 = up2 ? keep2 + unit : keep2;
    S.push('Decide which digit you are keeping: the ' + (dp === 1 ? 'tenths digit' : 'ones digit') + ' of ' + m[1] + '.');
    S.push('Look at the digit just to its right, which is ' + nd + '. A digit of 5 or more rounds up, and 4 or less rounds down.');
    S.push(nd + ' is ' + (up2 ? '5 or more, so round up' : '4 or less, so keep the digit as it is') + ', giving ' + unscale(r2, 2) + '.');
    return { steps: S, ans: unscale(r2, 2) };
  }
  return null;
}

/* ---------- fractions ---------- */
function fracText(n, d) { return n + '/' + d; }
function fracWork(q) {
  var m, S = [];
  if ((m = /^(\d+)\/(\d+) ___ (\d+)\/(\d+)$/.exec(q))) {
    var a = +m[1], b = +m[2], c = +m[3], d = +m[4];
    if (b === d) {
      S.push('The denominators are the same (' + b + '), so the pieces are the same size. Just compare the numerators, ' + a + ' and ' + c + '.');
      var sy = a > c ? '>' : a < c ? '<' : '=';
      S.push(a + ' is ' + (a > c ? 'bigger than ' : a < c ? 'smaller than ' : 'equal to ') + c + ', so ' + fracText(a, b) + ' ' + sy + ' ' + fracText(c, d) + '.');
      return { steps: S, ans: sy };
    }
    var l = a * d, r = c * b, sy2 = l > r ? '>' : l < r ? '<' : '=';
    S.push('The denominators differ, so cross-multiply. Top of the first with bottom of the second: ' + a + ' ' + TIMES + ' ' + d + ' = ' + l + '.');
    S.push('Top of the second with bottom of the first: ' + c + ' ' + TIMES + ' ' + b + ' = ' + r + '.');
    S.push(l + ' is ' + (l > r ? 'bigger than ' : l < r ? 'smaller than ' : 'equal to ') + r + ', so ' + fracText(a, b) + ' ' + sy2 + ' ' + fracText(c, d) + '.');
    return { steps: S, ans: sy2 };
  }
  if ((m = /^(\d+)\/(\d+) \+ (\d+)\/(\d+) = ___$/.exec(q))) {
    var n1 = +m[1], d1 = +m[2], n2 = +m[3], d2 = +m[4], ansS;
    if (d1 === d2) {
      S.push('The denominators match, so add the numerators and keep the denominator: ' + n1 + ' + ' + n2 + ' = ' + (n1 + n2) + ', giving ' + fracText(n1 + n2, d1) + '.');
      var N = n1 + n2, D = d1;
    } else {
      var lcm = d1 / gcd(d1, d2) * d2, e1 = n1 * (lcm / d1), e2 = n2 * (lcm / d2);
      S.push('Find a common denominator. The smallest number both ' + d1 + ' and ' + d2 + ' go into is ' + lcm + '.');
      S.push(fracText(n1, d1) + ' = ' + fracText(e1, lcm) + ' (multiply top and bottom by ' + lcm / d1 + '), and ' + fracText(n2, d2) + ' = ' + fracText(e2, lcm) + ' (multiply top and bottom by ' + lcm / d2 + ').');
      S.push('Add the numerators: ' + e1 + ' + ' + e2 + ' = ' + (e1 + e2) + ', giving ' + fracText(e1 + e2, lcm) + '.');
      N = e1 + e2; D = lcm;
    }
    var g = gcd(N, D), sn = N / g, sd = D / g;
    if (g > 1) S.push('Simplify by dividing top and bottom by ' + g + ': ' + fracText(N, D) + ' = ' + fracText(sn, sd) + '.');
    if (sn >= sd) {
      var whole = Math.floor(sn / sd), remn = sn - whole * sd;
      ansS = remn ? whole + ' ' + fracText(remn, sd) : String(whole);
      S.push(fracText(sn, sd) + ' is at least a whole, so write it as ' + ansS + '.');
    } else ansS = fracText(sn, sd);
    if (g === 1 && sn < sd) S.push(fracText(N, D) + ' cannot be simplified any further, so it is the answer.');
    return { steps: S, ans: ansS };
  }
  if ((m = /^Simplify (\d+)\/(\d+) = ___$/.exec(q))) {
    var nn = +m[1], dd = +m[2], gg = gcd(nn, dd);
    S.push('Find the biggest number that goes into both ' + nn + ' and ' + dd + '. It is ' + gg + '.');
    S.push('Divide top and bottom by ' + gg + ': ' + nn + ' ' + DIV + ' ' + gg + ' = ' + nn / gg + ' and ' + dd + ' ' + DIV + ' ' + gg + ' = ' + dd / gg + '.');
    S.push('So ' + fracText(nn, dd) + ' = ' + fracText(nn / gg, dd / gg) + '. The only number that goes into ' + nn / gg + ' and ' + dd / gg + ' is 1, so it cannot shrink further.');
    return { steps: S, ans: fracText(nn / gg, dd / gg) };
  }
  return null;
}

/* ---------- percentages ---------- */
function pctWork(q) {
  var m, S = [];
  if ((m = /^What is (\d+)% of (\d+)\? ___$/.exec(q))) {
    var p = +m[1], N = +m[2], res = p * N / 100;
    if (p === 50) { S.push('50% means one half. Half of ' + N + ' is ' + N + ' ' + DIV + ' 2.'); }
    else if (p === 25) { S.push('25% means one quarter. A quarter of ' + N + ' is ' + N + ' ' + DIV + ' 4.'); }
    else if (p % 10 === 0) {
      S.push('Find 10% first by dividing by 10: ' + N + ' ' + DIV + ' 10 = ' + N / 10 + '.');
      if (p !== 10) S.push(p + '% is ' + p / 10 + ' lots of 10%, so ' + N / 10 + ' ' + TIMES + ' ' + p / 10 + '.');
    } else if (p % 5 === 0) {
      S.push('Find 10% first: ' + N + ' ' + DIV + ' 10 = ' + N / 10 + '. Then 5% is half of that: ' + N / 20 + '.');
      if (p !== 5) S.push(p + '% is ' + Math.floor(p / 10) + ' lots of 10% plus 5%.');
    } else {
      S.push('Find 1% by dividing by 100: ' + N + ' ' + DIV + ' 100 = ' + N / 100 + '. Then multiply by ' + p + '.');
    }
    S.push(p + '% of ' + N + ' = ' + res + '.');
    return { steps: S, ans: String(res) };
  }
  if ((m = /^(\d+) is what percent of (\d+)\? ___ %$/.exec(q))) {
    var x = +m[1], y = +m[2], pc = x * 100 / y, gg = gcd(x, y);
    S.push('Write it as a fraction of the whole: ' + fracText(x, y) + '.');
    S.push('Simplify: dividing top and bottom by ' + gg + ' gives ' + fracText(x / gg, y / gg) + '.');
    S.push('A percent is a fraction out of 100, so multiply by 100: ' + x + ' ' + DIV + ' ' + y + ' ' + TIMES + ' 100 = ' + pc + '.');
    S.push(x + ' is ' + pc + '% of ' + y + '.');
    return { steps: S, ans: String(pc) };
  }
  if ((m = /^(Increase|Decrease) (\d+) by (\d+)%\. ___$/.exec(q))) {
    var inc = m[1] === 'Increase', N2 = +m[2], p2 = +m[3], change = N2 * p2 / 100, res2 = inc ? N2 + change : N2 - change;
    S.push('First find ' + p2 + '% of ' + N2 + (p2 % 10 === 0 ? ': 10% is ' + N2 / 10 + ', so ' + p2 + '% is ' + N2 / 10 + ' ' + TIMES + ' ' + p2 / 10 + ' = ' + change + '.' : ': ' + N2 + ' ' + DIV + ' 100 = ' + N2 / 100 + ' for 1%, and ' + N2 / 100 + ' ' + TIMES + ' ' + p2 + ' = ' + change + '.'));
    S.push((inc ? 'Increasing means adding that amount: ' + N2 + ' + ' + change : 'Decreasing means taking that amount away: ' + N2 + ' ' + MINUS + ' ' + change) + ' = ' + res2 + '.');
    return { steps: S, ans: String(res2) };
  }
  return null;
}

/* ---------- equations ---------- */
function eqWork(q) {
  var m, S = [];
  if ((m = /^([?x]) \+ (\d+) = (\d+)$/.exec(q))) {
    S.push('The unknown has ' + m[2] + ' added to it. Undo that by subtracting ' + m[2] + ' from both sides.');
    S.push(m[3] + ' ' + MINUS + ' ' + m[2] + ' = ' + (m[3] - m[2]) + '.');
    S.push('Check: ' + (m[3] - m[2]) + ' + ' + m[2] + ' = ' + m[3] + '.');
    return { steps: S, ans: String(m[3] - m[2]) };
  }
  if ((m = /^([?x]) \u2212 (\d+) = (\d+)$/.exec(q))) {
    var v = +m[3] + +m[2];
    S.push(m[2] + ' is taken away from the unknown. Undo that by adding ' + m[2] + ' to both sides.');
    S.push(m[3] + ' + ' + m[2] + ' = ' + v + '.');
    S.push('Check: ' + v + ' ' + MINUS + ' ' + m[2] + ' = ' + m[3] + '.');
    return { steps: S, ans: String(v) };
  }
  if ((m = /^(\d+) \u00d7 ([?x]) = (\d+)$/.exec(q))) {
    var v2 = m[3] / m[1];
    S.push('The unknown is multiplied by ' + m[1] + '. Undo that by dividing both sides by ' + m[1] + '.');
    S.push(m[3] + ' ' + DIV + ' ' + m[1] + ' = ' + v2 + '.');
    S.push('Check: ' + m[1] + ' ' + TIMES + ' ' + v2 + ' = ' + m[3] + '.');
    return { steps: S, ans: String(v2) };
  }
  if ((m = /^([?x]) \u00f7 (\d+) = (\d+)$/.exec(q))) {
    var v3 = m[3] * m[2];
    S.push('The unknown is divided by ' + m[2] + '. Undo that by multiplying both sides by ' + m[2] + '.');
    S.push(m[3] + ' ' + TIMES + ' ' + m[2] + ' = ' + v3 + '.');
    S.push('Check: ' + v3 + ' ' + DIV + ' ' + m[2] + ' = ' + m[3] + '.');
    return { steps: S, ans: String(v3) };
  }
  if ((m = /^(\d+)[?x] ([+\u2212]) (\d+) = (\d+)$/.exec(q))) {
    var plus = m[2] === '+', c = +m[1], k = +m[3], r = +m[4], mid = plus ? r - k : r + k, v4 = mid / c;
    S.push('This takes two steps. First undo the ' + (plus ? '+ ' : MINUS + ' ') + k + ' by ' + (plus ? 'subtracting ' : 'adding ') + k + ' on both sides: ' + r + (plus ? ' ' + MINUS + ' ' : ' + ') + k + ' = ' + mid + '.');
    S.push('Now ' + c + 'x = ' + mid + '. Undo the multiplication by dividing by ' + c + ': ' + mid + ' ' + DIV + ' ' + c + ' = ' + v4 + '.');
    S.push('Check: ' + c + ' ' + TIMES + ' ' + v4 + (plus ? ' + ' : ' ' + MINUS + ' ') + k + ' = ' + r + '.');
    return { steps: S, ans: String(v4) };
  }
  return null;
}

/* ---------- word problems ---------- */
function wordWork(q) {
  var m, S = [], D = function (v) { return '$' + v; };
  if ((m = /has (\d+) ([a-z ]+)\. \w+ gives \w+ (\d+) more\./.exec(q))) {
    S.push('Words like "gives ... more" tell you to add. Start with ' + m[1] + ' and get ' + m[3] + ' more.');
    S.push(m[1] + ' + ' + m[3] + ' = ' + (+m[1] + +m[3]) + '.');
    return { steps: S, ans: String(+m[1] + +m[3]) };
  }
  if ((m = /had (\d+) [a-z ]+ and gave away (\d+)\./.exec(q))) {
    S.push('"Gave away" means take away. Start with ' + m[1] + ' and remove ' + m[2] + '.');
    S.push(m[1] + ' ' + MINUS + ' ' + m[2] + ' = ' + (m[1] - m[2]) + '.');
    S.push('Check: ' + (m[1] - m[2]) + ' + ' + m[2] + ' = ' + m[1] + '.');
    return { steps: S, ans: String(m[1] - m[2]) };
  }
  if ((m = /has (\d+) [a-z ]+\. \w+ has (\d+)\. How many more/.exec(q))) {
    S.push('"How many more" asks for the difference between the two amounts, so subtract the smaller from the bigger.');
    S.push(m[1] + ' ' + MINUS + ' ' + m[2] + ' = ' + (m[1] - m[2]) + '.');
    return { steps: S, ans: String(m[1] - m[2]) };
  }
  if ((m = /There are (\d+) bags with (\d+) [a-z ]+ in each bag/.exec(q))) {
    S.push('Equal bags mean multiplying: number of bags ' + TIMES + ' items in each bag.');
    S.push(m[1] + ' ' + TIMES + ' ' + m[2] + ' = ' + m[1] * m[2] + '.');
    return { steps: S, ans: String(m[1] * m[2]) };
  }
  if ((m = /^(\d+) [a-z ]+ are shared equally among (\d+) friends/.exec(q))) {
    S.push('Sharing equally means dividing: total ' + DIV + ' number of friends.');
    S.push(m[1] + ' ' + DIV + ' ' + m[2] + ' = ' + m[1] / m[2] + '.');
    S.push('Check: ' + m[2] + ' ' + TIMES + ' ' + m[1] / m[2] + ' = ' + m[1] + '.');
    return { steps: S, ans: String(m[1] / m[2]) };
  }
  if ((m = /read (\d+) pages on Monday, (\d+) pages on Tuesday and (\d+) pages on Wednesday/.exec(q))) {
    var t1 = +m[1] + +m[2];
    S.push('"In all" means add the three days together.');
    S.push('Add the first two days: ' + m[1] + ' + ' + m[2] + ' = ' + t1 + '.');
    S.push('Then the third: ' + t1 + ' + ' + m[3] + ' = ' + (t1 + +m[3]) + '.');
    return { steps: S, ans: String(t1 + +m[3]) };
  }
  if ((m = /A box holds (\d+) [a-z ]+\. \w+ has (\d+) full boxes and (\d+) extra/.exec(q))) {
    var full = m[1] * m[2];
    S.push('First find how many are in the full boxes: ' + m[2] + ' boxes ' + TIMES + ' ' + m[1] + ' = ' + full + '.');
    S.push('Then add the extras that are not in a box: ' + full + ' + ' + m[3] + ' = ' + (full + +m[3]) + '.');
    return { steps: S, ans: String(full + +m[3]) };
  }
  if ((m = /One ticket costs \$(\d+)\. How many dollars do (\d+) tickets cost/.exec(q))) {
    S.push('Each ticket costs the same, so multiply the price by the number of tickets.');
    S.push(m[2] + ' ' + TIMES + ' ' + D(m[1]) + ' = ' + D(m[1] * m[2]) + '.');
    return { steps: S, ans: D(m[1] * m[2]) };
  }
  if ((m = /buys a toy for \$(\d+) and pays with \$(\d+)\./.exec(q))) {
    S.push('Change is what is left from the money paid after the price is taken away.');
    S.push(D(m[2]) + ' ' + MINUS + ' ' + D(m[1]) + ' = ' + D(m[2] - m[1]) + '.');
    S.push('Check: ' + D(m[1]) + ' + ' + D(m[2] - m[1]) + ' = ' + D(m[2]) + '.');
    return { steps: S, ans: D(m[2] - m[1]) };
  }
  if ((m = /rectangle is (\d+) cm long and (\d+) cm wide/.exec(q))) {
    var s = +m[1] + +m[2];
    S.push('The perimeter is the distance all the way round. A rectangle has two long sides and two wide sides.');
    S.push('Add one long and one wide side: ' + m[1] + ' + ' + m[2] + ' = ' + s + '. Then double it: ' + s + ' ' + TIMES + ' 2 = ' + 2 * s + '.');
    return { steps: S, ans: 2 * s + ' cm' };
  }
  if ((m = /garden is (\d+) m long and (\d+) m wide/.exec(q))) {
    S.push('Area is the space inside, found by multiplying length by width.');
    S.push(m[1] + ' ' + TIMES + ' ' + m[2] + ' = ' + m[1] * m[2] + ' square metres.');
    return { steps: S, ans: m[1] * m[2] + ' sq m' };
  }
  if ((m = /has (\d+) [a-z ]+ and gives away 1\/(\d+) of them/.exec(q))) {
    S.push('Finding 1/' + m[2] + ' of a number means dividing it into ' + m[2] + ' equal parts and taking one.');
    S.push(m[1] + ' ' + DIV + ' ' + m[2] + ' = ' + m[1] / m[2] + '.');
    S.push('Check: ' + m[2] + ' ' + TIMES + ' ' + m[1] / m[2] + ' = ' + m[1] + '.');
    return { steps: S, ans: String(m[1] / m[2]) };
  }
  if ((m = /rides a bike (\d+) km each hour for (\d+) hours/.exec(q))) {
    S.push('The same distance every hour means multiplying: distance each hour ' + TIMES + ' hours.');
    S.push(m[1] + ' ' + TIMES + ' ' + m[2] + ' = ' + m[1] * m[2] + ' km.');
    return { steps: S, ans: m[1] * m[2] + ' km' };
  }
  if ((m = /buys (\d+) [a-z ]+ for \$(\d+) each and pays with \$(\d+)\./.exec(q))) {
    var cost = m[1] * m[2];
    S.push('Two steps. First the total cost: ' + m[1] + ' ' + TIMES + ' ' + D(m[2]) + ' = ' + D(cost) + '.');
    S.push('Then the change from ' + D(m[3]) + ': ' + D(m[3]) + ' ' + MINUS + ' ' + D(cost) + ' = ' + D(m[3] - cost) + '.');
    return { steps: S, ans: D(m[3] - cost) };
  }
  if ((m = /scored (\d+), (\d+) and (\d+) points/.exec(q))) {
    var tot = +m[1] + +m[2] + +m[3];
    if (tot % 3) return null;
    S.push('An average is the total shared equally. First add the three scores: ' + m[1] + ' + ' + m[2] + ' + ' + m[3] + ' = ' + tot + '.');
    S.push('Then divide by the number of games: ' + tot + ' ' + DIV + ' 3 = ' + tot / 3 + '.');
    return { steps: S, ans: String(tot / 3) };
  }
  if ((m = /costs \$(\d+)\. It is on sale for (\d+)% off/.exec(q))) {
    var off = m[1] * m[2] / 100;
    S.push('First find the discount: ' + m[2] + '% of ' + D(m[1]) + (m[2] % 10 === 0 ? '. 10% is ' + D(m[1] / 10) + ', so ' + m[2] + '% is ' + D(off) : ' is ' + D(off)) + '.');
    S.push('Take it off the price: ' + D(m[1]) + ' ' + MINUS + ' ' + D(off) + ' = ' + D(m[1] - off) + '.');
    return { steps: S, ans: D(m[1] - off) };
  }
  return null;
}

/* ---------- time ---------- */
function parseT12(s) { var m = /^(\d+):(\d\d) (am|pm)$/.exec(s); var h = +m[1] % 12; if (m[3] === 'pm') h += 12; return h * 60 + +m[2]; }
function digitalOf(mins) { mins = ((mins % 1440) + 1440) % 1440; var h = Math.floor(mins / 60) % 12 || 12, mm = mins % 60; return h + ':' + (mm < 10 ? '0' + mm : mm); }
function p2(n) { return n < 10 ? '0' + n : String(n); }
function timeWork(q) {
  var m, S = [];
  if ((m = /^Write "(\d+) o'clock" as a digital time: ___$/.exec(q))) {
    S.push('"o\'clock" means exactly on the hour, with no minutes.');
    S.push('Write the hour, a colon and two zeros for the minutes: ' + m[1] + ':00.');
    return { steps: S, ans: m[1] + ':00' };
  }
  if ((m = /^Write "half past (\d+)" as a digital time: ___$/.exec(q))) {
    S.push('Half past means half of an hour (60 minutes) after the hour, which is 30 minutes.');
    S.push('Write the hour ' + m[1] + ', a colon and 30: ' + m[1] + ':30.');
    return { steps: S, ans: m[1] + ':30' };
  }
  if ((m = /^Write "quarter past (\d+)" as a digital time: ___$/.exec(q))) {
    S.push('A quarter of an hour is 60 ' + DIV + ' 4 = 15 minutes, and "past" means after the hour.');
    S.push('Write ' + m[1] + ':15.');
    return { steps: S, ans: m[1] + ':15' };
  }
  if ((m = /^Write "quarter to (\d+)" as a digital time: ___$/.exec(q))) {
    var h = m[1] === '1' ? 12 : m[1] - 1;
    S.push('"To" means before the hour, so the time is 15 minutes before ' + m[1] + ' o\'clock.');
    S.push('That is in the hour before: 60 ' + MINUS + ' 15 = 45 minutes past ' + h + '.');
    S.push('Write ' + h + ':45.');
    return { steps: S, ans: h + ':45' };
  }
  if ((m = /^Write "(\d+) minutes past (\d+)" as a digital time: ___$/.exec(q))) {
    S.push('"Past" means after the hour, so the hour number stays ' + m[2] + ' and the minutes are ' + m[1] + '.');
    S.push('A minutes value under 10 needs a zero in front. Write ' + m[2] + ':' + p2(+m[1]) + '.');
    return { steps: S, ans: m[2] + ':' + p2(+m[1]) };
  }
  if ((m = /^Write "(\d+) minutes to (\d+)" as a digital time: ___$/.exec(q))) {
    var hh = m[2] === '1' ? 12 : m[2] - 1, mm2 = 60 - m[1];
    S.push('"To" means before the hour, so the time is in the hour before ' + m[2] + ', which is ' + hh + '.');
    S.push('The minutes past ' + hh + ' are 60 ' + MINUS + ' ' + m[1] + ' = ' + mm2 + '.');
    S.push('Write ' + hh + ':' + mm2 + '.');
    return { steps: S, ans: hh + ':' + mm2 };
  }
  if ((m = /^What time is it (\d+) minutes after (\d+):(\d\d)\? \(12-hour clock\) ___$/.exec(q))) {
    var add = +m[1], hr = +m[2], mi = +m[3], toHour = 60 - mi, ansT = digitalOf((hr % 12) * 60 + mi + add);
    if (mi + add < 60) {
      S.push(mi + ' + ' + add + ' = ' + (mi + add) + ' minutes, which is less than 60, so the hour stays ' + hr + '.');
    } else {
      S.push('Add the minutes: ' + mi + ' + ' + add + ' = ' + (mi + add) + ', which is 60 or more, so the hour changes.');
      S.push('Go up to the next hour first: ' + toHour + ' minutes takes ' + hr + ':' + p2(mi) + ' to ' + (hr % 12 + 1) + ':00' + ' (the clock shows 12 after 12 o\'clock).');
      S.push('Take that away from ' + add + ' to see what is left: ' + add + ' ' + MINUS + ' ' + toHour + ' = ' + (add - toHour) + '.');
    }
    S.push('The time is ' + ansT + '.');
    return { steps: S, ans: ansT };
  }
  if ((m = /^A film starts at (.+) and ends at (.+)\. How many minutes long is it\? ___$/.exec(q))) {
    var st = parseT12(m[1]), en = parseT12(m[2]), total = en - st, toNext = (60 - st % 60) % 60, afterFull = total - toNext;
    if (toNext === 0) {
      S.push('The start is exactly on the hour, so count whole hours first, then the extra minutes.');
      S.push(Math.floor(total / 60) + ' whole hour' + (Math.floor(total / 60) === 1 ? '' : 's') + ' is ' + Math.floor(total / 60) * 60 + ' minutes, plus ' + total % 60 + ' minutes.');
    } else if (total < toNext) {
      S.push('Both times are in the same hour, so subtract the minutes: ' + en % 60 + ' ' + MINUS + ' ' + st % 60 + ' = ' + total + '.');
    } else {
      S.push('Step to the next whole hour first. From ' + m[1] + ' that is ' + toNext + ' minutes.');
      S.push('From that whole hour to ' + m[2] + ' is ' + Math.floor(afterFull / 60) + ' hour' + (Math.floor(afterFull / 60) === 1 ? '' : 's') + ' (' + Math.floor(afterFull / 60) * 60 + ' minutes) and ' + afterFull % 60 + ' more minutes.');
      S.push('Add the parts: ' + toNext + ' + ' + Math.floor(afterFull / 60) * 60 + ' + ' + afterFull % 60 + ' = ' + total + '.');
    }
    S.push('The film is ' + total + ' minutes long.');
    return { steps: S, ans: String(total) };
  }
  if ((m = /^Write (\d\d):(\d\d) in 12-hour time \(am or pm\): ___$/.exec(q))) {
    var H = +m[1], suffix = H * 60 + +m[2] < 720 ? 'am' : 'pm', h12 = H % 12 || 12;
    S.push(H < 12 ? 'The hour ' + m[1] + ' is before 12, so it is the morning: am.' : 'The hour ' + m[1] + ' is 12 or more, so it is the afternoon or evening: pm.');
    S.push(H > 12 ? 'Take 12 away from ' + H + ' to get the 12-hour clock hour: ' + H + ' ' + MINUS + ' 12 = ' + h12 + '.' : (H === 0 ? 'Midnight hour 00 is shown as 12 on a 12-hour clock.' : 'Hours from 1 to 12 stay as they are on a 12-hour clock.'));
    S.push('The minutes do not change. Write ' + h12 + ':' + m[2] + ' ' + suffix + '.');
    return { steps: S, ans: h12 + ':' + m[2] + ' ' + suffix };
  }
  if ((m = /^Write (\d+):(\d\d) (am|pm) in 24-hour time: ___$/.exec(q))) {
    var H2 = +m[1] % 12, res;
    if (m[3] === 'pm') { H2 += 12; S.push('It is pm, so add 12 to the hour: ' + m[1] + ' + 12 = ' + H2 + (m[1] === '12' ? ' (12 pm stays 12)' : '') + '.'); if (m[1] === '12') H2 = 12; }
    else S.push(m[1] === '12' ? '12 am is just after midnight, so the hour becomes 00.' : 'It is am, so the hour stays the same. A single-digit hour gets a zero in front.');
    res = p2(H2) + ':' + m[2];
    S.push('Write the 24-hour time: ' + res + '.');
    return { steps: S, ans: res };
  }
  return null;
}

/* ---------- patterns ---------- */
function patternWork(q) {
  var parts = q.split(/,\s+/), blank = parts.indexOf('___'), S = [], i;
  if (blank < 0) return null;
  var known = parts.map(function (s) { return s === '___' ? null : +s; });
  function show(a) { return a.map(function (v) { return v === null ? '___' : fmt(v); }).join(', '); }
  /* try rules on the known terms, in order of simplicity */
  var idx = []; known.forEach(function (v, j) { if (v !== null) idx.push(j); });
  var gaps = [];
  for (i = 1; i < idx.length; i++) if (idx[i] === idx[i - 1] + 1) gaps.push(known[idx[i]] - known[idx[i - 1]]);
  var allSame = gaps.length >= 2 && gaps.every(function (v) { return v === gaps[0]; });
  var step, val;
  if (allSame) {
    step = gaps[0];
    val = blank > 0 ? known[blank - 1] + step : known[blank + 1] - step;
    S.push('Look at the gaps between neighbouring numbers: ' + gaps.map(function (v) { return (v >= 0 ? '+' : MINUS) + Math.abs(v); }).join(', ') + '. They are all the same.');
    S.push('The rule is ' + (step >= 0 ? 'add ' : 'subtract ') + fmt(Math.abs(step)) + ' each time.');
    S.push(blank > 0 ? 'The number before the blank is ' + fmt(known[blank - 1]) + ', so the blank is ' + fmt(known[blank - 1]) + (step >= 0 ? ' + ' : ' ' + MINUS + ' ') + fmt(Math.abs(step)) + ' = ' + fmt(val) + '.' : 'The number after the blank is ' + fmt(known[blank + 1]) + ', so the blank is ' + fmt(known[blank + 1]) + (step >= 0 ? ' ' + MINUS + ' ' : ' + ') + fmt(Math.abs(step)) + ' = ' + fmt(val) + '.');
    var full = known.slice(); full[blank] = val;
    S.push('Check the whole line: ' + show(full) + '. Every gap is ' + (step >= 0 ? '+' : MINUS) + fmt(Math.abs(step)) + '.');
    return { steps: S, ans: String(val) };
  }
  /* growing gaps (second differences) or sum-of-two-before rule or squares and cubes */
  var t = known.slice(); /* blank is last for these shapes */
  if (blank === parts.length - 1 && parts.length >= 5) {
    var seq = t.slice(0, blank), ds = [];
    for (i = 1; i < seq.length; i++) ds.push(seq[i] - seq[i - 1]);
    var isFib = seq.length >= 4 && seq.every(function (v, j) { return j < 2 || v === seq[j - 1] + seq[j - 2]; });
    if (isFib) {
      val = seq[seq.length - 1] + seq[seq.length - 2];
      S.push('The gaps are not the same, so try adding neighbours: ' + seq[0] + ' + ' + seq[1] + ' = ' + seq[2] + ', and ' + seq[1] + ' + ' + seq[2] + ' = ' + seq[3] + '.');
      S.push('The rule is that each number is the sum of the two before it.');
      S.push('The blank is ' + seq[seq.length - 2] + ' + ' + seq[seq.length - 1] + ' = ' + val + '.');
      return { steps: S, ans: String(val) };
    }
    var dd = []; for (i = 1; i < ds.length; i++) dd.push(ds[i] - ds[i - 1]);
    if (dd.length >= 2 && dd.every(function (v) { return v === dd[0]; })) {
      var nextGap = ds[ds.length - 1] + dd[0]; val = seq[seq.length - 1] + nextGap;
      S.push('The gaps are ' + ds.join(', ') + ', and they are not the same.');
      S.push('But the gaps themselves go up by ' + dd[0] + ' each time, so the next gap is ' + ds[ds.length - 1] + ' + ' + dd[0] + ' = ' + nextGap + '.');
      S.push('The blank is ' + seq[seq.length - 1] + ' + ' + nextGap + ' = ' + val + '.');
      return { steps: S, ans: String(val) };
    }
    var r = seq[1] / seq[0];
    if (seq[0] !== 0 && Number.isInteger(r) && seq.every(function (v, j) { return j === 0 || v === seq[j - 1] * r; })) {
      val = seq[seq.length - 1] * r;
      S.push('Each number is ' + r + ' times the one before: ' + seq[0] + ' ' + TIMES + ' ' + r + ' = ' + seq[1] + '.');
      S.push('The blank is ' + seq[seq.length - 1] + ' ' + TIMES + ' ' + r + ' = ' + val + '.');
      return { steps: S, ans: String(val) };
    }
  }
  return null;
}

/* ---------- dispatcher ---------- */
var STD = /^([\d.,]+) ([+\u2212\u00d7\u00f7]) ([\d.,]+) = ___$/;
function work(topic, q, a) {
  var r = null, m;
  if (topic === 'add' || topic === 'sub' || topic === 'mul' || topic === 'div' || topic === 'mixed') {
    m = STD.exec(q); if (!m) return null;
    var A = num(m[1]), B = num(m[3]), op = m[2];
    r = op === '+' ? addWork(A, B) : op === MINUS ? subWork(A, B) : op === TIMES ? mulWork(A, B) : divWork(A, B);
    if (!r) return null;
    r.shape = op;
    r.text = m[1] + ' ' + op + ' ' + m[3];
  } else if (topic === 'dec') { r = decWork(q); if (r) { r.shape = r.op; r.text = q.replace(' = ___', ''); } }
  else if (topic === 'place') { r = placeWork(q); }
  else if (topic === 'round') { r = roundWork(q); }
  else if (topic === 'frac') { r = fracWork(q); }
  else if (topic === 'pct') { r = pctWork(q); }
  else if (topic === 'eq') { r = eqWork(q); }
  else if (topic === 'word') { r = wordWork(q); }
  else if (topic === 'time') { r = timeWork(q); }
  else if (topic === 'pattern') { r = patternWork(q); }
  if (!r) return null;
  /* the working must land on the generator's answer, otherwise drop the example */
  var mine = String(r.ans).replace(/,/g, ''), theirs = String(a).replace(/,/g, '');
  var same = mine === theirs || (isFinite(+mine) && isFinite(+theirs) && mine !== '' && Math.abs(+mine - +theirs) < 1e-9);
  if (!same) return { error: 'working gave ' + r.ans + ' but generator says ' + a + ' for ' + q };
  r.q = r.text || q; r.a = a;
  r.shape = r.shape || q.replace(/[0-9,.]+/g, '#').replace(/ (am|pm)/, ' ap').replace(/\b[A-Z][a-z]+\b/g, 'N');
  return r;
}

/* ---------- picking three examples for a page ---------- */
function pick(WS, tp, g, seed, count) {
  var S = WS.makeSheet(tp.id, g, 80, seed), out = [], seen = {}, errors = [], pass, i;
  var badGrammar = /\b1 (extra )?[a-z]+s[ .,]/;
  for (pass = 0; pass < 2 && out.length < count; pass++) {
    for (i = 0; i < S.items.length && out.length < count; i++) {
      var it = S.items[i];
      if (badGrammar.test(it.q)) continue;
      var w = work(tp.id, it.q, it.a);
      if (!w) continue;
      if (w.error) { errors.push(w.error); continue; }
      var key = w.shape + ((tp.id === 'add' || tp.id === 'sub' || tp.id === 'mul' || tp.id === 'div' || tp.id === 'mixed') ? ':' + w.steps.length : '');
      if (pass === 0 && seen[key]) continue;
      if (out.some(function (o) { return o.q === w.q; })) continue;
      /* a worked example should have some working to show */
      if (w.steps.length < 2) continue;
      seen[key] = 1; out.push(w);
    }
  }
  return { examples: out, errors: errors };
}

module.exports = { pick: pick, work: work };
