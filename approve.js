// Usage: node approve.js "<request string from the student>"   (approve)
//        node approve.js --remove <loginId>                    (revoke)
// Stores only the login ID and a slow hash of the password in codes.js. Then commit and push.
const fs = require('fs');
const file = 'codes.js', read = () => fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8').replace(/^window\.USERS = /, '').replace(/;\s*$/, '')) : {};
const write = u => fs.writeFileSync(file, 'window.USERS = ' + JSON.stringify(u, null, 1) + ';\n');
const [a, b] = process.argv.slice(2), users = read();
if (a === '--remove' && b) { delete users[b.trim().toLowerCase()]; write(users); console.log(`Removed ${b}. Commit and push.`); }
else {
  const m = /^([a-z0-9._-]{3,30}):([0-9a-f]{64})$/.exec((a || '').trim());
  if (!m) { console.error('Usage: node approve.js "<loginId>:<64-char request>"  |  node approve.js --remove <loginId>'); process.exit(1); }
  users[m[1]] = m[2]; write(users); console.log(`Approved ${m[1]}. Commit and push so the site accepts it.`);
}
