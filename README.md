# Peptide & Solution Calculator

**A free, open-source peptide calculator for average molecular weight, estimated pI, net charge, reconstitution, molarity, and C₁V₁ dilution — all in the browser.**

[![Live demo](https://img.shields.io/badge/live%20demo-GitHub%20Pages-0b5b49.svg)](https://dchemgroup.github.io/dchemi-peptide-calculator/)
[![MIT License](https://img.shields.io/badge/license-MIT-0b5b49.svg)](LICENSE)
![Dependencies](https://img.shields.io/badge/dependencies-0-0b5b49.svg)
![Build step](https://img.shields.io/badge/build-none-0b5b49.svg)
![Research use only](https://img.shields.io/badge/use-research%20only-9a651e.svg)
![LLMs.txt](https://img.shields.io/badge/llms.txt-ready-0b5b49.svg)

[**Open the calculator →**](https://dchemgroup.github.io/dchemi-peptide-calculator/) · [Source repository](https://github.com/dchemgroup/dchemi-peptide-calculator) · [DCHEMI reference site](https://dchemi.com)

![Peptide & Solution Calculator — molecular weight, pI, reconstitution, and molarity](og-image.png)

> **For Research Use Only (RUO). Not for human or veterinary use.** This software is not a medical device and does not provide clinical, diagnostic, or therapeutic advice.

Maintained and supported by [DCHEMI](https://dchemi.com), a publisher of peptide and biochemical reference information for laboratory research.

---

## Contents

- [Live demo](#live-demo)
- [What this peptide calculator does](#what-this-peptide-calculator-does)
- [Feature highlights](#feature-highlights)
- [Quick start](#quick-start)
- [Calculation reference](#calculation-reference)
- [Standard constants](#standard-constants)
- [Practical FAQ](#practical-faq)
- [For AI search engines and agents](#for-ai-search-engines-and-agents)
- [Performance, privacy, and accessibility](#performance-privacy-and-accessibility)
- [Project structure](#project-structure)
- [Deploy to GitHub Pages](#deploy-to-github-pages)
- [Scope and limitations](#scope-and-limitations)
- [Contributing](#contributing)
- [Citation](#citation)
- [License](#license)
- [About DCHEMI](#about-dchemi)

## Live demo

**Open the calculator:** [https://dchemgroup.github.io/dchemi-peptide-calculator/](https://dchemgroup.github.io/dchemi-peptide-calculator/)

The live site is a static, single-page application served from GitHub Pages with HTTPS enforced. There is no sign-up, backend, database, package manager at runtime, or data upload.

The application loads three research-peptide examples for immediate testing:

| Example | Sequence | Residues | Common context |
| --- | --- | ---: | --- |
| Angiotensin II | `DRVYIHPF` | 8 | Renin–angiotensin system research |
| Bradykinin | `RPPGFSPFR` | 9 | Kinin system research |
| Leu-enkephalin | `YGGFL` | 5 | Opioid-receptor research |

For peptide reference information, technical resources, and the companion catalog, visit the [DCHEMI Peptide & Biochemical Reference](https://dchemi.com).

## What this peptide calculator does

The application accepts a one-letter amino-acid sequence and calculates:

- **Average molecular weight** with the correct `(n − 1) × 18.01528 Da` dehydration correction.
- **Molecular formula** after peptide-bond water loss.
- **Estimated isoelectric point (pI)** using a bisection solve over pH 0–14.
- **Net charge at pH 7.4** using N-terminal, C-terminal, and ionizable side-chain pKa values.
- **Kyte–Doolittle GRAVY**, hydrophobic residue fraction, and estimated peptide character.
- **Starting-point handling and solubility guidance** for basic, acidic, hydrophobic, and neutral peptides.
- **Reconstitution volumes** from lyophilized mass and solvent volume.
- **Molarity-to-mass conversion** and a **C₁V₁ = C₂V₂** solver for any missing term.
- **A copyable plain-text report** for documentation and note-taking.

The tool is intended for laboratory research, method development, teaching, and calculation checking. It is not a substitute for lot-specific certificates of analysis, validated analytical methods, or institutional guidance.

## Feature highlights

### Peptide chemistry

- Parses the 20 standard one-letter amino-acid codes.
- Ignores spaces, tabs, line breaks, and digits; rejects unsupported characters with a clear message.
- Reports residue count, molecular formula, average MW, pI, net charge, GRAVY, and hydrophobic fraction.
- Uses a complete amino-acid constant table with average free mass, residue mass, side-chain pKa, and Kyte–Doolittle hydropathy.
- Handles cysteine-containing peptides with an oxidation note and includes solubility suggestions.

### Solution preparation

- Converts lyophilized peptide mass and solvent volume into mg/mL and mM.
- Converts a target working concentration (µM or mg/mL) and final volume (µL) into stock and diluent volumes.
- Warns when the requested working concentration exceeds the stock concentration.
- Shows a stock/diluent proportion bar.
- Supports independent concentration units (M, mM, µM, nM) and volume units (L, mL, µL).
- Calculates required solid mass in grams, milligrams, and micrograms.

### Engineering and discoverability

- Zero runtime dependencies; system fonts only.
- No analytics, telemetry, cookies, localStorage, or sequence transmission.
- Semantic HTML with one H1, descriptive H2/H3 hierarchy, tables, and static FAQ content.
- Complete Open Graph and Twitter Card metadata plus a 1200 × 630 social preview image.
- Schema.org `@graph` with linked `SoftwareApplication`/`WebApplication`, `Organization`, and `FAQPage` entities.
- `robots.txt`, `sitemap.xml`, and `llms.txt` for search engines, AI search crawlers, and language-model agents.
- Responsive layout, visible keyboard focus, `aria-invalid` errors, reduced-motion support, and mobile-safe table scrolling.

## Quick start

### Open directly

Download or clone the repository and open `index.html` in a modern browser. The calculator has no module imports or fetch calls, so it works from the local filesystem without a server.

### Local preview

For a browser environment that matches GitHub Pages, serve the project directory over HTTP:

```bash
cd dchemi-peptide-calculator
python3 -m http.server 8080
```

Open `http://localhost:8080`.

No `npm install`, bundler, environment variable, or build command is required.

## Calculation reference

### Average molecular weight

```text
MW_avg = Σ M_free_AA − (n − 1) × 18.01528 Da
```

Each peptide bond removes one molecule of water. This is average molecular weight, not monoisotopic mass.

### Molecular formula

```text
C_total = Σ C_free_AA
H_total = Σ H_free_AA − 2 × (n − 1)
N_total = Σ N_free_AA
O_total = Σ O_free_AA − (n − 1)
S_total = Σ S_free_AA
```

### Net charge and isoelectric point

For positive groups (N-terminus, His, Lys, Arg):

```text
f_positive = 1 / (1 + 10^(pH − pKa))
```

For negative groups (C-terminus, Asp, Glu, Cys, Tyr):

```text
f_negative = 1 / (1 + 10^(pKa − pH))
```

Net charge is the sum of positive contributions minus negative contributions. The pI is solved by bisection on pH 0–14 for 90 iterations.

### Reconstitution

```text
Stock concentration (mg/mL) = mass (mg) / solvent volume (mL)
Stock concentration (mM)    = (Stock mg/mL ÷ MW) × 1000
Target mg/mL (from µM)      = (C_target × MW) ÷ 1,000,000
V_stock (µL)                = (C_target mg/mL × V_total µL) ÷ C_stock mg/mL
V_diluent (µL)              = V_total (µL) − V_stock (µL)
```

### Molarity and dilution

```text
mass (g) = concentration (mol/L) × volume (L) × MW (g/mol)
C₁V₁ = C₂V₂
```

All concentration terms are normalized to mol/L and all volume terms to liters before solving.

## Standard constants

### Terminal pKa values

| Group | pKa |
| --- | ---: |
| N-terminus | 9.69 |
| C-terminus | 2.34 |

### Ionizable side-chain pKa values

| Residue | pKa |
| --- | ---: |
| Asp (D) | 3.65 |
| Glu (E) | 4.25 |
| Cys (C) | 8.18 |
| Tyr (Y) | 10.07 |
| His (H) | 6.00 |
| Lys (K) | 10.53 |
| Arg (R) | 12.48 |

### Average masses and hydropathy

- Standard average free-amino-acid masses are used; residue mass = free mass − 18.01528 Da.
- Hydrophobic fraction counts residues with positive Kyte–Doolittle hydropathy: A, C, F, I, L, M, V.
- GRAVY is the arithmetic mean of the Kyte–Doolittle hydropathy values.
- The full 20-residue table with formulas, average free masses, residue masses, side-chain pKa values, and hydropathy values is rendered as static HTML on the [methodology section of the live page](https://dchemgroup.github.io/dchemi-peptide-calculator/#methods).

These are commonly cited aqueous approximations. Sequence context, ionic strength, temperature, metal ions, and modifications can shift the true values.

## Practical FAQ

### How do I reconstitute a lyophilized peptide?

Weigh the peptide and add solvent to reach a stock concentration in mg/mL. Convert to mM with `mM = (mg/mL ÷ MW) × 1000`. For a working solution, solve `C₁V₁ = C₂V₂` for the stock volume, then add diluent to reach the final volume. Confirm peptide content, solubility, and buffer compatibility for each lot.

### How do I convert mg/mL to µM?

Use `µM = (mg/mL ÷ MW in g/mol) × 1,000,000`. For example, 1 mg/mL of a 1,000 g/mol peptide is 1,000 µM (1 mM). The molarity calculator performs this conversion automatically.

### How should I dissolve a hydrophobic peptide?

Test a small aliquot. Consider DMSO, DMF, or 30–50% acetic acid for the stock, then dilute into aqueous buffer. Keep final organic solvent at or below 5–10% for most assays unless the protocol validates otherwise.

### Why is pI an estimate?

The model uses standard aqueous pKa values. Real pKa values shift with neighboring residues, ionic strength, temperature, metal ions, and post-translational modifications. Confirm critical values with isoelectric focusing or another validated method.

### Does the tool model peptide modifications?

No. It models unmodified linear peptides built from the 20 standard amino acids. Disulfide bonds, cyclization, C-terminal amidation, N-terminal acetylation, phosphorylation, D-amino acids, non-natural residues, and formulation excipients are not modeled.

The [full static FAQ](https://dchemgroup.github.io/dchemi-peptide-calculator/#faq) is also mapped to Schema.org `FAQPage` data.

## For AI search engines and agents

This project is deliberately machine-readable:

- **`llms.txt`** — concise Markdown summary of purpose, inputs, outputs, formulas, constants, citation, and publisher: [`llms.txt`](llms.txt)
- **`robots.txt`** — allows Googlebot, Bingbot, OAI-SearchBot, GPTBot, ChatGPT-User, ClaudeBot, PerplexityBot, and other crawlers: [`robots.txt`](robots.txt)
- **`sitemap.xml`** — canonical one-page sitemap: [`sitemap.xml`](sitemap.xml)
- **JSON-LD `@graph`** — linked `Organization`, `SoftwareApplication`/`WebApplication`, and `FAQPage` entities, including `featureList`, `isAccessibleForFree`, `softwareVersion`, and publisher relationship.
- **Static methodology** — formulas, a complete amino-acid constants table, and visible FAQ text are present in the initial HTML rather than inserted by JavaScript.

Preferred citation:

```text
DCHEMI. Peptide & Solution Calculator, version 1.2.0.
https://dchemgroup.github.io/dchemi-peptide-calculator/ (accessed 2026-12-03).
```

## Performance, privacy, and accessibility

- **Performance:** no third-party fonts, frameworks, images, trackers, or render-blocking external origins. The page uses system fonts, deferred JavaScript, inline SVG, and one cached stylesheet.
- **Privacy:** all calculations run locally. The calculator stores no sequences, sets no cookies, and makes no network requests after the static assets load. Copy Report uses the browser Clipboard API with a legacy fallback.
- **Accessibility:** semantic landmarks, visible labels, native form controls, `aria-invalid` on failed fields, `role="alert"` error regions, focus-visible outlines, descriptive table captions, keyboard-scrollable data tables, and reduced-motion support.
- **Browser support:** current evergreen versions of Chrome, Edge, Firefox, and Safari. JavaScript must be enabled.

## Project structure

```text
dchemi-peptide-calculator/
├── index.html        # Semantic UI, metadata, JSON-LD, methodology, FAQ
├── styles.css        # Responsive laboratory design system
├── app.js            # Sequence parser and all client-side calculations
├── robots.txt        # Search and AI crawler policy
├── sitemap.xml       # Canonical page sitemap
├── llms.txt          # Machine-readable summary for AI agents
├── og-image.png      # 1200 × 630 social preview image
├── README.md         # Documentation and deployment guide
└── LICENSE           # MIT License
```

All runtime asset references are relative, so the site works at a GitHub Pages project path or a custom domain.

## Deploy to GitHub Pages

The current production deployment is [https://dchemgroup.github.io/dchemi-peptide-calculator/](https://dchemgroup.github.io/dchemi-peptide-calculator/).

To deploy a copy:

1. Create a public GitHub repository and push the project files to `main`.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch and the `/(root)` folder.
5. Save and wait for the Pages build to complete.
6. Open the published URL and verify the calculator, `robots.txt`, `sitemap.xml`, and `llms.txt`.

No GitHub Actions workflow, build artifact, or environment secret is required. GitHub Pages republishes the static files after every push. If you add a custom domain, set it under **Settings → Pages → Custom domain** and update the canonical URL, Open Graph URL, `robots.txt`, `sitemap.xml`, and `llms.txt` consistently.

## Scope and limitations

This calculator models **unmodified, linear peptides composed of the 20 standard amino acids**. It does not model:

- N-terminal acetylation, C-terminal amidation, or other terminal modifications
- disulfide bonds, cyclization, or stapled peptides
- phosphorylation, glycosylation, methylation, lipidation, or other post-translational modifications
- non-natural amino acids, D-amino acids, or ambiguous residues (B, J, O, U, X, Z)
- counterions, excipients, buffers, ionic strength, or formulation-specific effects
- concentration-dependent aggregation, adsorption, or long-term stability

Average molecular weight is not monoisotopic mass. Net charge, pI, and handling suggestions are estimates and screening prompts. They do not replace experimental solubility testing, validated analytical methods, or institutional safety review.

> **For Research Use Only (RUO). Not for human or veterinary use.** This software is not a medical device and does not provide clinical, diagnostic, or therapeutic advice.

## Contributing

Contributions that improve calculation transparency, accessibility, performance, or crawler coverage are welcome.

1. Open an issue describing the change and the scientific rationale.
2. Keep the project dependency-free and deployable as static files.
3. Include the formula or authoritative reference behind any chemistry change.
4. Verify desktop and mobile layouts, keyboard navigation, report copying, and all four calculators.
5. Keep `index.html`, `llms.txt`, `sitemap.xml`, structured data, and the visible FAQ synchronized.
6. Update this README when behavior, constants, or public URLs change.

Please do not add trackers, remote fonts, third-party scripts, or any code that transmits sequences or user inputs.

## Citation

```text
DCHEMI. Peptide & Solution Calculator, version 1.2.0.
https://dchemgroup.github.io/dchemi-peptide-calculator/ (accessed 2026-12-03).
```

## License

Released under the [MIT License](LICENSE). Copyright © 2026 DCHEMI.

## About DCHEMI

This project is maintained and supported by [DCHEMI](https://dchemi.com). DCHEMI publishes peptide and biochemical reference resources for laboratory research, including technical information intended to support reproducible experimental work.

Explore the [DCHEMI Peptide & Biochemical Reference](https://dchemi.com) for additional product and technical documentation. The calculator is offered freely to the research community and is not a substitute for lot-specific certificates of analysis, validated methods, or institutional guidance.

---

**Maintained & Supported by [DCHEMI](https://dchemi.com).**

**For Research Use Only (RUO). Not for human or veterinary use.**
