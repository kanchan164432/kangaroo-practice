// PBKDF2-HMAC-SHA256 (32-byte output) for pages where crypto.subtle is missing.
// Browsers only provide crypto.subtle on HTTPS or localhost, so on plain HTTP login would otherwise fail.
(function () {
  const K = new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
  const IV = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const w = new Uint32Array(64);
  function compress(s, b) {                       // s: 8 words, b: 16 words; returns a new state
    for (let i = 0; i < 16; i++) w[i] = b[i];
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15], c = w[i - 2];
      w[i] = (((c >>> 17 | c << 15) ^ (c >>> 19 | c << 13) ^ (c >>> 10)) + w[i - 7] + ((a >>> 7 | a << 25) ^ (a >>> 18 | a << 14) ^ (a >>> 3)) + w[i - 16]) | 0;
    }
    let a = s[0], b1 = s[1], c = s[2], d = s[3], e = s[4], f = s[5], g = s[6], h = s[7];
    for (let i = 0; i < 64; i++) {
      const t1 = (h + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const t2 = (((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + ((a & b1) ^ (a & c) ^ (b1 & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b1; b1 = a; a = (t1 + t2) | 0;
    }
    return [(s[0] + a) | 0, (s[1] + b1) | 0, (s[2] + c) | 0, (s[3] + d) | 0, (s[4] + e) | 0, (s[5] + f) | 0, (s[6] + g) | 0, (s[7] + h) | 0];
  }
  function blockWords(bytes, o) { const b = new Array(16); for (let i = 0; i < 16; i++) b[i] = (bytes[o + 4 * i] << 24 | bytes[o + 4 * i + 1] << 16 | bytes[o + 4 * i + 2] << 8 | bytes[o + 4 * i + 3]) | 0; return b; }
  function finish(state, bytes, prefixLen) {      // hash `bytes` continuing from `state` (prefixLen bytes already hashed)
    const n = bytes.length, total = Math.ceil((n + 9) / 64) * 64, p = new Uint8Array(total);
    p.set(bytes); p[n] = 0x80; const bits = (prefixLen + n) * 8;
    p[total - 4] = bits >>> 24; p[total - 3] = bits >>> 16 & 255; p[total - 2] = bits >>> 8 & 255; p[total - 1] = bits & 255;
    for (let o = 0; o < total; o += 64) state = compress(state, blockWords(p, o));
    return state;
  }
  function pbkdf2(pw, salt, iters) {              // pw: bytes (max 64), salt: bytes; returns 32-byte hex
    const ip = new Uint8Array(64).fill(0x36), op = new Uint8Array(64).fill(0x5c);
    for (let i = 0; i < pw.length; i++) { ip[i] ^= pw[i]; op[i] ^= pw[i]; }
    const is = compress(IV, blockWords(ip, 0)), os = compress(IV, blockWords(op, 0));
    const s1 = new Uint8Array(salt.length + 4); s1.set(salt); s1[s1.length - 1] = 1;
    let u = finish(os, wordsToBytes(finish(is, s1, 64)), 64);
    const t = u.slice();
    for (let n = 1; n < iters; n++) {
      const inner = compress(is, [u[0], u[1], u[2], u[3], u[4], u[5], u[6], u[7], 0x80000000 | 0, 0, 0, 0, 0, 0, 0, 768]);
      u = compress(os, [inner[0], inner[1], inner[2], inner[3], inner[4], inner[5], inner[6], inner[7], 0x80000000 | 0, 0, 0, 0, 0, 0, 0, 768]);
      for (let i = 0; i < 8; i++) t[i] ^= u[i];
    }
    return t.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }
  function wordsToBytes(s) { const b = new Uint8Array(32); for (let i = 0; i < 8; i++) { b[4 * i] = s[i] >>> 24; b[4 * i + 1] = s[i] >>> 16 & 255; b[4 * i + 2] = s[i] >>> 8 & 255; b[4 * i + 3] = s[i] & 255; } return b; }
  // Same result as Web Crypto PBKDF2 (SHA-256, 100000 iterations, salt 'kp-code'); uses Web Crypto when it exists.
  async function pbkdf2Code(code) {
    const enc = new TextEncoder(), pw = enc.encode(code), salt = enc.encode('kp-code');
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const key = await crypto.subtle.importKey('raw', pw, 'PBKDF2', false, ['deriveBits']);
      const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 100000, salt }, key, 256);
      return [...new Uint8Array(bits)].map(x => x.toString(16).padStart(2, '0')).join('');
    }
    return pbkdf2(pw, salt, 100000);
  }
  const api = { pbkdf2, pbkdf2Code };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else window.KDF = api;
})();
