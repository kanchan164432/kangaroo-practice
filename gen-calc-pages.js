// Generates calc/<slug>.html : one landing page per calculator in tools.html.
// Run: node gen-calc-pages.js   (worked-example numbers are computed here, not typed by hand)
'use strict';
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'calc');
const SITE = 'https://kangaroo.kanchankumari.com';
const MANIFEST = process.env.MANIFEST || '/private/tmp/claude-501/s/416298813150/scratchpad/manifest_calc.txt';

// ---------- small exact helpers used to compute every worked example ----------
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; };
const lcm = (a, b) => a / gcd(a, b) * b;
const fr = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return { n, d }; };
const fadd = (a, b) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
const fsub = (a, b) => fr(a.n * b.d - b.n * a.d, a.d * b.d);
const fdiv = (a, b) => fr(a.n * b.d, a.d * b.n);
const fs_ = f => f.n + '/' + f.d;
const mixed = f => { const w = Math.floor(f.n / f.d), r = f.n % f.d; return r ? w + ' ' + r + '/' + f.d : String(w); };
const r2 = (x, dp = 2) => (Math.round((x + Number.EPSILON) * 10 ** dp) / 10 ** dp).toFixed(dp);
const money = x => r2(x, 2);
const roman = n => { let s = ''; [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].forEach(([v, l]) => { while (n >= v) { s += l; n -= v; } }); return s; };
const unroman = s => { const m = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }; let t = 0; for (let i = 0; i < s.length; i++) { const v = m[s[i]], nx = m[s[i + 1]] || 0; t += v < nx ? -v : v; } return t; };
const days = (a, b) => Math.round((Date.UTC(...b) - Date.UTC(...a)) / 864e5);
const addDays = (a, n) => { const d = new Date(Date.UTC(a[0], a[1] - 1, a[2] + n)); return d.toISOString().slice(0, 10); };
const primeFactors = n => { const o = []; for (let p = 2; p * p <= n; p++) while (n % p === 0) { o.push(p); n /= p; } if (n > 1) o.push(n); return o; };

// ---------- shared page pieces (copied from tools.html / study.html) ----------
const HEADER = '<header class="sh"><a class="brand" href="../index.html">🦘 Kangaroo Corner</a><a href="../kids.html">🎮 Fun Zone</a><a href="../study.html">📚 Study</a><a href="../tools.html">🧮 Tools</a><a href="../coding.html">💻 Coding</a><a href="../create.html">🎨 Create</a><a href="../index.html#maths">🏆 Maths Club</a></header>';
const FOOTER = '<div class="sf"><a href="../index.html">All sections</a><a href="../about.html">About</a><a href="../privacy.html">Privacy</a><a href="../contact.html">Contact</a></div>';
const STYLE = `<style>
.calc{background:#fff;border-radius:16px;padding:6px 16px 16px;box-shadow:0 2px 8px #0002;margin:12px 0}
.calc h2{margin-top:.6em}
.f{display:block;margin:10px 0}
.f span{display:block;font-weight:600;margin-bottom:4px}
.f input,.f select,.f textarea{width:100%;min-height:48px}
.keys{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.keys .pill{min-width:48px;min-height:48px;font-weight:700}
.pills{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}
.pills a.pill{display:inline-flex;align-items:center;min-height:48px;padding:8px 14px;text-decoration:none;font-weight:600;font-size:.95em}
.res{background:#f4f6ff;border-radius:14px;padding:12px 14px;margin-top:12px;overflow-wrap:anywhere}
.res .ans{font-size:clamp(22px,6vw,32px);font-weight:800;color:#364fc7;line-height:1.25}
.res h3{margin:.8em 0 .2em}
.res ul.det{padding-left:20px;margin:.5em 0}
.res ol.steps{padding-left:22px}.res ol.steps li{margin:6px 0}
.calc h3{margin:1em 0 .3em}
.crumb{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;font-size:.95em;margin:4px 0 0}
.crumb a{display:inline-flex;align-items:center;min-height:48px;padding:0 4px;color:#364fc7;font-weight:600}
.crumb span[aria-hidden]{color:#888}
.ex{background:#fff;border-radius:14px;padding:4px 16px 12px;box-shadow:0 2px 8px #0002;margin:12px 0;overflow-wrap:anywhere}
.ex h3{margin:.8em 0 .3em}
details.faq{background:#fff;border-radius:14px;box-shadow:0 2px 8px #0002;margin:10px 0;padding:0 16px}
details.faq summary{cursor:pointer;font-weight:700;min-height:48px;display:flex;align-items:center;padding:6px 0;color:#364fc7}
details.faq p{margin:0 0 14px}
.oc{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0;padding:0;list-style:none}
.oc a{display:inline-flex;align-items:center;min-height:48px;padding:8px 14px;border-radius:24px;background:#e9ecff;color:#364fc7;text-decoration:none;font-weight:600}
.oc a:hover,.oc a:focus{background:#5f7dff;color:#fff}
pre.w{background:#f4f6ff;border-radius:10px;padding:10px 12px;overflow-x:auto;max-width:100%;font-size:.95em;margin:.5em 0}
@media print{.pills,.oc{display:none}.calc{box-shadow:none}}
</style>`;

// ---------- the 13 calculators ----------
const C = [];
const add = o => C.push(o);

