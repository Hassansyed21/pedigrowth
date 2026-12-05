// IAP 2015 growth references for Indian children aged 5 to 18 years
// (Khadilkar V et al., Indian Pediatrics 2015;52:47-55, Tables II to VII).
//
// The paper publishes centile values, not LMS parameters. Percentiles are therefore read
// directly from the published centiles: linear interpolation between half-year ages, then
// interpolation in z-score space between neighbouring centiles. This reproduces every published
// table value exactly. Outside the published centile range, a per-age LMS curve fitted to the
// table (iap2015.json "lms") extends the scale.
(function (root) {
  const NAMES = { lhfa: 'height', wfa: 'weight', bfa: 'bmi' };

  // inverse normal CDF (Acklam) and normal CDF
  function qnorm(p) {
    const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924];
    const b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857];
    const c = [-0.00778489400243029, -0.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878];
    const d = [0.00778469570904146, 0.32246712907004, 2.445134137143, 3.75440866190742];
    const pl = 0.02425;
    if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - pl) { const q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    const q = p - 0.5, r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  function pnorm(z) {
    const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
    const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2);
    return 0.5 * (1 + Math.sign(z) * erf);
  }

  // Table row (centile values and LMS) at an exact age in years, interpolated between half-years
  function rowAt(T, ageY) {
    if (ageY < 5 || ageY > 18) return null;
    const i = Math.min(Math.floor((ageY - 5) / 0.5), T.ages.length - 2), f = (ageY - T.ages[i]) / 0.5;
    const mix = (a, b) => a.map((v, k) => v + f * (b[k] - v));
    return { c: mix(T.table[i], T.table[i + 1]), lms: mix(T.lms[i], T.lms[i + 1]) };
  }

  function zOf(T, ageY, y) {
    const r = rowAt(T, ageY); if (!r) return null;
    const zc = T.centiles.map((p) => qnorm(p / 100)), c = r.c;
    if (y >= c[0] && y <= c[c.length - 1]) {
      for (let k = 0; k < c.length - 1; k++) {
        if (y <= c[k + 1]) return { z: zc[k] + (y - c[k]) / (c[k + 1] - c[k]) * (zc[k + 1] - zc[k]), row: r };
      }
    }
    // beyond the published centiles: fitted LMS, anchored to stay continuous with the table
    const [L, M, S] = r.lms;
    const lmsZ = (v) => (Math.abs(L) < 1e-6 ? Math.log(v / M) / S : (Math.pow(v / M, L) - 1) / (L * S));
    const edge = y < c[0] ? 0 : c.length - 1;
    return { z: zc[edge] + (lmsZ(y) - lmsZ(c[edge])), row: r };
  }

  function assess(I, p) {
    const ageY = p.ageDays / 30.4375 / 12;
    if (ageY < 5 || ageY > 18) return null;
    const sx = p.sex === 1 ? 'boys' : 'girls', out = { band: 'iap', results: {}, lenheiStd: p.lenhei > 0 ? p.lenhei : null };
    const put = (key, y) => {
      if (!(y > 0)) return;
      const T = I[`${NAMES[key]}_${sx}`], r = zOf(T, ageY, y); if (!r) return;
      out.results[key] = { z: Math.round(r.z * 100) / 100, pct: 100 * pnorm(r.z), value: y, row: r.row.c, centiles: T.centiles };
    };
    const wOk = p.weight > 0 && !p.oedema;
    if (wOk) put('wfa', p.weight);
    if (p.lenhei > 0) put('lhfa', p.lenhei);
    if (wOk && p.lenhei > 0) { out.bmi = p.weight / Math.pow(p.lenhei / 100, 2); put('bfa', out.bmi); }
    return out;
  }

  // IAP interpretation: 3rd centile for thinness and short stature; adult-equivalent 23 and 27 lines for BMI.
  function interpret(key, r) {
    const c = r.row, v = r.value, lvl = (text, tone) => ({ text, tone });
    if (key === 'bfa') return v >= c[6] ? lvl('Obese: above the adult-equivalent 27 line', 'alert') : v >= c[5] ? lvl('Overweight: above the adult-equivalent 23 line', 'warn') : v < c[0] ? lvl('Thinness: below the 3rd centile', 'warn') : lvl('Normal range', 'ok');
    if (key === 'lhfa') return v < c[0] ? lvl('Below 3rd centile: short stature, evaluate', 'warn') : v > c[6] ? lvl('Above 97th centile', 'note') : lvl('Normal range', 'ok');
    if (key === 'wfa') return v < c[0] ? lvl('Below 3rd centile', 'warn') : v > c[6] ? lvl('Above 97th centile: check BMI', 'note') : lvl('Normal range', 'ok');
    return null;
  }

  // Chart lines straight from the published tables (x in months)
  function curve(I, key, sex) {
    const T = I[`${NAMES[key]}_${sex === 1 ? 'boys' : 'girls'}`];
    const pts = T.ages.map((a, i) => ({ x: a * 12, v: T.table[i] }));
    const labels = key === 'bfa' ? ['P3', 'P5', 'P10', 'P25', 'P50', 'Adult-eq 23', 'Adult-eq 27'] : T.centiles.map((c) => 'P' + c);
    const show = key === 'bfa' ? [0, 4, 5, 6] : [0, 1, 2, 3, 4, 5, 6];
    return { pts, labels, show, mid: key === 'bfa' ? 4 : 3, band: key === 'bfa' ? [0, 5] : [0, 6] };
  }

  const api = { assess, interpret, curve, zOf, qnorm, pnorm };
  if (typeof module !== 'undefined') module.exports = api; else root.IAP = api;
})(this);
