// Checks that every published IAP 2015 table value maps back to its own centile.
const I = require(__dirname + '/../web/iap2015.json'), A = require(__dirname + '/../web/iap.js');
let n = 0, worst = 0;
for (const [key, T] of Object.entries(I)) {
  T.ages.forEach((age, i) => T.table[i].forEach((v, k) => {
    const r = A.zOf(T, age, v), p = 100 * A.pnorm(r.z), d = Math.abs(p - T.centiles[k]);
    n++; worst = Math.max(worst, d);
  }));
}
console.log(`IAP 2015 check: ${n} published centile values, worst percentile error ${worst.toFixed(4)}`);
// continuity just outside the published range
const T = I.height_boys; const lo = T.table[10][0], hi = T.table[10][6];
console.log('just below P3', (100 * A.pnorm(A.zOf(T, 10, lo - 0.01).z)).toFixed(3), 'just above P97', (100 * A.pnorm(A.zOf(T, 10, hi + 0.01).z)).toFixed(3));
console.log('example: boy 10 y, 137.2 cm ->', JSON.stringify(A.assess(I, { sex: 1, ageDays: 10 * 365.25, lenhei: 137.2, weight: 31.1 }).results.lhfa.pct.toFixed(1)), 'th percentile (published median)');
