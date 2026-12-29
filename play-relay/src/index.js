// Kangaroo Corner "play with a friend" relay.
// A room is a Durable Object named by a random code. It holds at most two WebSockets and copies each
// small JSON message from one to the other. It stores nothing, has no chat, and closes after 3 hours.
const ALLOWED = ['https://kangaroo.kanchankumari.com', 'http://localhost:8123', 'http://127.0.0.1:8123'];
const CODE = /^[A-HJ-NP-Z2-9]{4,6}$/; // no 0/O/1/I
const MAX_MSG = 400, MAX_AGE_MS = 3 * 3600 * 1000;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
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
