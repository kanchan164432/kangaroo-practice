// Usage: node approve.js --new "<label>"        creates a login code, prints it ONCE, stores only its hash in codes.js
//        node approve.js --list                  lists labels
//        node approve.js --remove "<label>"      revokes (label or the first characters of the hash)
// codes.js holds { hash: label } only. The code itself is never stored. Then commit and push.
const fs = require('fs'), crypto = require('crypto');
const file = 'codes.js', read = () => fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8').replace(/^window\.USERS = /, '').replace(/;\s*$/, '')) : {};
const write = u => fs.writeFileSync(file, 'window.USERS = ' + JSON.stringify(u, null, 1) + ';\n');
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => { const b = crypto.randomBytes(12); let c = ''; for (const x of b) c += ALPHA[x % 32]; return c; };   // 12 chars of a 32-letter alphabet = 60 bits
const hashCode = c => crypto.pbkdf2Sync(c, 'kp-code', 100000, 32, 'sha256').toString('hex');
const fmt = c => c.match(/.{4}/g).join('-');
if (require.main === module) {
  const [a, b] = process.argv.slice(2), users = read();
  if (a === '--new' && b) { const c = newCode(); users[hashCode(c)] = b.trim(); write(users); console.log(`Login code for "${b}": ${fmt(c)}\nShown only once. Send it to the student, then commit and push.`); }
  else if (a === '--list') { for (const [h, l] of Object.entries(users)) console.log(h.slice(0, 8), l); }
  else if (a === '--remove' && b) { const k = Object.keys(users).filter(h => users[h] === b.trim() || h.startsWith(b.trim())); k.forEach(h => delete users[h]); write(users); console.log(`Removed ${k.length}. Commit and push.`); }
  else { console.error('Usage: node approve.js --new "<label>" | --list | --remove "<label>"'); process.exit(1); }
}
module.exports = { newCode, hashCode, fmt };
