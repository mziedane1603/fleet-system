// Runs automatically before every `firebase deploy` (hosting.predeploy).
// Puts a fingerprint of index.html into sw.js so devices always notice a new version.
const fs = require('fs'), crypto = require('crypto');
const html = fs.readFileSync('public/index.html');
const v = crypto.createHash('sha1').update(html).digest('hex').slice(0, 8);
const sw = fs.readFileSync('public/sw.js', 'utf8').replace(/const VERSION = '[^']*';/, `const VERSION = '${v}';`);
fs.writeFileSync('public/sw.js', sw);
console.log('Service worker version stamped:', v);
