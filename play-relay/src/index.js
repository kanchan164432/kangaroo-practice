// Kangaroo Corner "play with a friend" relay.
// A room is a Durable Object named by a random code. It holds at most two WebSockets and copies each
// small JSON message from one to the other. It stores nothing, has no chat, and closes after 3 hours.
const ALLOWED = ['https://kangaroo.kanchankumari.com', 'http://localhost:8123', 'http://127.0.0.1:8123'];
const CODE = /^[A-HJ-NP-Z2-9]{4,6}$/; // no 0/O/1/I
const MAX_MSG = 400, MAX_AGE_MS = 3 * 3600 * 1000;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/board/')) return boardRoute(req, env, url);
    const m = url.pathname.match(/^\/room\/([A-Za-z0-9]{4,6})$/);
    if (!m) return new Response('Kangaroo Corner play relay', { status: 200 });
    const code = m[1].toUpperCase();
    if (!CODE.test(code)) return new Response('bad code', { status: 400 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
    const origin = req.headers.get('Origin');
    if (origin && !ALLOWED.includes(origin)) return new Response('forbidden', { status: 403 });
    const stub = env.ROOMS.get(env.ROOMS.idFromName(code));
    return stub.fetch(req);
  }
};

export class Room {
  constructor(state) { this.state = state; }
  async fetch(req) {
    const role = new URL(req.url).searchParams.get('role') === 'host' ? 'host' : 'join';
    const live = this.state.getWebSockets();
    const hasHost = live.some(w => (this.state.getTags(w) || []).includes('host'));
    const pair = new WebSocketPair(), [client, server] = Object.values(pair);
    // Reject politely over the socket so the page can show a friendly message.
    const refuse = reason => { server.accept(); server.send(JSON.stringify({ t: 'err', reason })); server.close(1008, reason); return new Response(null, { status: 101, webSocket: client }); };
    if (role === 'host' && hasHost) return refuse('code-in-use');
    if (role === 'join' && !hasHost) return refuse('no-such-room');
    if (live.length >= 2) return refuse('room-full');
    this.state.acceptWebSocket(server, [role]);
    if (role === 'host') await this.state.storage.setAlarm(Date.now() + MAX_AGE_MS);
    server.send(JSON.stringify({ t: 'hello', role }));
    if (role === 'join') for (const w of this.state.getWebSockets()) try { w.send(JSON.stringify({ t: 'peer', n: 2 })); } catch (e) {}
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > MAX_MSG) return;
    let o; try { o = JSON.parse(msg); } catch (e) { return; }
    if (!o || typeof o !== 'object' || o.t !== 'm') return;
    const out = JSON.stringify({ t: 'm', d: o.d });
    if (out.length > MAX_MSG + 20) return;
    for (const w of this.state.getWebSockets()) if (w !== ws) try { w.send(out); } catch (e) {}
  }
  webSocketClose(ws) { this.#left(ws); }
  webSocketError(ws) { this.#left(ws); }
  #left(ws) {
    for (const w of this.state.getWebSockets()) if (w !== ws) try { w.send(JSON.stringify({ t: 'left' })); w.close(1000, 'peer left'); } catch (e) {}
  }
  async alarm() { for (const w of this.state.getWebSockets()) try { w.close(1000, 'expired'); } catch (e) {} }
}

