// Service worker for Kangaroo Corner.
// RELEASE VERSION: bump VERSION below whenever the app shell list or this file's rules change (see README, "Service worker versions").
// Ordinary page and script edits do NOT need a bump: pages and scripts are network-first, so a new release shows at once.
//   - HTML pages and daily.json: network first, saved copy when offline, offline.html as the last resort for page loads.
//   - Scripts and styles (.js, .css): also network first, so a new page never runs against an old script; saved copy when offline.
//   - Images, icons, fonts, manifest: served from the saved copy at once and refreshed in the background (cache first, stale-while-revalidate).
//   - Never touched: POST or other non-GET requests, cross-origin requests (relay, leaderboard, play counter, translator, fonts), range requests.
const VERSION = '2026-12-30.1';
const SHELL = 'fz-shell-' + VERSION, RUNTIME = 'fz-run-' + VERSION;
const SHELL_FILES = ['offline.html', 'kids.html', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'site.css', 'config.js', 'stats.js', 'gsearch.js', 'translate-widget.js',
  'games/index.html', 'games/search-index.js', 'games/gamesearch.js'];
const MAX_RUNTIME = 600;

self.addEventListener('install', e => {
  // each file is added on its own so one missing file cannot stop the install
  e.waitUntil(caches.open(SHELL).then(c => Promise.all(SHELL_FILES.map(f => c.add(new Request(f, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== SHELL && k !== RUNTIME).map(k => caches.delete(k)))).then(() => self.clients.claim())));

const isHtml = r => { const p = new URL(r.url).pathname; return r.mode === 'navigate' || /\.html?$/.test(p) || p.endsWith('/') || p.endsWith('/daily.json') || /\.(js|css)$/.test(p); };
const trim = c => c.keys().then(ks => ks.length > MAX_RUNTIME ? Promise.all(ks.slice(0, ks.length - MAX_RUNTIME).map(k => c.delete(k))) : 0);
const store = (r, res) => { if (res && res.ok && res.status === 200 && res.type === 'basic') { const cp = res.clone(); caches.open(RUNTIME).then(c => c.put(r, cp).then(() => trim(c))); } return res; };
const saved = r => caches.match(r, { ignoreSearch: true });

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || u.pathname.endsWith('/sw.js')) return;
  if (isHtml(r)) {
    e.respondWith(fetch(r).then(res => store(r, res)).catch(() => saved(r).then(m => m || (r.mode === 'navigate' ? caches.match('offline.html') : Response.error()))));
    return;
  }
  e.respondWith(saved(r).then(m => {
    const net = fetch(r).then(res => store(r, res)).catch(() => m || Response.error());
    if (m) e.waitUntil(net);
    return m || net;
  }));
});
