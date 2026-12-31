// Builds sitemap.xml from the real files on disk so it cannot go stale. Usage: node gen-sitemap.js (also run by gen-game-pages.js).
// <lastmod> is the date the page content last changed as seen by this script: sitemap-lastmod.json remembers a hash and a date for every URL,
// and the date only moves when the file's bytes change (file times are useless on a fresh git checkout, so they are not used).
// Pages built in the deploy job (today/) are added by .github/workflows/pages.yml.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = __dirname, SITE = 'https://kangaroo.kanchankumari.com/';
const SKIP_ROOT = new Set(['admin.html', 'offline.html']); // private or not for search
const DIRS = ['games', 'calc', 'sheets', 'seasons'];
const ORDER = ['index.html', 'kids.html'];

function urls() {
  const root = fs.readdirSync(ROOT).filter(f => /\.html$/.test(f) && !SKIP_ROOT.has(f))
    .sort((a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99) || a.localeCompare(b));
  const out = root.map(f => f);
  DIRS.forEach(d => { const dir = path.join(ROOT, d); if (fs.existsSync(dir)) fs.readdirSync(dir).filter(f => /\.html$/.test(f)).sort((a, b) => a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b)).forEach(f => out.push(d + '/' + f)); });
  return out;
}

function write(today) {
  today = today || new Date().toLocaleDateString('en-CA');
  const memFile = path.join(ROOT, 'sitemap-lastmod.json');
  const mem = fs.existsSync(memFile) ? JSON.parse(fs.readFileSync(memFile, 'utf8')) : {};
  const next = {}, files = urls();
  files.forEach(f => {
    const h = crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 12);
    next[f] = mem[f] && mem[f][0] === h ? mem[f] : [h, today];
  });
  fs.writeFileSync(memFile, JSON.stringify(next, null, 0).replace(/\],"/g, '],\n"') + '\n');
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    files.map(f => `<url><loc>${SITE}${f === 'index.html' ? '' : f}</loc><lastmod>${next[f][1]}</lastmod></url>`).join('\n') + '\n</urlset>\n';
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml);
  console.log('sitemap: ' + files.length + ' URLs');
  return files.length;
}
if (require.main === module) write();
module.exports = { write, urls, SITE };
