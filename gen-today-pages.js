// Builds today/index.html and today/<date>.html from archive/<date>.json (one file saved per day by fetch-daily.js).
const fs = require('fs'), path = require('path');
const B = 'https://kangaroo.kanchankumari.com/';
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tools = fs.readFileSync('tools.html', 'utf8');
const header = (tools.match(/<header class="sh">[\s\S]*?<\/header>/) || [''])[0].replace(/href="(?!http)/g, 'href="../');
const files = fs.existsSync('archive') ? fs.readdirSync('archive').filter(f => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse() : [];
fs.rmSync('today', { recursive: true, force: true }); fs.mkdirSync('today');
const long = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const head = (title, desc, url) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${B}${url}">
<meta property="og:site_name" content="Kangaroo Corner"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${B}${url}"><meta property="og:image" content="${B}og-image.png?v=2"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="../site.css"></head><body>
${header}
<main class="sm">`;
const foot = `</main>
<div class="sf"><a href="../index.html">All sections</a><a href="../about.html">About</a><a href="../privacy.html">Privacy</a><a href="../contact.html">Contact</a></div>
<script src="../config.js"></script><script src="../stats.js"></script></body></html>
`;
const page = (date, d, prev, next) => {
  let h = `<p><a href="index.html">Today archive</a> › ${esc(long(date))}</p><h1>✨ ${esc(long(date))}: history, space and art</h1>`;
  if (d.history && d.history.length) h += `<section class="card"><h2>📜 On this day in history</h2>${d.history.map(x => `<p><b>${esc(x.year)}:</b> ${esc(x.text)}</p>`).join('')}</section>`;
  if (d.births && d.births.length) h += `<section class="card"><h2>🎂 Born on this day</h2>${d.births.map(x => `<p><b>${esc(x.year)}:</b> ${esc(x.text)}</p>`).join('')}</section>`;
  if (d.apod) h += `<section class="card"><h2>🔭 NASA picture of the day</h2><img src="${esc(d.apod.url)}" alt="${esc(d.apod.title)}" loading="lazy" style="width:100%;border-radius:12px"><p><b>${esc(d.apod.title)}</b></p><p>${esc(d.apod.text)}</p><p class="muted">Credit: ${esc(d.apod.credit)}</p></section>`;
  if (d.art) h += `<section class="card"><h2>🖼️ Art of the day</h2><img src="${esc(d.art.img)}" alt="${esc(d.art.title)}" loading="lazy" style="width:100%;border-radius:12px"><p><b>${esc(d.art.title)}</b> by ${esc(d.art.artist)}${d.art.date ? ' (' + esc(d.art.date) + ')' : ''}</p><p class="muted">The Metropolitan Museum of Art, public domain.</p></section>`;
  if (d.trivia && d.trivia.length) { const q = d.trivia[Number(date.slice(8)) % d.trivia.length]; h += `<section class="card"><h2>❓ Question of the day</h2><p>${esc(q.q)}</p><details><summary>Show the answer</summary><p><b>${esc(q.a)}</b></p></details></section>`; }
  h += `<p class="muted" style="font-size:13px">Free sources: Wikipedia (CC BY-SA), NASA, The Met Open Access, Open Trivia Database (CC BY-SA).</p><p>${prev ? `<a href="${prev}.html">← ${esc(long(prev))}</a>` : ''} ${next ? ` &nbsp; <a href="${next}.html">${esc(long(next))} →</a>` : ''}</p>`;
  const first = d.history && d.history[0] ? d.history[0].text.slice(0, 90) : 'history, space and art';
  return head(`${long(date)}: On This Day, NASA Picture and Art | Kangaroo Corner`, `${long(date)}: ${first}. Plus the NASA picture, a famous artwork and a quiz question. Free and kid-friendly.`, `today/${date}.html`) + h + foot;
};
const dates = files.map(f => f.slice(0, 10));
dates.forEach((date, i) => { const d = JSON.parse(fs.readFileSync(`archive/${date}.json`, 'utf8')); fs.writeFileSync(`today/${date}.html`, page(date, d, dates[i + 1], dates[i - 1])); });
fs.writeFileSync('today/index.html', head('Today Archive: History, NASA Pictures and Art, Day by Day | Kangaroo Corner', 'Browse every day: what happened in history, the NASA picture of the day, a famous artwork and a quiz question. Free and kid-friendly.', 'today/') +
  `<h1>✨ Today archive</h1><p>A new page every day with history, a NASA picture, a famous painting and a question.</p><ul>${dates.map(d => `<li><a href="${d}.html">${esc(long(d))}</a></li>`).join('')}</ul>` + foot);
fs.writeFileSync(process.argv[2] || '/dev/null', ['today/index.html'].concat(dates.map(d => `today/${d}.html`)).join('\n') + '\n');
console.log('today pages:', dates.length + 1);
