// Deploys the TRANSITION rules with a hard expiry.  Usage:  node deploy-transition.js [hours]   (default 48)
// Add  --dry  to only stamp the file without deploying.
const fs = require('fs'), cp = require('child_process');
const hours = +process.argv.find(a => /^\d+$/.test(a)) || 48;
const dry = process.argv.includes('--dry');
const t = new Date(Date.now() + hours * 3600 * 1000);
// Rules can only compare with a calendar date (00:00 UTC), so the window is rounded DOWN: it never lasts longer than `hours`.
const y = t.getUTCFullYear(), m = t.getUTCMonth() + 1, d = t.getUTCDate();
const end = new Date(Date.UTC(y, m - 1, d));
if (end - Date.now() < 6 * 3600 * 1000) { console.error('Window would be shorter than 6 hours — run again with a larger number of hours.'); process.exit(1); }
const file = 'firestore.transition.rules';
const src = fs.readFileSync(file, 'utf8');
const out = src.replace(/timestamp\.date\(\d+, \d+, \d+\); \/\/ TRANSITION_UNTIL/, `timestamp.date(${y}, ${m}, ${d}); // TRANSITION_UNTIL`);
if (out === src && !src.includes(`timestamp.date(${y}, ${m}, ${d})`)) { console.error('TRANSITION_UNTIL marker not found'); process.exit(1); }
fs.writeFileSync(file, out);
const hrs = Math.round((end - Date.now()) / 3600000);
console.log(`Transition rules expire at ${end.toISOString()} (in about ${hrs} hours).`);
console.log('After that moment they behave exactly like the strict rules, by themselves.');
if (dry) process.exit(0);
cp.execSync('firebase deploy --config firebase.transition.json --only firestore:rules', { stdio: 'inherit', shell: true });
