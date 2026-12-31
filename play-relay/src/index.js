// Kangaroo Corner "play with a friend" relay.
// A room is a Durable Object named by a random code. It holds at most two WebSockets and copies each
// small JSON message from one to the other. It stores nothing about the game, has no chat, and closes after 3 hours (a "friend room" made with keep=1 stays for 7 days so the same two players can come back without a new code).
const ALLOWED = ['https://kangaroo.kanchankumari.com', 'http://localhost:8123', 'http://127.0.0.1:8123'];
const CODE = /^[A-HJ-NP-Z2-9]{4,6}$/; // no 0/O/1/I
const MAX_MSG = 400, MAX_AGE_MS = 3 * 3600 * 1000, KEEP_MS = 7 * 24 * 3600 * 1000, /* friend rooms stay for a week */ GRACE_MS = 90 * 1000, HOST_GRACE_MS = 20 * 1000; // how long a room waits for a player to come back

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/board/')) return boardRoute(req, env, url);
    if (url.pathname.startsWith('/sync/')) return syncRoute(req, env, url);
    const pm = url.pathname.match(/^\/party\/([A-Za-z0-9]{4,6})$/);
    if (pm) {
      const pc = pm[1].toUpperCase();
      if (!CODE.test(pc)) return new Response('bad code', { status: 400 });
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
      const po = req.headers.get('Origin');
      if (po && !ALLOWED.includes(po)) return new Response('forbidden', { status: 403 });
      return env.PARTIES.get(env.PARTIES.idFromName(pc)).fetch(req);
    }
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
    const q = new URL(req.url).searchParams, role = q.get('role') === 'host' ? 'host' : 'join', resume = q.get('resume') === '1', keepQ = q.get('keep') === '1';
    const live = this.state.getWebSockets(), tagOf = w => (this.state.getTags(w) || [])[0];
    const hasHost = live.some(w => tagOf(w) === 'host');
    const pair = new WebSocketPair(), [client, server] = Object.values(pair);
    // Reject politely over the socket so the page can show a friendly message.
    const refuse = reason => { server.accept(); server.send(JSON.stringify({ t: 'err', reason })); server.close(1008, reason); return new Response(null, { status: 101, webSocket: client }); };
    const exp = await this.state.storage.get('exp'), ended = await this.state.storage.get('ended');
    if (resume) {
      // a player whose page was refreshed or whose connection dropped comes back to the same room, same side
      if (!exp || Date.now() >= exp || ended) return refuse('no-such-room');
      this.state.acceptWebSocket(server, [role]);
      for (const w of live) if (tagOf(w) === role) try { w.close(1000, 'replaced'); } catch (e) {} // a stale socket of the same side
      const others = this.state.getWebSockets().filter(w => tagOf(w) !== role);
      const other = role === 'host' ? 'join' : 'host';
      server.send(JSON.stringify({ t: 'hello', role, resumed: 1 }));
      if (others.length) {
        await this.state.storage.delete('gone'); await this.state.storage.setAlarm(exp);
        server.send(JSON.stringify({ t: 'peer', n: 2 })); for (const w of others) try { w.send(JSON.stringify({ t: 'back' })); } catch (e) {}
      } else { // the other player is away too: keep waiting for them, but not for ever
        const keep = await this.state.storage.get('keep');
        const g = await this.state.storage.get('gone'), at = g && g.tag === other ? g.at : Date.now();
        if (keep) { await this.state.storage.setAlarm(exp); } else { await this.state.storage.put('gone', { tag: other, at }); await this.state.storage.setAlarm(Math.min(exp, at + GRACE_MS)); }
        server.send(JSON.stringify({ t: 'away' }));
      }
      return new Response(null, { status: 101, webSocket: client });
    }
    if (role === 'host' && hasHost) return refuse('code-in-use');
    if (role === 'join' && !hasHost) return refuse('no-such-room');
    if (live.length >= 2) return refuse('room-full');
    if (role === 'host' && exp && Date.now() < exp && !ended) return refuse('code-in-use'); // room still held for a returning host
    if (role === 'host') { const life = keepQ ? KEEP_MS : MAX_AGE_MS; await this.state.storage.deleteAll(); await this.state.storage.put('exp', Date.now() + life); if (keepQ) await this.state.storage.put('keep', 1); await this.state.storage.setAlarm(Date.now() + life); }
    this.state.acceptWebSocket(server, [role]);
    server.send(JSON.stringify({ t: 'hello', role }));
    if (role === 'join') for (const w of this.state.getWebSockets()) try { w.send(JSON.stringify({ t: 'peer', n: 2 })); } catch (e) {}
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > MAX_MSG) return;
    let o; try { o = JSON.parse(msg); } catch (e) { return; }
    if (!o || typeof o !== 'object') return;
    if (o.t === 'bye') { this.#left(ws, true); try { ws.close(1000, 'bye'); } catch (e) {} return; }
    if (o.t !== 'm') return;
    const out = JSON.stringify({ t: 'm', d: o.d });
    if (out.length > MAX_MSG + 20) return;
    for (const w of this.state.getWebSockets()) if (w !== ws) try { w.send(out); } catch (e) {}
  }
  webSocketClose(ws) { return this.#left(ws, false); }
  webSocketError(ws) { return this.#left(ws, false); }
  async #left(ws, explicit) {
    const tag = (this.state.getTags(ws) || [])[0], live = this.state.getWebSockets();
    if (!explicit && live.some(w => w !== ws && (this.state.getTags(w) || [])[0] === tag)) return; // this side already came back
    const others = live.filter(w => w !== ws);
    if (explicit) { // "Leave game": the room is over at once
      await this.state.storage.put('ended', 1);
      for (const w of others) try { w.send(JSON.stringify({ t: 'left' })); w.close(1000, 'peer left'); } catch (e) {}
      return;
    }
    if (await this.state.storage.get('ended')) return;
    // not explicit (page refreshed, phone slept, signal dropped): keep the room for a short while so they can come back
    const at = Date.now(), keep = await this.state.storage.get('keep');
    for (const w of others) try { w.send(JSON.stringify({ t: 'away' })); } catch (e) {}
    const exp = (await this.state.storage.get('exp')) || at + GRACE_MS;
    if (keep) { await this.state.storage.setAlarm(exp); return; } // a friend room waits for its week
    await this.state.storage.put('gone', { tag, at });
    await this.state.storage.setAlarm(Math.min(exp, at + GRACE_MS));
  }
  async alarm() {
    const now = Date.now(), exp = await this.state.storage.get('exp'), gone = await this.state.storage.get('gone');
    const over = (exp && now >= exp) || (gone && now >= gone.at + GRACE_MS);
    if (over) {
      await this.state.storage.put('ended', 1);
      for (const w of this.state.getWebSockets()) try { if (gone && now < exp) w.send(JSON.stringify({ t: 'left' })); w.close(1000, 'expired'); } catch (e) {}
      return;
    }
    if (exp) await this.state.storage.setAlarm(gone ? Math.min(exp, gone.at + GRACE_MS) : exp);
  }
}