// 1 fractions
{
  const a = fadd(fr(2, 3), fr(3, 4)), b = fsub(fr(5, 6), fr(1, 4)), c = fdiv(fr(3, 5), fr(9, 10));
  add({
    slug: 'fractions', emoji: '🍕', name: 'Fraction calculator', short: 'Fractions',
    title: 'Fraction Calculator with Steps | Kangaroo Corner',
    desc: 'Free fraction calculator with steps. Add, subtract, multiply and divide fractions and mixed numbers, or simplify a fraction. Answers in lowest terms.',
    lead: 'Type two fractions, pick an operation and get the answer in lowest terms, as a mixed number and as a decimal, with every step written out.',
    intro: ['Fractions trip up many people because the rules change with the operation. Adding needs a common bottom number, multiplying does not, and dividing means flipping. This page keeps all four rules in one place and shows which one it used.',
      'You can enter mixed numbers such as 2 1/4, and the answer comes back as an improper fraction, a mixed number and a decimal. If the decimal repeats, it is shown with the repeating digits in brackets.'],
    how: ['To add or subtract, find a common denominator. The smallest one is the lowest common multiple (LCM) of the two bottom numbers. Rewrite each fraction over it, then add or subtract the tops and leave the bottom alone.',
      'To multiply, multiply the tops together and the bottoms together. To divide, turn the second fraction upside down (its reciprocal) and multiply. Finally divide top and bottom by their greatest common divisor so the fraction is as small as it can be.'],
    examples: [
      ['Adding 2/3 + 3/4', `<p>The LCM of 3 and 4 is ${lcm(3, 4)}. Rewrite: 2/3 = ${2 * 4}/${lcm(3, 4)} and 3/4 = ${3 * 3}/${lcm(3, 4)}. Add the tops: ${8 + 9}/${lcm(3, 4)}.</p><p>Answer: <strong>${fs_(a)}</strong>, which is the mixed number <strong>${mixed(a)}</strong> (about ${r2(a.n / a.d, 4)}).</p>`],
      ['Subtracting 5/6 - 1/4', `<p>The LCM of 6 and 4 is ${lcm(6, 4)}. Rewrite: 5/6 = ${5 * 2}/${lcm(6, 4)} and 1/4 = ${1 * 3}/${lcm(6, 4)}. Subtract: ${10 - 3}/${lcm(6, 4)}.</p><p>Answer: <strong>${fs_(b)}</strong>. It is already in lowest terms because ${b.n} and ${b.d} share no factor.</p>`],
      ['Dividing 3/5 by 9/10', `<p>Flip the second fraction: 9/10 becomes 10/9. Multiply: (3 x 10) / (5 x 9) = ${3 * 10}/${5 * 9}. The GCD of ${3 * 10} and ${5 * 9} is ${gcd(30, 45)}, so divide both by it.</p><p>Answer: <strong>${fs_(c)}</strong>.</p>`]],
    faqs: [['How do I add fractions with different denominators?', 'Find a common denominator, usually the lowest common multiple of the two bottom numbers, rewrite both fractions over it, then add the tops. The calculator shows each of these steps.'],
      ['Can I type a mixed number?', 'Yes. Write the whole number, a space, then the fraction, for example 1 1/2. Negative numbers such as -3/4 also work.'],
      ['Why does my answer look different from my textbook?', 'This calculator always reduces to lowest terms. Your book may leave the answer over a bigger common denominator. Both are equal, and you can check by dividing top and bottom by the same number.'],
      ['What does 0.(3) mean in the decimal?', 'Digits in brackets repeat forever, so 0.(3) is 0.3333... which equals 1/3. Some fractions give a long repeating block, and bracket notation keeps it short.'],
      ['What happens if I divide by zero?', 'A fraction cannot have 0 on the bottom, and you cannot divide by a fraction whose top is 0. The calculator shows a friendly message instead of a result.']]
  });
}
// 2 percentages
{
  const p1 = 15 / 100 * 80, p2 = 12 / 48 * 100, p3 = (65 - 50) / 50 * 100, off = 80 * 25 / 100, sale = 80 - off, tax = sale * 10 / 100;
  add({
    slug: 'percentages', emoji: '％', name: 'Percentage calculator', short: 'Percentages',
    title: 'Percentage Calculator with Steps | Kangaroo Corner',
    desc: 'Free percentage calculator with working. Find a percent of a number, what percent one number is of another, percent change, and sale price with tax.',
    lead: 'Four everyday percentage questions in one place: percent of a number, what percent, percent change, and a discount with sales tax.',
    intro: ['Percentages turn up at the shop, on a test, in a recipe and on the news. The hard part is picking the right sum. This page asks the question in plain words, such as "What is 15% of 80?", so you can match it to your problem.',
      'Each answer comes with the calculation line by line, which makes it useful for checking homework or a shopping bill.'],
    how: ['Percent means out of 100. To find X% of Y, divide X by 100 and multiply by Y. To find what percent X is of Y, divide X by Y and multiply by 100.',
      'Percent change is (new - old) / old x 100. A positive result is an increase and a negative one is a decrease. For a sale, the discount is taken off the original price first, and the sales tax is then added to the reduced price.'],
    examples: [
      ['15% of 80', `<p>15 / 100 = 0.15, and 0.15 x 80 = <strong>${p1}</strong>.</p>`],
      ['What percent is 12 of 48?', `<p>12 / 48 = ${12 / 48}, and ${12 / 48} x 100 = <strong>${p2}%</strong>.</p>`],
      ['Percent change from 50 to 65', `<p>The change is 65 - 50 = 15. Divide by the old value: 15 / 50 = 0.3. As a percent that is <strong>${p3}% increase</strong>.</p>`],
      ['A $80 item at 25% off with 10% tax', `<p>Discount: 25% of 80 = ${off}, so the sale price is 80 - ${off} = ${money(sale)}. Tax on the sale price: 10% of ${sale} = ${tax}. Total: <strong>$${money(sale + tax)}</strong>.</p>`]],
    faqs: [['Is a 20% increase undone by a 20% decrease?', 'No. A rise of 20% on 100 gives 120, and 20% off 120 is 96, not 100. The second percentage is taken of a bigger number.'],
      ['Does the discount or the tax come first?', 'This calculator takes the discount first and then adds sales tax to the reduced price, which is how most shops charge. Rules vary by place, so check your receipt.'],
      ['Can percent change be more than 100%?', 'Yes. If a value goes from 20 to 60, the change is 40, which is 200% of the old value.'],
      ['How do I turn a percent into a decimal?', 'Divide by 100, which moves the decimal point two places left. So 7% is 0.07 and 125% is 1.25.'],
      ['What if the old value is zero?', 'Percent change from zero is undefined, because you would have to divide by zero. Use another way to compare, such as the plain difference.']]
  });
}
// 3 units
{
  const km = 26.2 * 1.609344, ms = 72 * 5 / 18, cF = (100 - 32) * 5 / 9, lb = 150 * 0.45359237;
  add({
    slug: 'units', emoji: '📏', name: 'Unit converter', short: 'Unit converter',
    title: 'Unit Converter: Length, Weight, Temperature | Kangaroo Corner',
    desc: 'Free unit converter for length, weight, volume, speed, area and temperature. Metric and US units, with the conversion factor shown.',
    lead: 'Convert between metric and US units for length, weight, volume, speed, area and temperature, and see the value in every other unit too.',
    intro: ['Recipes, road signs, science homework and online shopping all use different units. This converter covers six groups: length, weight, volume, speed, area and temperature, and shows the factor it used so you can do the same by hand.',
      'Use the swap button to flip the direction, and scroll down in the result to see your value in all the other units of that group.'],
    how: ['Each unit is stored as an exact multiple of one base unit for its group. For length that is the metre, for weight the kilogram, for volume the litre, for speed metres per second and for area the square metre. To convert, multiply by the factor of the unit you have and divide by the factor of the unit you want.',
      'Temperature is different because the scales start at different zeros, so it uses formulas: F = C x 9/5 + 32 and K = C + 273.15. Volumes use US customary units for gallons, cups and fluid ounces.'],
    examples: [
      ['A marathon in kilometres', `<p>1 mile is exactly 1.609344 km. A marathon is 26.2 miles, so 26.2 x 1.609344 = <strong>${r2(km, 2)} km</strong> (to 2 decimals).</p>`],
      ['72 km/h in metres per second', `<p>1 km/h = 1000 m / 3600 s = 5/18 m/s. So 72 x 5/18 = <strong>${ms} m/s</strong>.</p>`],
      ['100 degrees Fahrenheit in Celsius', `<p>Reverse the formula: C = (F - 32) x 5/9 = (100 - 32) x 5/9 = 68 x 5/9 = <strong>${r2(cF, 2)} °C</strong> (to 2 decimals).</p>`],
      ['150 pounds in kilograms', `<p>1 lb is exactly 0.45359237 kg, so 150 x 0.45359237 = <strong>${r2(lb, 2)} kg</strong> (to 2 decimals).</p>`]],
    faqs: [['Are the conversion factors exact?', 'The international inch, foot, yard, mile and pound are defined exactly in metric terms (for example 1 inch = 25.4 mm). Others, like the US gallon, are also exact by definition. Results are rounded only when displayed.'],
      ['Is a US gallon the same as a UK gallon?', 'No. This tool uses the US gallon, which is 3.785411784 litres. The UK (imperial) gallon is bigger, so do not mix them.'],
      ['Why is temperature handled separately?', 'Celsius and Fahrenheit have different zero points as well as different sized degrees, so you must add or subtract an offset, not only multiply.'],
      ['What is a knot?', 'A knot is one nautical mile per hour. A nautical mile is exactly 1852 metres, so one knot is 463/900 metres per second.'],
      ['Can I convert between two different groups, like metres to kilograms?', 'No. Units only convert inside the same group, because they measure different things.']]
  });
}
// 4 average
{
  const L = [3, 7, 7, 2, 9, 4], s = [...L].sort((a, b) => a - b), sum = L.reduce((a, b) => a + b, 0);
  const L2 = [10, 20, 90], L3 = [12, 15, 15, 18, 20];
  add({
    slug: 'average', emoji: '📊', name: 'Average calculator', short: 'Average',
    title: 'Average Calculator: Mean, Median, Mode | Kangaroo Corner',
    desc: 'Free average calculator. Paste a list of numbers to get the mean, median, mode, range, sum and count, with the sorted list and steps shown.',
    lead: 'Paste or type a list of numbers and get the mean, median, mode, range, sum and count in one go.',
    intro: ['When someone says "the average" they usually mean the mean, but the median and the mode answer different questions. This page gives you all of them side by side so you can see how they differ for the same list.',
      'Separate your numbers with spaces, commas or new lines. Decimals and negative numbers are fine.'],
    how: ['The mean is the sum divided by the count. The median is the middle value of the sorted list, or the mean of the two middle values when the count is even. The mode is the most frequent value, and a list can have more than one mode or none at all. The range is the largest value minus the smallest.',
      'The tool sorts your list first and works in exact decimals, so 0.1 + 0.2 comes out as 0.3 and not 0.30000000000000004.'],
    examples: [
      ['The list 3, 7, 7, 2, 9, 4', `<p>Sorted: ${s.join(', ')}. Sum = ${sum} and there are ${L.length} numbers, so the mean is ${sum}/${L.length} = <strong>${r2(sum / L.length, 2)}</strong> (to 2 decimals). With an even count the median is the mean of the two middle values, ${s[2]} and ${s[3]}: (${s[2]} + ${s[3]}) / 2 = <strong>${(s[2] + s[3]) / 2}</strong>. The mode is <strong>7</strong>, because it appears twice. The range is ${s[5]} - ${s[0]} = <strong>${s[5] - s[0]}</strong>.</p>`],
      ['When the mean misleads: 10, 20, 90', `<p>Mean = (10 + 20 + 90) / 3 = <strong>${L2.reduce((a, b) => a + b) / 3}</strong>, but the median is <strong>20</strong>. The one large value pulls the mean up, so the median describes a typical value better here.</p>`],
      ['An odd count: 12, 15, 15, 18, 20', `<p>Five numbers, already sorted, so the median is the middle one, the 3rd: <strong>${L3[2]}</strong>. The sum is ${L3.reduce((a, b) => a + b)}, so the mean is <strong>${L3.reduce((a, b) => a + b) / 5}</strong>. The mode is <strong>15</strong> and the range is ${L3[4] - L3[0]}.</p>`]],
    faqs: [['What is the difference between mean, median and mode?', 'The mean shares the total equally, the median is the middle value, and the mode is the most common value. They can all be different for the same data.'],
      ['Can a list have no mode?', 'Yes. If every value appears the same number of times, for example 1, 2, 3, there is no single most common value. The calculator reports this instead of guessing.'],
      ['Which average should I use for test scores?', 'The mean is the usual choice. If a few scores are very different from the rest, the median gives a fairer picture of the middle.'],
      ['How do I enter fractions?', 'Convert them to decimals first. For example type 0.5 instead of 1/2.'],
      ['Is there a limit to how many numbers I can enter?', 'Long lists work, but the page is meant for homework-sized data. Very large data sets are better handled in a spreadsheet.']]
  });
}
// 5 gcd-lcm
{
  const f84 = primeFactors(84), f126 = primeFactors(126);
  const g3 = gcd(gcd(12, 18), 30), l3 = lcm(lcm(12, 18), 30);
  // Euclid for 252 and 105
  let a = 252, b = 105, steps = []; while (b) { steps.push(`${a} = ${Math.floor(a / b)} x ${b} + ${a % b}`); [a, b] = [b, a % b]; }
  add({
    slug: 'gcd-lcm', emoji: '🔢', name: 'GCD and LCM calculator', short: 'GCD and LCM',
    title: 'GCD and LCM Calculator with Prime Factors | Kangaroo Corner',
    desc: 'Free GCD (HCF) and LCM calculator for up to 8 whole numbers. Shows prime factorisation and Euclid\'s algorithm step by step.',
    lead: 'Enter two to eight whole numbers to get the greatest common divisor (also called HCF) and the least common multiple, with prime factors.',
    intro: ['The greatest common divisor is the biggest number that divides all your numbers exactly. The least common multiple is the smallest number that all of them divide into. They are the two tools behind simplifying and adding fractions.',
      'This calculator names both with their other titles (GCD is also GCF or HCF) and shows two different ways of finding them so you can follow the method taught in your class.'],
    how: ['Prime method: break every number into primes. The GCD takes the primes common to all numbers, each to its lowest power. The LCM takes every prime that appears, each to its highest power.',
      'Euclid\'s method for two numbers: divide the bigger by the smaller, replace the bigger with the smaller and the smaller with the remainder, and repeat until the remainder is 0. The last non-zero remainder is the GCD. The LCM then follows from LCM = (a x b) / GCD.'],
    examples: [
      ['Prime factors of 84 and 126', `<p>84 = ${f84.join(' x ')} and 126 = ${f126.join(' x ')}. The primes in common are 2, 3 and 7, each taken once, so GCD = 2 x 3 x 7 = <strong>${gcd(84, 126)}</strong>. For the LCM take the highest power of every prime: 84 = 2² x 3 x 7 and 126 = 2 x 3² x 7, so LCM = 2² x 3² x 7 = <strong>${lcm(84, 126)}</strong>.</p>`],
      ['Euclid\'s method on 252 and 105', `<pre class="w">${steps.join('\n')}</pre><p>The last non-zero remainder is <strong>${a}</strong>, so GCD(252, 105) = ${a}. Then LCM = 252 x 105 / ${a} = <strong>${252 * 105 / a}</strong>.</p>`],
      ['Three numbers: 12, 18 and 30', `<p>GCD(12, 18) = ${gcd(12, 18)}, then GCD(${gcd(12, 18)}, 30) = <strong>${g3}</strong>. LCM(12, 18) = ${lcm(12, 18)}, then LCM(${lcm(12, 18)}, 30) = <strong>${l3}</strong>.</p>`]],
    faqs: [['Are GCD, GCF and HCF the same thing?', 'Yes. Greatest common divisor, greatest common factor and highest common factor are three names for the same number.'],
      ['What is the GCD of two numbers with no shared factor?', 'It is 1. Such numbers are called coprime, for example 8 and 15.'],
      ['How is the LCM used to add fractions?', 'The LCM of the bottom numbers is the smallest common denominator, so it keeps the numbers in your sum as small as possible.'],
      ['How big can the numbers be?', 'Up to one trillion. Factoring bigger numbers by trial division would be too slow in a browser.'],
      ['Why does the LCM sometimes get huge?', 'It must be a multiple of every number, so with several large numbers that share few primes it can grow quickly.']]
  });
}
// 6 shapes
{
  const s = (13 + 14 + 15) / 2, tri = Math.sqrt(s * (s - 13) * (s - 14) * (s - 15));
  add({
    slug: 'shapes', emoji: '📐', name: 'Area and perimeter calculator', short: 'Area and perimeter',
    title: 'Area and Perimeter Calculator | Kangaroo Corner',
    desc: 'Free area and perimeter calculator for squares, rectangles, triangles, parallelograms, trapezoids, circles and regular polygons, with formulas shown.',
    lead: 'Choose a shape, type its measurements and get the area and perimeter (or circumference) with the formula written out.',
    intro: ['Whether you are covering a floor with tiles or checking a geometry worksheet, the same few formulas come up again and again. This page has them for squares, rectangles, triangles, parallelograms, trapezoids, circles and regular polygons.',
      'Pick a unit such as cm or feet and the result is labelled correctly, with area in square units and perimeter in plain units.'],
    how: ['Area measures the flat space inside a shape. Perimeter is the distance around the edge. A rectangle has area length x width and perimeter 2 x (length + width). A circle has area pi x r² and circumference 2 x pi x r.',
      'For a triangle you can use half x base x height. When only the three sides are known, Heron\'s formula works: with s as half the perimeter, area = square root of s(s - a)(s - b)(s - c). The tool also warns you when three sides cannot form a triangle.'],
    examples: [
      ['A rectangle 8 cm by 5 cm', `<p>Area = 8 x 5 = <strong>${8 * 5} cm²</strong>. Perimeter = 2 x (8 + 5) = <strong>${2 * (8 + 5)} cm</strong>.</p>`],
      ['A circle of radius 7 cm', `<p>Area = pi x 7² = 49 x pi = <strong>${r2(Math.PI * 49, 2)} cm²</strong>. Circumference = 2 x pi x 7 = <strong>${r2(2 * Math.PI * 7, 2)} cm</strong> (both to 2 decimals).</p>`],
      ['A triangle with sides 13, 14 and 15', `<p>s = (13 + 14 + 15) / 2 = ${s}. Area = square root of (${s} x ${s - 13} x ${s - 14} x ${s - 15}) = square root of ${s * (s - 13) * (s - 14) * (s - 15)} = <strong>${tri}</strong> square units. The perimeter is ${13 + 14 + 15}.</p>`]],
    faqs: [['What is the difference between area and perimeter?', 'Perimeter is a length around the outside, so it is measured in cm or metres. Area is the surface inside, so it is measured in square cm or square metres.'],
      ['What value of pi does it use?', 'It uses the full precision value built into your browser, about 3.14159265358979, and rounds only the final display.'],
      ['Why do I need the slanted side of a parallelogram?', 'The area only needs base and height, but the perimeter uses the base and the slanted side, because the height is not an edge.'],
      ['How do I find the area of a trapezoid?', 'Add the two parallel sides, multiply by the height between them and halve it. The slanted sides are only needed for the perimeter.'],
      ['Can I mix units, like cm and metres?', 'Not in one calculation. Convert everything to one unit first, for example using the unit converter.']]
  });
}
// 7 dates
{
  const d1 = days([2025, 1, 1], [2025, 12, 25]), add100 = addDays([2025, 1, 1], 100);
  const mins = (17 * 60 + 45) - (9 * 60 + 30);
  const leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  add({
    slug: 'dates', emoji: '📅', name: 'Time and date calculator', short: 'Time and date',
    title: 'Date Calculator: Days Between Dates and Age | Kangaroo Corner',
    desc: 'Free date calculator. Count days between two dates, add or subtract days, find an exact age and the gap between two clock times.',
    lead: 'Count the days between two dates, add or subtract days, work out an exact age, or find how long it is between two times of day.',
    intro: ['How many days until the holiday? What date is 100 days from now? How old is someone today, in years, months and days? This page answers those and a few more calendar questions.',
      'It also has two clock tools: the time between a start and end time, and adding or subtracting hours and minutes. Everything uses plain calendar dates and does not involve time zones.'],
    how: ['Each date is turned into a running day count, so the days between two dates is simply one count minus the other. This takes leap years into account: a year is a leap year if it divides by 4, except century years, which must divide by 400.',
      'For years, months and days, whole months are counted first. If the target day does not exist in a month (such as 31 February), the last day of that month is used. Clock times are stored as minutes after midnight and wrap around past midnight.'],
    examples: [
      ['1 January to 25 December 2025', `<p>The two dates are in the same non-leap year. The gap is <strong>${d1} days</strong> (counting from the start date but not including the end date).</p>`],
      ['100 days after 1 January 2025', `<p>Adding 100 days gives <strong>${add100}</strong>.</p>`],
      ['Time between 09:30 and 17:45', `<p>17:45 is ${17 * 60 + 45} minutes after midnight and 09:30 is ${9 * 60 + 30}. The difference is ${mins} minutes, which is <strong>${Math.floor(mins / 60)} hours ${mins % 60} minutes</strong>.</p>`],
      ['Is a year a leap year?', `<p>${[1900, 2000, 2024, 2100].map(y => `${y}: ${leap(y) ? 'leap' : 'not leap'}`).join('; ')}. Century years are leap only when divisible by 400.</p>`]],
    faqs: [['Does the day count include the end date?', 'By default the end date is not counted, so 1 to 2 January is 1 day. Switch the option to include it if you want both ends counted.'],
      ['How is age worked out?', 'It counts whole years from the birth date, then whole months, then days, and also tells you how many days remain until the next birthday.'],
      ['What about people born on 29 February?', 'Birthdays on 29 February are a special case. The calculator counts whole months first and uses the last day of a month when the exact day does not exist, which is a common convention.'],
      ['Does it know about time zones or daylight saving?', 'No. It works with calendar dates and clock times only, so it is not suitable for flight times across zones.'],
      ['Can it count only working days?', 'Not yet. It counts every calendar day, including weekends and holidays.']]
  });
}
// 8 interest
{
  const simple = 1000 * 5 * 3 / 100, comp1 = 1000 * Math.pow(1.05, 10), comp12 = 1000 * Math.pow(1 + 0.05 / 12, 120), cont = 1000 * Math.exp(0.05 * 10);
  const yrs = [1, 2, 3].map(t => money(1000 * Math.pow(1.05, t)));
  add({
    slug: 'interest', emoji: '💰', name: 'Simple and compound interest calculator', short: 'Interest',
    title: 'Simple and Compound Interest Calculator | Kangaroo Corner',
    desc: 'Free simple and compound interest calculator with year-by-year balances. Compare yearly, monthly, daily and continuous compounding.',
    lead: 'Work out simple or compound interest, choose how often it is added, and see the balance year by year.',
    intro: ['Interest is the price of borrowing money, or the reward for saving it. Simple interest grows in a straight line while compound interest grows faster, because earlier interest earns interest of its own.',
      'This calculator is for learning and quick comparisons. It does not know about fees, tax or changing rates, so real accounts may differ.'],
    how: ['Simple interest: Interest = Principal x Rate x Time / 100, with the rate as a percent per year and the time in years. The total is the principal plus the interest.',
      'Compound interest: Amount = P x (1 + r/n)^(n x t), where r is the yearly rate as a decimal, n is how many times a year interest is added and t is the number of years. If interest is added continuously, the formula becomes P x e^(r x t).'],
    examples: [
      ['Simple interest on 1000 at 5% for 3 years', `<p>Interest = 1000 x 5 x 3 / 100 = <strong>${simple}</strong>. The total is ${1000 + simple}.</p>`],
      ['Compound interest, 5% yearly for 10 years', `<p>Amount = 1000 x 1.05^10 = <strong>${money(comp1)}</strong>, so the interest is ${money(comp1 - 1000)}. Year by year the balance is ${yrs.join(', ')} for years 1, 2 and 3.</p>`],
      ['Same 5% rate, but monthly and continuous', `<p>Monthly (n = 12): 1000 x (1 + 0.05/12)^120 = <strong>${money(comp12)}</strong>. Continuous: 1000 x e^0.5 = <strong>${money(cont)}</strong>. More frequent compounding gives slightly more.</p>`]],
    faqs: [['What is the difference between simple and compound interest?', 'Simple interest is paid only on the original amount. Compound interest is paid on the original amount plus the interest already added.'],
      ['Does compounding more often always give more?', 'Yes, but the gain shrinks. Going from yearly to monthly helps noticeably, while going from daily to continuous makes only a tiny difference.'],
      ['Can I enter time in months?', 'Yes, choose months in the time box and it converts to years for you.'],
      ['Is the rate per year?', 'Yes. Enter the yearly rate as a percent, for example 5 for 5%.'],
      ['Will this match my bank balance?', 'Not necessarily. Banks may use different day-count rules, round at each step, or charge fees, so treat this as an estimate.']]
  });
}
// 9 ratio
{
  const x = 9 * 4 / 3, g = gcd(gcd(12, 18), 30);
  add({
    slug: 'ratio', emoji: '⚖️', name: 'Ratio and proportion calculator', short: 'Ratio',
    title: 'Ratio Calculator: Simplify and Share | Kangaroo Corner',
    desc: 'Free ratio and proportion calculator. Simplify ratios, solve A:B = C:D for the missing number, and share an amount in a given ratio.',
    lead: 'Simplify a ratio, solve a missing number in a proportion, or split an amount into shares by a ratio.',
    intro: ['A ratio compares amounts, like 2 cups of flour to 1 cup of sugar. Ratios help with scaling recipes, mixing paint, drawing maps to scale and sharing money fairly.',
      'There are three tools here, one for each common task. Decimals and fractions inside a ratio are accepted and are converted to whole numbers for you.'],
    how: ['To simplify, divide every part of the ratio by the greatest common divisor. To solve a proportion A : B = C : D, cross-multiply: A x D = B x C, so any one missing value is found by multiplying and dividing the other three.',
      'To share an amount, add the ratio parts to get the total number of parts, divide the amount by that total to get one part, and multiply by each ratio number. The shares add back to the amount.'],
    examples: [
      ['Simplify 12 : 18 : 30', `<p>The GCD of 12, 18 and 30 is ${g}. Dividing: ${12 / g} : ${18 / g} : ${30 / g}. So the simplest form is <strong>${12 / g} : ${18 / g} : ${30 / g}</strong>.</p>`],
      ['Solve 3 : 4 = 9 : x', `<p>Cross-multiply: 3 x x = 4 x 9 = ${4 * 9}. So x = ${4 * 9} / 3 = <strong>${x}</strong>. Check: 9 is 3 x 3 and ${x} is 4 x 3.</p>`],
      ['Share 500 in the ratio 2 : 3', `<p>Total parts = 2 + 3 = 5. One part = 500 / 5 = ${500 / 5}. Shares: 2 x ${500 / 5} = <strong>${2 * 100}</strong> and 3 x ${500 / 5} = <strong>${3 * 100}</strong>. They add to ${2 * 100 + 3 * 100}.</p>`]],
    faqs: [['What is the difference between a ratio and a fraction?', 'A ratio compares parts to parts (2 : 3), while a fraction compares a part to the whole (2/5 when the whole is 5 parts).'],
      ['Can ratios have more than two numbers?', 'Yes. A ratio like 2 : 3 : 5 is fine for simplifying and sharing.'],
      ['How do I enter a ratio?', 'Separate the numbers with a colon or a space, for example 12:18:30 or 12 18 30.'],
      ['Which box do I leave empty in a proportion?', 'Leave the one you want to find empty and fill in the other three.'],
      ['Why is the order of a ratio important?', '2 : 3 and 3 : 2 are different. The first number always belongs to the first thing named.']]
  });
}
// 10 bases
{
  const n = 255, b2 = n.toString(2), b8 = n.toString(8), b16 = n.toString(16).toUpperCase();
  add({
    slug: 'bases', emoji: '💾', name: 'Number base converter', short: 'Number bases',
    title: 'Binary, Octal, Decimal and Hex Converter | Kangaroo Corner',
    desc: 'Free number base converter. Convert between binary, octal, decimal and hexadecimal with the place-value working shown for any size of number.',
    lead: 'Convert whole numbers between binary (base 2), octal (base 8), decimal (base 10) and hexadecimal (base 16) with the working.',
    intro: ['We count in tens, but computers work in twos. Binary has only 0 and 1, and hexadecimal is a short way to write long binary numbers, which is why you see it in colour codes like #FF8800.',
      'Type a number, say which base it is in, and see it in all four bases at once. You can use prefixes such as 0x for hex and 0b for binary.'],
    how: ['Every digit has a place value that is a power of the base. In decimal the places are 1, 10, 100 and so on; in binary they are 1, 2, 4, 8 and so on. Multiply each digit by its place value and add to read any number.',
      'To convert from decimal to another base, divide by the new base repeatedly and write down the remainders, then read them from the last one to the first. In hexadecimal the digits above 9 are the letters A (10) to F (15).'],
    examples: [
      ['255 in other bases', `<p>Binary: <strong>${b2}</strong>. Octal: <strong>${b8}</strong>. Hexadecimal: <strong>${b16}</strong>. Check the hex: F = 15, so 15 x 16 + 15 = ${15 * 16 + 15}.</p>`],
      ['Binary 101101 to decimal', `<p>Place values from the right: 1, 2, 4, 8, 16, 32. The digits 1 0 1 1 0 1 mean 32 + 8 + 4 + 1 = <strong>${parseInt('101101', 2)}</strong>.</p>`],
      ['Hex 2A to decimal', `<p>2 x 16 + 10 (A is 10) = ${2 * 16} + 10 = <strong>${parseInt('2A', 16)}</strong>. In binary that is ${parseInt('2A', 16).toString(2)}.</p>`]],
    faqs: [['Why do programmers use hexadecimal?', 'One hex digit stands for exactly four binary digits, so long binary numbers become much shorter and easier to read.'],
      ['Does it work with fractions or decimals like 0.5?', 'No. It converts whole numbers, positive or negative.'],
      ['Are letters case sensitive?', 'No. ff and FF are the same hex number.'],
      ['How big a number can I convert?', 'Very big. The page uses arbitrary-size integers, so it is not limited to 32 or 64 bits.'],
      ['What are 0x and 0b?', 'They are common prefixes meaning hexadecimal and binary. You may type them and the calculator will understand.']]
  });
}
// 11 roman
{
  add({
    slug: 'roman', emoji: '🏛️', name: 'Roman numeral converter', short: 'Roman numerals',
    title: 'Roman Numeral Converter, 1 to 3999 | Kangaroo Corner',
    desc: 'Free Roman numeral converter for 1 to 3999. Turn numbers into Roman numerals and back, with the rule for each part explained.',
    lead: 'Turn a number from 1 to 3999 into Roman numerals, or type a Roman numeral to see its value.',
    intro: ['You meet Roman numerals on clock faces, film copyright dates, book chapters and sports events such as the Super Bowl. Reading them is easy once you know the seven letters and one subtraction rule.',
      'This converter works in both directions and says why a numeral is not standard, for example IIII or VX.'],
    how: ['The letters are I = 1, V = 5, X = 10, L = 50, C = 100, D = 500 and M = 1000. Read left to right adding values, except when a smaller letter comes before a larger one, in which case it is subtracted: IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900.',
      'To write a number, split it into thousands, hundreds, tens and ones and write each part, so the standard form never repeats a letter more than three times in a row. The largest number in this standard system is 3999 (MMMCMXCIX).'],
    examples: [
      ['1994 as Roman numerals', `<p>1000 = M, 900 = CM, 90 = XC, 4 = IV. Joined: <strong>${roman(1994)}</strong>.</p>`],
      ['2025 as Roman numerals', `<p>2000 = MM, 20 = XX, 5 = V. Joined: <strong>${roman(2025)}</strong>.</p>`],
      ['XLVIII back to a number', `<p>XL = 40 (X before L is subtracted), V = 5, III = 3. Total 40 + 5 + 3 = <strong>${unroman('XLVIII')}</strong>. Check: ${roman(48)}.</p>`]],
    faqs: [['Why does the converter stop at 3999?', 'Standard Roman numerals have no letter for 5000 and no accepted way to write 4000, so 3999 (MMMCMXCIX) is the largest.'],
      ['Is there a Roman numeral for zero?', 'No. The Romans did not use zero as a number in this system.'],
      ['Is IIII ever correct?', 'You sometimes see IIII on clock faces, but standard modern writing uses IV. The converter explains this.'],
      ['Can I subtract any smaller letter from a larger one?', 'No. Only I, X and C can be subtracted, and only from the next two bigger letters. So IC for 99 is not standard; use XCIX.'],
      ['Does lower case work?', 'Yes. Type xlviii or XLVIII and you get the same answer.']]
  });
}
// 12 quadratic
{
  const q = (a, b, c) => { const D = b * b - 4 * a * c; return { D, x1: (-b + Math.sqrt(D)) / (2 * a), x2: (-b - Math.sqrt(D)) / (2 * a), vx: -b / (2 * a), vy: c - b * b / (4 * a) }; };
  const e1 = q(1, -3, 2), e2 = q(2, -4, -6), D3 = 2 * 2 - 4 * 1 * 5, e4 = q(1, -6, 9);
  add({
    slug: 'quadratic', emoji: '📈', name: 'Quadratic equation solver', short: 'Quadratic equations',
    title: 'Quadratic Equation Solver with Steps | Kangaroo Corner',
    desc: 'Free quadratic equation solver. Enter a, b and c to get the discriminant, real or complex roots, and the vertex of the parabola with steps.',
    lead: 'Enter a, b and c for ax² + bx + c = 0 and get the discriminant, both roots (real or complex) and the vertex.',
    intro: ['Quadratic equations describe the path of a thrown ball, the shape of a satellite dish and many area problems. Solving one means finding the values of x that make the expression equal to zero.',
      'The solver always shows the discriminant first, because that single number tells you what kind of answers to expect before you calculate them.'],
    how: ['The quadratic formula is x = (-b ± √(b² - 4ac)) / 2a. The part inside the root, D = b² - 4ac, is the discriminant. If D is positive there are two different real roots; if D is zero there is one repeated root; if D is negative there are two complex roots containing i, where i² = -1.',
      'The graph of the equation is a parabola with its turning point (vertex) at x = -b / 2a. Substitute that x back into the equation to get the height of the vertex.'],
    examples: [
      ['x² - 3x + 2 = 0', `<p>D = (-3)² - 4(1)(2) = ${e1.D - 0}. Roots: (3 ± 1) / 2, so <strong>x = ${e1.x1}</strong> and <strong>x = ${e1.x2}</strong>. Vertex at x = ${e1.vx}, y = ${e1.vy}.</p>`],
      ['2x² - 4x - 6 = 0', `<p>D = (-4)² - 4(2)(-6) = 16 + 48 = ${e2.D}. √${e2.D} = 8. Roots: (4 ± 8) / 4, so <strong>x = ${e2.x1}</strong> and <strong>x = ${e2.x2}</strong>.</p>`],
      ['x² + 2x + 5 = 0 (complex roots)', `<p>D = 2² - 4(1)(5) = ${D3}. Negative, so no real roots. √${D3} = 4i, giving x = (-2 ± 4i) / 2 = <strong>-1 ± 2i</strong>.</p>`],
      ['x² - 6x + 9 = 0 (repeated root)', `<p>D = (-6)² - 4(1)(9) = ${e4.D}. One repeated root: x = 6 / 2 = <strong>${e4.x1}</strong>. The vertex touches the x-axis there.</p>`]],
    faqs: [['What if a is 0?', 'Then the equation is not quadratic, because there is no x² term. It is a straight-line equation, bx + c = 0, and the calculator tells you so.'],
      ['What does a negative discriminant mean?', 'The parabola never crosses the x-axis, so there are no real solutions. The solutions are complex numbers that come as a matching pair.'],
      ['Why are some answers exact fractions?', 'When the discriminant is a perfect square, the roots are rational numbers, and the solver shows them exactly.'],
      ['What is the vertex?', 'It is the lowest point of a parabola that opens upwards, or the highest point of one that opens downwards.'],
      ['Can I check my answer?', 'Yes. Put each root back into ax² + bx + c. If the result is 0, it is correct.']]
  });
}
// 13 scientific
{
  const v1 = 2 * Math.pow(3 + 4, 2) / 7, v2 = Math.sqrt(144) + 120, v3 = Math.sin(30 * Math.PI / 180), v4 = -Math.pow(2, 2);
  add({
    slug: 'scientific', emoji: '🧮', name: 'Scientific calculator', short: 'Scientific calculator',
    title: 'Online Scientific Calculator with Steps | Kangaroo Corner',
    desc: 'Free online scientific calculator. Type a whole expression with brackets, powers, roots, trig and logs. Degrees or radians. No code is run.',
    lead: 'Type a whole calculation the way you would write it, with brackets, powers, roots, trig and logs, and see it evaluated.',
    intro: ['Instead of pressing keys one at a time, you type the full expression and the calculator works it out following the correct order of operations. That makes it easy to spot a typing mistake before you trust the answer.',
      'Use the buttons under the box for brackets, powers and functions, or type them directly. The word ans brings back your previous result.'],
    how: ['Order of operations: brackets first, then powers and factorials, then multiplication and division, then addition and subtraction. A minus sign in front of a power applies after the power, so -2^2 is -4, while (-2)^2 is 4.',
      'Functions available include sqrt, cbrt, sin, cos, tan, asin, acos, atan, ln, log (base 10), log2, exp, abs, floor, ceil, round, min and max, plus constants pi and e. The page uses its own small expression reader and never runs what you type as program code.'],
    examples: [
      ['2 * (3 + 4)^2 / 7', `<p>Brackets: 3 + 4 = 7. Power: 7² = 49. Then 2 x 49 = 98, and 98 / 7 = <strong>${v1}</strong>.</p>`],
      ['sqrt(144) + 5!', `<p>sqrt(144) = 12. 5! = 5 x 4 x 3 x 2 x 1 = 120. Sum: <strong>${v2}</strong>.</p>`],
      ['sin(30) in degrees mode', `<p>The sine of 30 degrees is <strong>${Math.round(v3 * 1e12) / 1e12}</strong>. In radians mode, sin(30) is a different number, because 30 radians is about 1718.9 degrees.</p>`],
      ['-2^2 versus (-2)^2', `<p>-2^2 is <strong>${v4}</strong> because the power is done first. (-2)^2 is <strong>${Math.pow(-2, 2)}</strong>.</p>`]],
    faqs: [['Why is my trig answer odd?', 'Check the angle setting. Degrees and radians give very different results for the same number.'],
      ['Is it safe to type anything in?', 'Yes. The calculator reads your expression with its own parser and does not run it as code.'],
      ['How many digits does it show?', 'About 12 significant digits, which hides tiny floating-point noise, so 0.1 + 0.2 shows as 0.3.'],
      ['How do I use percent?', 'A percent sign divides by 100, so 50% is 0.5. To take 20% of 80, type 20% * 80.'],
      ['What does ans do?', 'It stands for your last result, so you can build on it without retyping.']]
  });
}

