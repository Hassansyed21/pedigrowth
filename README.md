# PediGrowth: WHO growth assessment, birth to 19 years

**🔗 Live: [pedigrowth.hsyed6712.workers.dev](https://pedigrowth.hsyed6712.workers.dev)**. Runs entirely in your browser.

A fast, private growth assessment tool for clinicians. Enter sex, age (or date of birth) and measurements to get WHO z-scores, percentiles, WHO classifications and the child plotted on growth curves.

**Results match WHO's own software exactly.**

## What it does

- **Indicators**
  - Under 5 years: weight-for-age, length/height-for-age, weight-for-length or weight-for-height, BMI-for-age and head circumference-for-age (WHO Child Growth Standards 2006).
  - 5 to 19 years: height-for-age, weight-for-age (up to 10 years) and BMI-for-age (WHO Growth Reference 2007).
- **WHO classifications:** stunting, wasting, underweight, possible risk of overweight, overweight and obesity, using WHO cut-offs.
- **Growth curves:** the child is plotted against the −3, −2, median, +2 and +3 SD curves for each indicator.
- **Serial visits:** save visits to see the growth trajectory. Visits are stored only in the browser on that device.
- **Corrected age:** for infants born before 37 weeks, age is corrected up to 24 months.
- **Oedema:** when bilateral pitting oedema is ticked, weight-based indicators are not calculated, as in WHO's software.
- **Copy summary** for clinical notes, and a print layout.

## IAP 2015 charts for Indian children

For ages 5 to 18, you can switch from the WHO reference to the Indian Academy of Pediatrics 2015 growth charts (Khadilkar et al., *Indian Pediatrics* 2015;52:47-55). IAP is the default for this age range.

- **Data source:** IAP publishes centile tables (3rd to 97th) rather than LMS parameters. PediGrowth reads percentiles directly from those tables: it interpolates linearly between half-year ages, then in z-score space between neighbouring centiles. This reproduces all 1,134 published table values exactly (`tests/validate_iap.js`).
- **Beyond the 3rd and 97th centiles:** a per-age LMS curve fitted to the tables extends the scale, so SD scores stay continuous.
- **Cut-offs:** overweight and obesity follow IAP's adult-equivalent 23 and 27 BMI lines. Thinness is below the 3rd centile. Height below the 3rd centile is flagged for evaluation.
- **Under 5 years:** WHO standards are always used, as IAP recommends.

## Method

PediGrowth uses WHO's official LMS tables from WHO's R packages [`anthro`](https://github.com/WorldHealthOrganization/anthro) and [`anthroplus`](https://github.com/WorldHealthOrganization/anthroplus), and follows the same rules:

- z = ((y/M)^L − 1) / (S·L).
- For weight-based indicators, the restricted z-score is used beyond ±3 SD.
- Length and height are standardised: +0.7 cm for a standing measurement before 731 days, −0.7 cm for a lying measurement from 731 days.
- Weight-for-length/height interpolates between 0.1 cm rows, and the 5 to 19 year reference interpolates between months.

## Validation

`tests/validate.js` compares PediGrowth with WHO's published reference z-scores for the 2007 reference (`survey_who2007_z.csv` from `anthroplus`):

```
WHO 2007 check: 2101 z-scores compared, mismatches 0, max diff 0.0000
```

The 0 to 5 year standards are checked by round-tripping 10,000 random points through the LMS equations.

Run it with:

```bash
node tests/validate.js
```

## Privacy

Everything runs in the browser. There is no server, no account and no analytics.

## Deploy

The site is static, in the `web/` folder. `wrangler.jsonc` deploys it as a Cloudflare Worker with static assets. On Cloudflare Pages, set the build output directory to `web`.

## Disclaimer

PediGrowth is an aid for health professionals, not a diagnosis. Interpret results together with clinical assessment, growth trajectory and measurement quality.

## License

GPL-3.0, following WHO's `anthro` package, from which the reference tables are taken.

Built by **Syed Khawaja Hassan**.
