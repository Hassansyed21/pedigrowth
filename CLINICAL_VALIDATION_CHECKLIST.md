# PediGrowth clinical validation checklist

**Purpose:** clinician-facing release gate for changes to growth references, classifications and reports. This checklist is not a substitute for approval by a paediatric endocrinologist or the relevant reference-data owners.

## Reference selection and provenance

- [ ] Birth to <5 years selects WHO Child Growth Standards 2006, with the UI explaining that IAP/ISPAE recommend the WHO chart family for this age group.
- [ ] 5–18 years selects IAP 2015 by default for Indian children.
- [ ] WHO Growth Reference 2007 remains an explicit alternative for 5–19 years.
- [ ] Every on-screen assessment, copied summary and printed report names the actual reference and applicable age range.
- [ ] No emerging dataset (including UNNATI research outputs) is labelled as an adopted clinical standard before publication and formal review.

## Calculation validation

- [ ] Preserve the existing WHO Anthro/AnthroPlus reference comparisons and zero-mismatch baseline.
- [ ] Preserve validation against every published IAP 2015 table centile.
- [ ] Independently verify interpolation at exact half-year ages and between half-year ages.
- [ ] Verify LMS extrapolation outside the published IAP centile range and document its limitations.
- [ ] Check exact age boundaries: 5 years, 18 years, 19 years, and the last valid WHO reference month.
- [ ] Check sex-specific datasets, missing measurements, implausible values, oedema, and corrected age for prematurity.
- [ ] Confirm weight-for-length versus weight-for-height selection and the WHO length/height standardisation rule around 731 days.

## Clinical interpretation

- [ ] Height-for-age below −2 SD is a review flag; below −3 SD is a more marked deficit. Avoid diagnosing short stature from one measurement.
- [ ] For 6 months–5 years, weight-for-length/height below −2 SD and −3 SD are surfaced as moderate and severe wasting screening thresholds respectively.
- [ ] For 5–18 years, IAP BMI interpretation uses the IAP 2015 adult-equivalent 23 and 27 cut-offs.
- [ ] Do not apply a generic 85th-percentile BMI rule across all ages or references.
- [ ] Clearly distinguish WHO 5–19 BMI thresholds from IAP 2015 BMI cut-offs.
- [ ] Explain that serial trajectory and measurement quality matter; a single percentile is not a diagnosis.
- [ ] Do not automatically declare a two-centile-line crossing unless the underlying visit data and chart lines have been explicitly compared.

## Measurement and monitoring workflow

- [ ] Validate DOB, measurement date, age, sex, units and plausible measurement ranges.
- [ ] Show the measurement method (recumbent length or standing height) and any standardisation applied.
- [ ] Provide a reminder to use consistent equipment and trained measurement technique.
- [ ] Present the ISPAE CARE schedule as guidance, not as a rigid appointment prescription.
- [ ] Test serial visit ordering, duplicate dates, deletion, persistence and browser-local privacy.

## Additional references — not yet implemented

- [ ] Digitise and independently validate IAP extended BMI charts before adding obesity-class outputs.
- [ ] Digitise and validate Indian waist-circumference charts before reporting waist percentiles.
- [ ] Consider height-velocity, mid-parental-height and body-proportion tools only with verified source datasets and explicit clinical review.
- [ ] Review preterm growth-chart requirements separately; corrected age alone does not replace an appropriate preterm reference such as Fenton or INTERGROWTH-21st when clinically indicated.

## Required sign-off before clinical deployment

- [ ] Paediatrician review of reference selection and thresholds.
- [ ] Paediatric endocrinologist review of short-stature and growth-faltering language.
- [ ] Independent pharmacist/clinical informatics review of report wording and safety disclaimers.
- [ ] Reproducible automated test output attached to the release.
- [ ] Versioned provenance record for every embedded reference dataset.
- [ ] Privacy and local-storage behaviour reviewed on shared hospital devices.

## Primary sources

- ISPAE CARE 2026, *Growth assessment including growth charts*: https://ispae-jped.com/growth-assessment-including-growth-charts/
- IAP official growth charts: https://www.iapindia.org/IAP-GROWTH-CHARTS/
- IAP obesity guidelines 2023: https://ispae.org.in/wp-content/uploads/2023/12/IAP-guidelines_Obesity.pdf
- WHO Child Growth Standards: https://www.who.int/tools/child-growth-standards
- WHO 5–19 years growth reference: https://www.who.int/tools/growth-reference-data-for-5to19-years
- ICMR UNNATI initiative: https://www.icmr.gov.in/post/the-indian-council-of-medical-research-department-of-health-research-icmr-dhr-has-initiated-a-visionary-project-unnati-upgrading-norms-for-growth-and-development-assessment-of-indian-children