// ---------- build pages ----------
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = h => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

function page(c) {
  const url = `${SITE}/calc/${c.slug}.html`;
  const others = C.filter(o => o.slug !== c.slug);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebApplication', name: c.name, url, description: c.desc, applicationCategory: 'EducationalApplication', operatingSystem: 'Any (web browser)', isAccessibleForFree: true, inLanguage: 'en', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, isPartOf: { '@type': 'WebSite', name: 'Kangaroo Corner', url: SITE + '/' } },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: 'Tools', item: SITE + '/tools.html' }, { '@type': 'ListItem', position: 3, name: c.name, item: url }] },
      { '@type': 'FAQPage', mainEntity: c.faqs.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } })) }
    ]
  };
  const ldText = JSON.stringify(ld).replace(/</g, '\\u003c');
  const og = `<meta property="og:site_name" content="Kangaroo Corner"><meta property="og:title" content="${esc(c.title)}"><meta property="og:description" content="${esc(c.desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/og-image.png?v=2"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${SITE}/og-image.png?v=2">`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(c.title)}</title>${og}
<meta name="description" content="${esc(c.desc)}">
<link rel="canonical" href="${url}">
<link rel="stylesheet" href="../site.css">
${STYLE}
<script type="application/ld+json">${ldText}</script>
</head>
<body>
${HEADER}
<main class="sm">
<nav class="crumb noprint" aria-label="Breadcrumb"><a href="../index.html">Home</a><span aria-hidden="true">›</span><a href="../tools.html">Tools &amp; Calculators</a><span aria-hidden="true">›</span><span aria-current="page">${esc(c.name)}</span></nav>
<h1>${c.emoji} ${esc(c.name)}</h1>
<p class="lead">${esc(c.lead)}</p>
<section id="c-${c.slug}" data-calc="${c.slug}" class="calc">
<h2>Try it</h2>
<div class="cbox"></div>
</section>
<noscript><p class="bad-t">This calculator needs JavaScript. Please turn it on in your browser.</p></noscript>
<h2>About this calculator</h2>
${c.intro.map(p => `<p>${esc(p)}</p>`).join('\n')}
<h2>How it works</h2>
${c.how.map(p => `<p>${esc(p)}</p>`).join('\n')}
<h2>Worked examples</h2>
${c.examples.map(e => `<div class="ex"><h3>${esc(e[0])}</h3>${e[1]}</div>`).join('\n')}
<h2>Frequently asked questions</h2>
${c.faqs.map(f => `<details class="faq"><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('\n')}
<h2>Other calculators</h2>
<ul class="oc">${others.map(o => `<li><a href="${o.slug}.html">${o.emoji} ${esc(o.short)}</a></li>`).join('')}</ul>
<p class="muted">See all of them on the <a href="../tools.html">Tools &amp; Calculators</a> page, or go back to the <a href="../index.html">Kangaroo Corner home page</a>. Everything runs in your browser and nothing you type is sent anywhere.</p>
</main>
${FOOTER}
<script src="../tools.js"></script>
<script src="../config.js"></script><script src="../stats.js"></script>
<script src="../translate-widget.js"></script></body></html>
`;
}

fs.mkdirSync(OUT, { recursive: true });
const paths = [];
C.forEach(c => { fs.writeFileSync(path.join(OUT, c.slug + '.html'), page(c)); paths.push('calc/' + c.slug + '.html'); });
fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, paths.join('\n') + '\n');
console.log('wrote', paths.length, 'pages');
