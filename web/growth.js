// PediGrowth engine: WHO Child Growth Standards (0-5 y) and WHO Growth Reference 2007 (5-19 y).
// Follows the calculation rules of WHO's own R packages `anthro` and `anthroplus`
// (github.com/WorldHealthOrganization/anthro, .../anthroplus), including the restricted
// z-score for weight-based indicators beyond +/-3 SD, length/height standardisation
// (+/-0.7 cm) and interpolation of the LMS parameters.
(function (root) {
  const DAYS_PER_MONTH = 30.4375;

  const roundUp = (x) => Math.sign(x) * Math.floor(Math.abs(x) + 0.5); // R's round_up for x >= 0
  const round2 = (z) => (z === null ? null : Math.round(z * 100) / 100);

  function zPlain(y, l, m, s) {
    return (Math.pow(y / m, l) - 1) / (s * l);
  }
  function valueAt(z, l, m, s) {
    return m * Math.pow(1 + l * s * z, 1 / l);
  }
  // WHO restricted z-score: beyond +/-3 SD the distance is measured in units of the 2-to-3 SD gap.
  function zAdjusted(y, l, m, s) {
    let z = zPlain(y, l, m, s);
    if (z > 3) {
      const sd3 = valueAt(3, l, m, s), sd23 = sd3 - valueAt(2, l, m, s);
      z = 3 + (y - sd3) / sd23;
    } else if (z < -3) {
      const sd3 = valueAt(-3, l, m, s), sd23 = valueAt(-2, l, m, s) - sd3;
      z = -3 + (y - sd3) / sd23;
    }
    return z;
  }

  // Row lookup by integer key (days or months)
  function rowAt(table, sex, key) {
    const i = Math.round(key - table.start);
    const rows = table.rows[sex];
    return i >= 0 && i < rows.length ? rows[i] : null;
  }
  // Linear interpolation of L, M and S between two rows (anthroplus by month, weight-for-length by 0.1 cm)
  function rowInterp(table, sex, x, step) {
    const lo = Math.floor((x - table.start) / step + 1e-9);
    const rows = table.rows[sex];
    if (lo < 0 || lo >= rows.length) return null;
    const frac = (x - table.start) / step - lo;
    if (frac <= 1e-9) return rows[lo];
    if (lo + 1 >= rows.length) return null;
    const a = rows[lo], b = rows[lo + 1];
    return [a[0] + frac * (b[0] - a[0]), a[1] + frac * (b[1] - a[1]), a[2] + frac * (b[2] - a[2])];
  }

  /**
   * p = { sex: 1|2, ageDays, weight (kg), lenhei (cm), measured: 'l'|'h', headc (cm), oedema: bool }
   * Returns { band, ageMonths, ageDays, lenheiStd, bmi, results: { key: { z, value, ... } } }
   */
  function assess(W, p) {
    const out = { results: {} };
    const ageDays = p.ageDays;
    const ageMonths = ageDays / DAYS_PER_MONTH;
    out.ageDays = ageDays; out.ageMonths = ageMonths;
    const sex = String(p.sex);
    const weightOk = p.weight > 0 && !p.oedema;

    if (ageMonths < 60) {
      out.band = 'standards';
      const d = roundUp(ageDays);
      let lh = p.lenhei > 0 ? p.lenhei : null;
      if (lh !== null) {
        if (d < 731 && p.measured === 'h') lh += 0.7;
        if (d >= 731 && p.measured === 'l') lh -= 0.7;
      }
      out.lenheiStd = lh;
      const put = (key, table, y, adjusted) => {
        if (!(y > 0)) return;
        const r = rowAt(W[table], sex, d);
        if (!r) return;
        const z = adjusted ? zAdjusted(y, r[0], r[1], r[2]) : zPlain(y, r[0], r[1], r[2]);
        out.results[key] = { z: round2(z), value: y };
      };
      if (weightOk) put('wfa', 'wfa', p.weight, true);
      if (lh) put('lhfa', 'lhfa', lh, false);
      if (lh && weightOk) {
        const bmi = p.weight / Math.pow(lh / 100, 2);
        out.bmi = bmi;
        put('bfa', 'bfa', bmi, true);
        // weight-for-length (< 731 d, 45-110 cm) or weight-for-height (>= 731 d, 65-120 cm)
        const useL = d < 731, t = useL ? W.wfl : W.wfh;
        const ok = useL ? lh >= 45 && lh <= 110 : lh >= 65 && lh <= 120;
        if (ok) {
          const x = Math.trunc(lh * 10) / 10, frac = (lh - x) / 0.1;
          const lo2 = t.rows[sex][Math.round((x - t.start) * 10)];
          const hi = t.rows[sex][Math.round((x - t.start) * 10) + 1];
          if (lo2) {
            const r = frac > 1e-9 && hi ? [lo2[0] + frac * (hi[0] - lo2[0]), lo2[1] + frac * (hi[1] - lo2[1]), lo2[2] + frac * (hi[2] - lo2[2])] : lo2;
            out.results.wflh = { z: round2(zAdjusted(p.weight, r[0], r[1], r[2])), value: p.weight, by: useL ? 'length' : 'height' };
          }
        }
      }
      if (p.headc > 0) put('hcfa', 'hcfa', p.headc, false);
    } else if (ageMonths < 229) {
      out.band = 'reference';
      const lh = p.lenhei > 0 ? p.lenhei : null; // standing height expected from 5 years
      out.lenheiStd = lh;
      const put = (key, table, y, adjusted, upper) => {
        if (!(y > 0) || ageMonths >= upper) return;
        const r = rowInterp(W[table], sex, ageMonths, 1);
        if (!r) return;
        const z = adjusted ? zAdjusted(y, r[0], r[1], r[2]) : zPlain(y, r[0], r[1], r[2]);
        out.results[key] = { z: round2(z), value: y };
      };
      if (weightOk) put('wfa', 'wfa07', p.weight, true, 121);
      if (lh) put('lhfa', 'hfa07', lh, false, 229);
      if (lh && weightOk) { const bmi = p.weight / Math.pow(lh / 100, 2); out.bmi = bmi; put('bfa', 'bfa07', bmi, true, 229); }
    } else {
      out.band = 'adult';
    }
    return out;
  }

  // Normal CDF (Abramowitz-Stegun 7.1.26 via erf), accurate to ~1e-7
  function pct(z) {
    const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
    const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2);
    return 100 * 0.5 * (1 + Math.sign(z) * erf);
  }

  // WHO interpretation. 0-5 y: WHO Child Growth Standards training course;
  // 5-19 y: WHO Growth Reference 2007 (BMI-for-age: overweight > +1, obesity > +2).
  function interpret(key, z, band) {
    if (z === null || z === undefined) return null;
    const lvl = (t, tone) => ({ text: t, tone });
    if (key === 'lhfa') return z < -3 ? lvl('Severely stunted', 'alert') : z < -2 ? lvl('Stunted', 'warn') : z > 3 ? lvl('Very tall', 'note') : lvl('Normal range', 'ok');
    if (key === 'wfa') return z < -3 ? lvl('Severely underweight', 'alert') : z < -2 ? lvl('Underweight', 'warn') : z > 1 ? lvl('Possible growth problem: check weight-for-height or BMI', 'note') : lvl('Normal range', 'ok');
    if (key === 'hcfa') return z < -2 ? lvl('Below -2 SD: small head circumference', 'warn') : z > 2 ? lvl('Above +2 SD: large head circumference', 'warn') : lvl('Normal range', 'ok');
    if (band === 'standards' && (key === 'wflh' || key === 'bfa'))
      return z < -3 ? lvl('Severely wasted', 'alert') : z < -2 ? lvl('Wasted', 'warn') : z > 3 ? lvl('Obese', 'alert') : z > 2 ? lvl('Overweight', 'warn') : z > 1 ? lvl('Possible risk of overweight', 'note') : lvl('Normal range', 'ok');
    if (band === 'reference' && key === 'bfa')
      return z < -3 ? lvl('Severe thinness', 'alert') : z < -2 ? lvl('Thinness', 'warn') : z > 2 ? lvl('Obesity', 'alert') : z > 1 ? lvl('Overweight', 'warn') : lvl('Normal range', 'ok');
    return null;
  }

  // Centile curves for charts: [{x, values: {z: y}}]
  function curve(W, key, band, sex, zs) {
    sex = String(sex);
    const pts = [];
    if (band === 'standards') {
      const t = W[{ wfa: 'wfa', lhfa: 'lhfa', bfa: 'bfa', hcfa: 'hcfa' }[key]];
      if (!t) return pts;
      for (let d = 0; d < t.rows[sex].length; d += 15) {
        const [l, m, s] = t.rows[sex][d];
        pts.push({ x: d / DAYS_PER_MONTH, v: zs.map((z) => valueAt(z, l, m, s)) });
      }
    } else {
      const t = W[{ wfa: 'wfa07', lhfa: 'hfa07', bfa: 'bfa07' }[key]];
      if (!t) return pts;
      t.rows[sex].forEach(([l, m, s], i) => pts.push({ x: t.start + i, v: zs.map((z) => valueAt(z, l, m, s)) }));
    }
    return pts;
  }

  const api = { assess, pct, interpret, curve, valueAt, DAYS_PER_MONTH };
  if (typeof module !== 'undefined') module.exports = api; else root.Growth = api;
})(this);
