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

## Clinical reference policy (reviewed 7 December 2026)

PediGrowth is aligned to the current Indian reference pathway described in ISPAE CARE 2026:

| Age / population | Reference pathway | Implementation status |
|---|---|---|
| Term birth to <5 years | IAP-modified WHO chart family, based on WHO Child Growth Standards 2006 | Uses official WHO LMS tables; does not claim to encode a separately modified IAP LMS dataset |
| 5–18 years | IAP 2015 for Indian children | Implemented; WHO 2007 remains selectable as an international comparison |
| 5–19 years | WHO Growth Reference 2007 | Implemented; WHO weight-for-age only extends through 10 years |
| Preterm infants | INTERGROWTH-21st / appropriate neonatal follow-up standard, then transition per protocol | Not yet implemented; current corrected-age WHO output is not a preterm-specific chart |

### Latest clinical workflow additions

- Optional mid-parental target-height estimate using the ISPAE formula: boys (father + mother + 13 cm)/2; girls (father + mother − 13 cm)/2; approximate target range ±6 cm. This is a family-height estimate, not an adult-height prediction.
- Height velocity in cm/year from two measurements at least 6 months apart. For Indian children, compare with the IAP age- and sex-specific height-velocity chart; below the 25th centile warrants investigation. Digitised velocity centiles are not yet included, so the app does not assign a velocity percentile.
- Optional waist-circumference recording. IAP recommends waist measurement in children with overweight/obesity and plotting on Indian age- and sex-specific charts. Waist percentiles are not yet calculated.
- Reference provenance appears on the assessment and copied report. Clinical flags are screening prompts, not diagnoses.

### Monitoring and referral guidance

ISPAE CARE 2026 reproduces IAP monitoring intervals: birth and vaccination visits through 18 months (6, 10 and 14 weeks; 6, 9, 15 and 18 months); every 6 months from 2–5 years; every 6 months until 9 years and annually thereafter. Height, weight, BMI and annual sexual maturity rating are recommended from school age as described in the guideline.

ISPAE CARE referral prompts include height/weight below the 3rd or above the 97th centile, head circumference below the 3rd centile from 0–3 years, rapid crossing of two percentile lines, height velocity below the 25th centile, and height outside the family target range. These require clinical context.

For Indian obesity assessment, IAP 2023 recommends weight-for-length/height using WHO charts below 5 years and BMI using IAP 2015 charts at 5–18 years. Conventional IAP BMI charts use adult-equivalent 23 and 27 cut-offs. ISPAE CARE 2026 also describes extended BMI charts grading obesity classes. Extended BMI and waist-percentile calculations are not yet implemented in PediGrowth.

### Newer evidence — not automatically adopted as a clinical reference

The 2026 Guidance for International Growth Standards (GIGS) integrates WHO standards for term infants and INTERGROWTH-21st standards for newborn size and preterm growth. WHO 2006 and WHO 2007 remain the current global reference families for 0–5 and 5–19 years respectively. The 2024 proposed Indian anthropometric reference and ICMR UNNATI initiative are important emerging evidence, but neither is automatically an adopted replacement for current IAP/WHO clinical references. The 2026 AAP faltering-weight guideline is US guidance and should not be presented as an Indian diagnostic standard.

Primary sources:
- ISPAE CARE 2026: https://ispae-jped.com/growth-assessment-including-growth-charts/
- IAP official charts: https://www.iapindia.org/IAP-GROWTH-CHARTS/
- IAP childhood obesity guideline 2023: https://pubmed.ncbi.nlm.nih.gov/38087786/
- WHO Child Growth Standards (2025 Q&A): https://www.who.int/news-room/questions-and-answers/item/child-growth-standards
- WHO 5–19 reference: https://www.who.int/tools/growth-reference-data-for-5to19-years
- GIGS guidance (updated 2026): https://obgyn.onlinelibrary.wiley.com/doi/toc/10.1111/(ISSN)1471-0528.GIGS-guidance
- AAP faltering-weight guideline (2026): https://publications.aap.org/pediatrics/article/157/4/e2025075764/206901/Clinical-Practice-Guideline-for-Diagnosis-and
- ICMR UNNATI: https://www.icmr.gov.in/post/the-indian-council-of-medical-research-department-of-health-research-icmr-dhr-has-initiated-a-visionary-project-unnati-upgrading-norms-for-growth-and-development-assessment-of-indian-children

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