// ---------------- Leaderboards ----------------
// One Durable Object ("global") keeps wins per game for each player. A player is a random id made by the browser, plus a
// name chosen once (then locked). Stored: id, name, win counts. Never stored: IP address, anything else about the child.
// Wins come from the browser, so this is a friendly board, not a prize contest: submissions are rate limited and checked.
const STRONG = ['fuck','shit','bitch','cunt','pussy','penis','vagina','porn','nazi','hitler','rape','slut','whore','nigg','retard','suicide','cocaine','boob','isis','kkk','tranny','faggot'];
const WORDS = ['ass','arse','dick','cock','sex','nude','fag','paki','coon','chink','spic','tits','anus','damn','hell','kill','weed','drug','poop','idiot','stupid','satan','dumb','butt','piss'];
const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '$': 's', '@': 'a', '!': 'i', '|': 'l' };
export function cleanName(raw) {
  const n = String(raw == null ? '' : raw).normalize('NFKC').replace(/\s+/g, ' ').trim();
  if (n.length < 2 || n.length > 12) return null;
  if (!/^[\p{L}\p{N} ]+$/u.test(n)) return null;
  const lo = n.toLowerCase().replace(/[01345$@!|]/g, c => LEET[c]);
  const squashed = lo.replace(/[^a-z]/g, '');
  if (STRONG.some(b => squashed.includes(b))) return null;
  const toks = lo.split(' ').map(t => t.replace(/[^a-z]/g, '')).filter(Boolean);
  if (toks.some(t => WORDS.includes(t))) return null;
  // spaced-out letters such as "a s s" are joined and checked as one word
  if (toks.length > 1 && toks.every(t => t.length === 1) && WORDS.includes(toks.join(''))) return null;
  return n;
}
const GAME = /^[\p{L}\p{N} .'\/-]{2,34}$/u, PID = /^[a-f0-9]{24,40}$/;
function cors(req, extra) {
  const o = req.headers.get('Origin'); const h = { 'content-type': 'application/json', 'cache-control': 'no-store' };
  if (o && ALLOWED.includes(o)) { h['access-control-allow-origin'] = o; h['vary'] = 'Origin'; h['access-control-allow-headers'] = 'content-type'; h['access-control-allow-methods'] = 'GET,POST,OPTIONS'; }
  return Object.assign(h, extra || {});
}
async function boardRoute(req, env, url) {
  const origin = req.headers.get('Origin');
  if (origin && !ALLOWED.includes(origin)) return new Response('forbidden', { status: 403 });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  const stub = env.BOARD.get(env.BOARD.idFromName('global'));
  const r = await stub.fetch(new Request(url.toString(), { method: req.method, body: req.method === 'POST' ? await req.text() : undefined, headers: { 'x-ip': req.headers.get('CF-Connecting-IP') || '' } }));
  return new Response(await r.text(), { status: r.status, headers: cors(req) });
}
export class Board {
  constructor(state) {
    this.sql = state.storage.sql; this.hits = new Map();
    this.sql.exec('CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, name TEXT NOT NULL, made INTEGER, last INTEGER)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS wins (pid TEXT, game TEXT, n INTEGER, PRIMARY KEY (pid, game))');
  }
  json(o, status) { return new Response(JSON.stringify(o), { status: status || 200 }); }
  async fetch(req) {
    const url = new URL(req.url), p = url.pathname, now = Date.now();
    if (req.method === 'GET' && p === '/board/me') {
      const id = url.searchParams.get('id') || ''; if (!PID.test(id)) return this.json({ name: null });
      const row = this.sql.exec('SELECT name FROM players WHERE id=?', id).toArray()[0];
      return this.json({ name: row ? row.name : null });
    }
    if (req.method === 'GET' && p === '/board/top') {
      const g = url.searchParams.get('game');
      let rows;
      if (g) { if (!GAME.test(g)) return this.json({ rows: [] }); rows = this.sql.exec('SELECT p.name AS name, w.n AS n FROM wins w JOIN players p ON p.id=w.pid WHERE w.game=? ORDER BY w.n DESC, p.made ASC LIMIT 20', g).toArray(); }
      else rows = this.sql.exec('SELECT p.name AS name, SUM(w.n) AS n FROM wins w JOIN players p ON p.id=w.pid GROUP BY w.pid ORDER BY n DESC, p.made ASC LIMIT 20').toArray();
      return this.json({ rows });
    }
    if (req.method === 'GET' && p === '/board/games') {
      return this.json({ rows: this.sql.exec('SELECT game, SUM(n) AS n FROM wins GROUP BY game ORDER BY n DESC LIMIT 200').toArray() });
    }
    if (req.method === 'POST' && p === '/board/win') {
      let b; try { b = JSON.parse(await req.text()); } catch (e) { return this.json({ err: 'bad' }, 400); }
      if (!b || !PID.test(b.id || '') || !GAME.test(b.game || '')) return this.json({ err: 'bad' }, 400);
      // rate limits: one win per 8 seconds per player, and 60 per minute per network address
      const ip = req.headers.get('x-ip') || '?', h = (this.hits.get(ip) || []).filter(t => now - t < 60000);
      if (h.length >= 60) return this.json({ err: 'slow' }, 429); h.push(now); this.hits.set(ip, h);
      if (this.hits.size > 5000) this.hits.clear();
      let row = this.sql.exec('SELECT name, last FROM players WHERE id=?', b.id).toArray()[0];
      if (!row) { // first save: the name is chosen now and then locked for good
        const nm = cleanName(b.name); if (!nm) return this.json({ err: 'name' }, 400);
        const cnt = this.sql.exec('SELECT COUNT(*) AS c FROM players').toArray()[0].c; if (cnt > 200000) return this.json({ err: 'full' }, 503);
        this.sql.exec('INSERT INTO players (id,name,made,last) VALUES (?,?,?,0)', b.id, nm, now); row = { name: nm, last: 0 };
      }
      if (now - row.last < 8000) return this.json({ err: 'slow', name: row.name }, 429);
      const known = this.sql.exec('SELECT 1 AS x FROM wins WHERE game=? LIMIT 1', b.game).toArray().length;
      if (!known && this.sql.exec('SELECT COUNT(DISTINCT game) AS c FROM wins').toArray()[0].c >= 400) return this.json({ err: 'bad' }, 400);
      this.sql.exec('INSERT INTO wins (pid,game,n) VALUES (?,?,1) ON CONFLICT(pid,game) DO UPDATE SET n=n+1', b.id, b.game);
      this.sql.exec('UPDATE players SET last=? WHERE id=?', now, b.id);
      return this.json({ ok: 1, name: row.name });
    }
    return this.json({ err: 'nope' }, 404);
  }
}
