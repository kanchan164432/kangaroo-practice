// Shared helpers for question templates.
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const frac = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : `${n}/${d}`; };
const num = x => String(+x.toFixed(2));
const pad = n => String(n).padStart(2, '0');
const SUB = { 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 10: '₁₀' };
const sup = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const fmt12 = m => { m = ((m % 720) + 720) % 720; const h = Math.floor(m / 60) || 12; return `${h}:${pad(m % 60)}`; };
const fmt24 = m => { m = ((m % 1440) + 1440) % 1440; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };
const divisors = n => { const d = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; };
const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
const lcm = (...a) => a.reduce((x, y) => x * y / gcd(x, y));
const NAMES = ['Ben', 'Priya', 'Omar', 'Lena', 'Kai', 'Zoe', 'Ravi', 'Mia', 'Tom', 'Aisha', 'Noah', 'Sara'];
module.exports = { gcd, frac, num, pad, SUB, sup, fmt12, fmt24, divisors, C, lcm, NAMES };