// A "party" room holds 2 to 4 players (seat 0 is the host; a room made with mig=1, once locked, hands the host job to the lowest seat still here when the host leaves). Every message from a seat is copied to the others, tagged with the sender's
// seat (or only to one seat when "to" is given). It stores nothing about the game, has no chat, and closes after 3 hours.
export class Party {
  constructor(state) { this.state = state; }
  #seat(w) { const t = (this.state.getTags(w) || [])[0]; return t ? +t.slice(1) : -1; }
  async #up(x) { const n = (await this.state.storage.get('n')) || 2, live = this.state.getWebSockets().filter(w => w !== x), up = []; for (let i = 0; i < n; i++) up.push(live.some(w => this.#seat(w) === i) ? 1 : 0); return up; }
  async #hs() { return (await this.state.storage.get('hs')) || 0; }
  // the host left or dropped: the lowest seat still connected becomes the host (only rooms made with mig=1 and already started/locked)
  async #promote(x) {
    const st = this.state.storage; if (!(await st.get('mig')) || !(await st.get('locked'))) return false;
    const old = await this.#hs(), seats = this.state.getWebSockets().filter(w => w !== x).map(w => this.#seat(w)).filter(s => s >= 0 && s !== old).sort((a, b) => a - b);
    if (!seats.length) return false;
    await st.put('hs', seats[0]); const m = JSON.stringify({ t: 'host', seat: seats[0], old });
    for (const w of this.state.getWebSockets()) if (w !== x) try { w.send(m); } catch (e) {}
    return true;
  }
  async #tell(x) { const up = await this.#up(x), m = JSON.stringify({ t: 'up', up }); for (const w of this.state.getWebSockets()) if (w !== x) try { w.send(m); } catch (e) {} }
  async fetch(req) {
    const q = new URL(req.url).searchParams, host = q.get('role') === 'host', resume = q.get('resume') === '1';
    const pair = new WebSocketPair(), [client, server] = Object.values(pair);
    const refuse = reason => { server.accept(); server.send(JSON.stringify({ t: 'err', reason })); server.close(1008, reason); return new Response(null, { status: 101, webSocket: client }); };
    const live = this.state.getWebSockets(), exp = await this.state.storage.get('exp'), ended = await this.state.storage.get('ended');
    const alive = exp && Date.now() < exp && !ended;
    let seat;
    if (resume) {
      if (!alive) return refuse('no-such-room');
      const n = (await this.state.storage.get('n')) || 2; seat = +q.get('seat');
      if (!Number.isInteger(seat) || seat < 0 || seat >= n) return refuse('no-such-room');
      if (seat === 0 && (await this.#hs()) !== 0) return refuse('host-moved'); // seat 0 was handed over: the computer plays it now
      for (const w of live) if (this.#seat(w) === seat) try { w.close(1000, 'replaced'); } catch (e) {}
    } else if (host) {
      if (alive) return refuse('code-in-use');
      const n = Math.max(2, Math.min(4, +q.get('n') || 2));
      await this.state.storage.deleteAll();
      if (q.get('mig') === '1') await this.state.storage.put('mig', 1);
      await this.state.storage.put('exp', Date.now() + MAX_AGE_MS); await this.state.storage.put('n', n); await this.state.storage.setAlarm(Date.now() + MAX_AGE_MS);
      seat = 0;
    } else {
      if (!alive) return refuse('no-such-room');
      if (await this.state.storage.get('locked')) return refuse('room-full');
      const n = (await this.state.storage.get('n')) || 2;
      for (let i = 1; i < n; i++) if (!live.some(w => this.#seat(w) === i)) { seat = i; break; }
      if (seat === undefined) return refuse('room-full');
    }
    this.state.acceptWebSocket(server, ['s' + seat]);
    server.send(JSON.stringify({ t: 'hello', seat, n: (await this.state.storage.get('n')) || 2, up: await this.#up() }));
    if (seat === (await this.#hs())) await this.state.storage.setAlarm((await this.state.storage.get('exp')) || Date.now() + MAX_AGE_MS);
    await this.#tell();
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > MAX_MSG) return;
    let o; try { o = JSON.parse(msg); } catch (e) { return; }
    if (!o || typeof o !== 'object') return;
    const me = this.#seat(ws);
    const hs = await this.#hs();
    if (o.t === 'bye') { try { ws.close(1000, 'bye'); } catch (e) {} if (me === hs) { if (await this.#promote(ws)) { await this.#tell(ws); const exp = await this.state.storage.get('exp'); if (exp) await this.state.storage.setAlarm(exp); } else await this.#end(true); } else await this.#tell(ws); return; }
    if (o.t === 'lock') { if (me === hs) await this.state.storage.put('locked', 1); return; }
    if (o.t !== 'm') return;
    const out = JSON.stringify({ t: 'm', f: me, d: o.d });
    if (out.length > MAX_MSG + 30) return;
    // a message for seat 0 goes to whoever hosts now
    for (const w of this.state.getWebSockets()) { if (w === ws) continue; if (Number.isInteger(o.to) && this.#seat(w) !== (o.to === 0 ? hs : o.to)) continue; try { w.send(out); } catch (e) {} }
  }
  async webSocketClose(ws) { return this.#gone(ws); }
  async webSocketError(ws) { return this.#gone(ws); }
  async #gone(ws) {
    if (await this.state.storage.get('ended')) return;
    const me = this.#seat(ws), live = this.state.getWebSockets().filter(w => w !== ws);
    if (live.some(w => this.#seat(w) === me)) return; // this seat already came back
    await this.#tell(ws);
    if (me === (await this.#hs())) { const exp = (await this.state.storage.get('exp')) || Date.now(), mig = (await this.state.storage.get('mig')) && (await this.state.storage.get('locked')) && live.length > 0; await this.state.storage.setAlarm(Math.min(exp, Date.now() + (mig ? HOST_GRACE_MS : GRACE_MS))); }
  }
  async #end(explicit) {
    await this.state.storage.put('ended', 1);
    for (const w of this.state.getWebSockets()) try { if (explicit) w.send(JSON.stringify({ t: 'left' })); w.close(1000, 'over'); } catch (e) {}
  }
  async alarm() {
    const now = Date.now(), exp = await this.state.storage.get('exp');
    if (await this.state.storage.get('ended')) return;
    if (exp && now >= exp) return this.#end(false);
    const hs = await this.#hs();
    if (!this.state.getWebSockets().some(w => this.#seat(w) === hs)) { // the host did not come back
      if (await this.#promote(null)) { await this.#tell(null); if (exp) await this.state.storage.setAlarm(exp); return; }
      return this.#end(true);
    }
    if (exp) await this.state.storage.setAlarm(exp);
  }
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
  if (o && ALLOWED.includes(o)) { h['access-control-allow-origin'] = o; h['vary'] = 'Origin'; h['access-control-allow-headers'] = 'content-type,authorization'; h['access-control-allow-methods'] = 'GET,POST,OPTIONS'; }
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
    this.sql = state.storage.sql; this.hits = new Map(); this.phits = new Map(); this.shits = new Map();
    this.sql.exec('CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, name TEXT NOT NULL, made INTEGER, last INTEGER)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS wins (pid TEXT, game TEXT, n INTEGER, PRIMARY KEY (pid, game))');
    this.sql.exec('CREATE TABLE IF NOT EXISTS plays (game TEXT, day INTEGER, n INTEGER, PRIMARY KEY (game, day))'); // how many times each game was opened per UTC day; no player information
    this.sql.exec('CREATE TABLE IF NOT EXISTS spent (game TEXT, day INTEGER, secs INTEGER, PRIMARY KEY (game, day))'); // seconds spent per game or page per UTC day; no player information
    this.sql.exec('CREATE TABLE IF NOT EXISTS times (pid TEXT, game TEXT, ms INTEGER, PRIMARY KEY (pid, game))'); // best (fastest) time per player per game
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
    if (req.method === 'GET' && p === '/board/times') {
      const g = url.searchParams.get('game') || ''; if (!GAME.test(g)) return this.json({ rows: [] });
      return this.json({ rows: this.sql.exec('SELECT p.name AS name, t.ms AS ms FROM times t JOIN players p ON p.id=t.pid WHERE t.game=? ORDER BY t.ms ASC, p.made ASC LIMIT 20', g).toArray() });
    }
    if (req.method === 'POST' && p === '/board/time') {
      let b; try { b = JSON.parse(await req.text()); } catch (e) { return this.json({ err: 'bad' }, 400); }
      if (!b || !PID.test(b.id || '') || !GAME.test(b.game || '') || !Number.isInteger(b.ms) || b.ms < 1500 || b.ms > 86400000) return this.json({ err: 'bad' }, 400);
      const ip = req.headers.get('x-ip') || '?', h = (this.hits.get(ip) || []).filter(t => now - t < 60000);
      if (h.length >= 60) return this.json({ err: 'slow' }, 429); h.push(now); this.hits.set(ip, h);
      const row = this.sql.exec('SELECT name FROM players WHERE id=?', b.id).toArray()[0]; if (!row) return this.json({ err: 'name' }, 400);
      const known = this.sql.exec('SELECT 1 AS x FROM times WHERE game=? LIMIT 1', b.game).toArray().length;
      if (!known && this.sql.exec('SELECT COUNT(DISTINCT game) AS c FROM times').toArray()[0].c >= 50) return this.json({ err: 'bad' }, 400);
      const old = this.sql.exec('SELECT ms FROM times WHERE pid=? AND game=?', b.id, b.game).toArray()[0];
      const best = !old || b.ms < old.ms; if (best) this.sql.exec('INSERT INTO times (pid,game,ms) VALUES (?,?,?) ON CONFLICT(pid,game) DO UPDATE SET ms=excluded.ms', b.id, b.game, b.ms);
      return this.json({ ok: 1, best, name: row.name });
    }
    if (req.method === 'POST' && p === '/board/play') {
      let b; try { b = JSON.parse(await req.text()); } catch (e) { return this.json({ err: 'bad' }, 400); }
      if (!b || !GAME.test(b.game || '')) return this.json({ err: 'bad' }, 400);
      const ip = req.headers.get('x-ip') || '?', h = (this.phits.get(ip) || []).filter(t => now - t < 60000);
      if (h.length >= 40) return this.json({ err: 'slow' }, 429); h.push(now); this.phits.set(ip, h); if (this.phits.size > 5000) this.phits.clear();
      const known = this.sql.exec('SELECT 1 AS x FROM plays WHERE game=? LIMIT 1', b.game).toArray().length;
      if (!known && this.sql.exec('SELECT COUNT(DISTINCT game) AS c FROM plays').toArray()[0].c >= 600) return this.json({ err: 'bad' }, 400);
      this.sql.exec('INSERT INTO plays (game,day,n) VALUES (?,?,1) ON CONFLICT(game,day) DO UPDATE SET n=n+1', b.game, Math.floor(now / 86400000));
      return this.json({ ok: 1 });
    }
    if (req.method === 'POST' && p === '/board/spend') {
      let b; try { b = JSON.parse(await req.text()); } catch (e) { return this.json({ err: 'bad' }, 400); }
      if (!b || !GAME.test(b.game || '') || !Number.isInteger(b.secs) || b.secs < 1 || b.secs > 120) return this.json({ err: 'bad' }, 400);
      const ip = req.headers.get('x-ip') || '?', h = (this.shits.get(ip) || []).filter(t => now - t < 60000);
      if (h.length >= 30) return this.json({ err: 'slow' }, 429); h.push(now); this.shits.set(ip, h); if (this.shits.size > 5000) this.shits.clear();
      const known = this.sql.exec('SELECT 1 AS x FROM spent WHERE game=? LIMIT 1', b.game).toArray().length;
      if (!known && this.sql.exec('SELECT COUNT(DISTINCT game) AS c FROM spent').toArray()[0].c >= 900) return this.json({ err: 'bad' }, 400);
      this.sql.exec('INSERT INTO spent (game,day,secs) VALUES (?,?,?) ON CONFLICT(game,day) DO UPDATE SET secs=secs+excluded.secs', b.game, Math.floor(now / 86400000), b.secs);
      return this.json({ ok: 1 });
    }
    if (req.method === 'GET' && p === '/board/spent') {
      const d = Math.floor(now / 86400000);
      const rows = this.sql.exec('SELECT game, SUM(CASE WHEN day>=? THEN secs ELSE 0 END) AS d, SUM(CASE WHEN day>=? THEN secs ELSE 0 END) AS w, SUM(CASE WHEN day>=? THEN secs ELSE 0 END) AS m, SUM(CASE WHEN day>=? THEN secs ELSE 0 END) AS y, SUM(secs) AS a, MIN(day) AS since FROM spent GROUP BY game ORDER BY a DESC LIMIT 1000', d, d - 6, d - 29, d - 364).toArray();
      return this.json({ rows, now });
    }
    if (req.method === 'GET' && p === '/board/plays') { // per game: opened today, in the last 7 / 30 / 365 days, and all time (days are UTC)
      const d = Math.floor(now / 86400000);
      const rows = this.sql.exec('SELECT game, SUM(CASE WHEN day>=? THEN n ELSE 0 END) AS d, SUM(CASE WHEN day>=? THEN n ELSE 0 END) AS w, SUM(CASE WHEN day>=? THEN n ELSE 0 END) AS m, SUM(CASE WHEN day>=? THEN n ELSE 0 END) AS y, SUM(n) AS a, MIN(day) AS since FROM plays GROUP BY game ORDER BY a DESC LIMIT 700', d, d - 6, d - 29, d - 364).toArray();
      return this.json({ rows, now });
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

// ---------------- Maths Club progress sync ----------------
// A member proves they hold a valid login code (checked against the public hashes in codes.js, so this server never stores a code),
// and gets a signed 30-day token. Answers are then stored per login. Only the Owner login can read every login's progress.
const SITE_CODES = 'https://kangaroo.kanchankumari.com/codes.js', QID = /^[A-Za-z0-9-]{3,24}$/, MAX_PUSH = 600, MAX_KEYS = 8000, MAX_LOG = 4000, TOKEN_MS = 30 * 86400000;
async function syncRoute(req, env, url) {
  const origin = req.headers.get('Origin');
  if (origin && !ALLOWED.includes(origin)) return new Response('forbidden', { status: 403 });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  const body = req.method === 'POST' ? await req.text() : undefined;
  if (body && body.length > 700000) return new Response('{"err":"big"}', { status: 413, headers: cors(req) });
  const stub = env.SYNC.get(env.SYNC.idFromName('global'));
  const r = await stub.fetch(new Request(url.toString(), { method: req.method, body, headers: { 'x-ip': req.headers.get('CF-Connecting-IP') || '', authorization: req.headers.get('Authorization') || '' } }));
  return new Response(await r.text(), { status: r.status, headers: cors(req) });
}
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export class Sync {
  constructor(state, env) {
    this.codesUrl = (env && env.CODES_URL) || SITE_CODES; // CODES_URL is only set for local tests
    this.sql = state.storage.sql; this.hits = new Map(); this.phits = new Map(); this.codes = null; this.codesAt = 0; this.key = null;
    this.sql.exec('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS prog (id TEXT PRIMARY KEY, p TEXT, log TEXT, upd INTEGER)');
  }
  json(o, status) { return new Response(JSON.stringify(o), { status: status || 200 }); }
  async hmacKey() {
    if (this.key) return this.key;
    let row = this.sql.exec("SELECT v FROM kv WHERE k='sign'").toArray()[0];
    if (!row) { const raw = crypto.getRandomValues(new Uint8Array(32)); row = { v: b64u(raw) }; this.sql.exec("INSERT INTO kv (k,v) VALUES ('sign',?)", row.v); }
    this.key = await crypto.subtle.importKey('raw', unb64u(row.v), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']); return this.key;
  }
  async users() { // public map of code hashes to names, refreshed every minute so removed logins stop working quickly
    if (this.codes && Date.now() - this.codesAt < 60000) return this.codes;
    const r = await fetch(this.codesUrl, { cf: { cacheTtl: 30 } }); if (!r.ok) throw new Error('codes');
    const t = await r.text(); this.codes = JSON.parse(t.replace(/^window\.USERS = /, '').replace(/;\s*$/, '')); this.codesAt = Date.now(); return this.codes;
  }
  async who(req) { // verifies the bearer token and returns { id, owner } or null
    const m = /^Bearer ([\w-]+)\.([\w-]+)$/.exec(req.headers.get('authorization') || ''); if (!m) return null;
    let ok = false; try { ok = await crypto.subtle.verify('HMAC', await this.hmacKey(), unb64u(m[2]), new TextEncoder().encode(m[1])); } catch (e) { return null; }
    if (!ok) return null;
    let pl; try { pl = JSON.parse(new TextDecoder().decode(unb64u(m[1]))); } catch (e) { return null; }
    if (!pl || pl.e < Date.now() || !/^[a-f0-9]{16}$/.test(pl.h || '')) return null;
    const u = await this.users(), full = Object.keys(u).find(x => x.startsWith(pl.h)); if (!full) return null; // login removed
    return { id: pl.h, owner: u[full] === 'Owner demo' };
  }
  load(id) { const r = this.sql.exec('SELECT p, log, upd FROM prog WHERE id=?', id).toArray()[0]; return r ? { p: JSON.parse(r.p), log: JSON.parse(r.log), upd: r.upd } : { p: {}, log: [], upd: 0 }; }
  save(id, d) { this.sql.exec('INSERT INTO prog (id,p,log,upd) VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET p=excluded.p, log=excluded.log, upd=excluded.upd', id, JSON.stringify(d.p), JSON.stringify(d.log.slice(-MAX_LOG)), Date.now()); }
  async fetch(req) {
    const url = new URL(req.url), p = url.pathname, now = Date.now(), ip = req.headers.get('x-ip') || '?';
    if (req.method === 'POST' && p === '/sync/auth') {
      const h = (this.hits.get(ip) || []).filter(t => now - t < 60000); if (h.length >= 10) return this.json({ err: 'slow' }, 429); h.push(now); this.hits.set(ip, h); if (this.hits.size > 3000) this.hits.clear();
      let b; try { b = JSON.parse(await req.text()); } catch (e) { return this.json({ err: 'bad' }, 400); }
      const code = String((b && b.code) || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!/^[A-Z2-9]{12}$/.test(code)) return this.json({ err: 'code' }, 401);
      const enc = new TextEncoder(), km = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
      const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 100000, salt: enc.encode('kp-code') }, km, 256);
      const hash = [...new Uint8Array(bits)].map(x => x.toString(16).padStart(2, '0')).join(''), u = await this.users();
      if (!(hash in u)) return this.json({ err: 'code' }, 401);
      const pl = b64u(enc.encode(JSON.stringify({ h: hash.slice(0, 16), e: now + TOKEN_MS }))), sig = b64u(await crypto.subtle.sign('HMAC', await this.hmacKey(), enc.encode(pl)));
      return this.json({ token: pl + '.' + sig, id: hash.slice(0, 16), owner: u[hash] === 'Owner demo' });
    }
    let me; try { me = await this.who(req); } catch (e) { return this.json({ err: 'down' }, 503); }
    if (!me) return this.json({ err: 'auth' }, 401);
    if (req.method === 'GET' && p === '/sync/me') return this.json(this.load(me.id));
    if (req.method === 'GET' && p === '/sync/all') {
      if (!me.owner) return this.json({ err: 'owner' }, 403);
      const u = await this.users(), out = {}; for (const full of Object.keys(u)) { const id = full.slice(0, 16); out[id] = this.load(id); } return this.json({ users: out });
    }
    if (req.method === 'POST' && p === '/sync/push') {
      let b; try { b = JSON.parse(await req.text()); } catch (e) { return this.json({ err: 'bad' }, 400); }
      const d = this.load(me.id), seen = new Set(d.log.map(x => x[0] + '|' + x[1]));
      const addLog = (ts, q, k, sec) => { if (!Number.isFinite(ts) || ts > now + 3600000 || ts < 1.6e12 || seen.has(ts + '|' + q)) return; seen.add(ts + '|' + q); d.log.push([ts, q, k, Math.max(0, Math.min(600, sec | 0))]); };
      const okPick = k => Number.isInteger(k) && k >= 0 && k <= 4;
      if (b && b.snap && typeof b.snap.p === 'object' && b.snap.p) { // first upload from a device: add what the server does not have
        for (const [q, k] of Object.entries(b.snap.p)) if (QID.test(q) && okPick(k) && !(q in d.p) && Object.keys(d.p).length < MAX_KEYS) d.p[q] = k;
        for (const x of Array.isArray(b.snap.log) ? b.snap.log.slice(-MAX_LOG) : []) if (Array.isArray(x) && QID.test(String(x[1])) && okPick(x[2])) addLog(x[0], x[1], x[2], x[3]);
      }
      const ops = Array.isArray(b && b.ops) ? b.ops.slice(0, MAX_PUSH) : [];
      for (const o of ops) {
        if (!Array.isArray(o) || !QID.test(String(o[1]))) continue;
        if (o[0] === 'a' && okPick(o[2])) { if (o[1] in d.p || Object.keys(d.p).length < MAX_KEYS) d.p[o[1]] = o[2]; addLog(o[3], o[1], o[2], o[4]); }
        else if (o[0] === 'd') delete d.p[o[1]];
      }
      d.log.sort((a, c) => a[0] - c[0]); this.save(me.id, d); return this.json({ ok: 1, n: Object.keys(d.p).length });
    }
    return this.json({ err: 'nope' }, 404);
  }
}
