# Peptide & Solution Calculator

**A zero-dependency, browser-native workbench for peptide property estimation and solution preparation.**

Calculate average molecular weight, molecular formula, estimated pI, net charge at pH 7.4, reconstitution volumes, molarity, and C₁V₁ = C₂V₂ dilutions without a build step, backend, account, or data upload.

**Live calculator:** [dchemgroup.github.io/dchemi-peptide-calculator](https://dchemgroup.github.io/dchemi-peptide-calculator/)  
**Source repository:** [github.com/dchemgroup/dchemi-peptide-calculator](https://github.com/dchemgroup/dchemi-peptide-calculator)

Maintained and supported by [DCHEMI](https://dchemi.com). Explore the [DCHEMI Peptide & Biochemical Reference](https://dchemi.com) for laboratory research tools and technical resources.

[![MIT License](https://img.shields.io/badge/license-MIT-0b5b49.svg)](LICENSE)
![Dependencies](https://img.shields.io/badge/dependencies-0-0b5b49.svg)
![Build step](https://img.shields.io/badge/build-none-0b5b49.svg)
![Research use only](https://img.shields.io/badge/use-research%20only-9a651e.svg)

> **For Research Use Only (RUO). Not for human or veterinary use.**

---

## Contents

- [Live demo](#live-demo)
- [Features](#features)
- [Quick start](#quick-start)
- [Calculation reference](#calculation-reference)
- [Worked examples](#worked-examples)
- [Project structure](#project-structure)
- [Deploy to GitHub Pages](#deploy-to-github-pages)
- [Privacy and accessibility](#privacy-and-accessibility)
- [Scope and limitations](#scope-and-limitations)
- [Contributing](#contributing)
- [License](#license)
- [About DCHEMI](#about-dchemi)

## Live demo

**Open the calculator:** [https://dchemgroup.github.io/dchemi-peptide-calculator/](https://dchemgroup.github.io/dchemi-peptide-calculator/)

The project is intentionally a static, single-page application. There is no server-side rendering, router, package manager, or compilation step: `index.html`, `styles.css`, and `app.js` are the complete application.

The public demo is deployed from this repository with GitHub Pages. Start typing a peptide sequence or use one of the three example buttons. The same source can be deployed to another GitHub account by following [Deploy to GitHub Pages](#deploy-to-github-pages).

For peptide reference information, technical resources, and the companion catalog, visit the [DCHEMI Peptide & Biochemical Reference](https://dchemi.com).

## Features

### Peptide properties

- Parses the 20 standard one-letter amino-acid codes.
- Ignores spaces, tabs, line breaks, and digits while preserving clear errors for unsupported characters.
- Reports residue count, molecular formula, and average molecular weight with the correct `(n − 1) × 18.01528 Da` dehydration.
- Estimates isoelectric point (pI) with a bisection solve over pH 0–14.
- Calculates net charge at physiological pH 7.4 using N-terminal, C-terminal, and ionizable side-chain pKa values.
- Reports Kyte–Doolittle GRAVY, hydrophobic residue fraction, and an estimated peptide character.
- Provides starting-point handling and solubility guidance for basic, acidic, hydrophobic, and neutral peptides, including a cysteine oxidation note.

### Reconstitution and working dilution

- Converts lyophilized peptide mass and solvent volume into stock concentration in both mg/mL and mM.
- Accepts a working concentration in µM or mg/mL and a final volume in µL.
- Calculates the exact stock volume and diluent volume.
- Warns when the requested working concentration exceeds the prepared stock.
- Shows a stock/diluent proportion bar for a quick visual check.

### General solution math

- **Molarity calculator:** molecular weight, target concentration, and final volume produce the required solid mass in grams, milligrams, and micrograms.
- **Dilution calculator:** solve any one of C₁, V₁, C₂, or V₂ while the other three terms are known.
- Independent concentration units (M, mM, µM, nM) and volume units (L, mL, µL) with automatic conversion.
- Real-time recalculation, one-click report copy, and a complete reset.
- Responsive layout, keyboard-friendly controls, visible focus states, and reduced-motion support.

### Engineering

- No frameworks, runtime libraries, trackers, cookies, or network requests.
- No data leaves the browser; there is no backend endpoint to receive a sequence.
- Semantic HTML, descriptive metadata, structured data, and a copy-ready plain-text report.
- Static files compatible with GitHub Pages project sites and custom domains.

## Quick start

### Open directly

Download or clone this repository and open `index.html` in a modern browser. Because the application has no module imports or fetch calls, it works from the local filesystem without a server.

### Local preview

For a browser environment that matches GitHub Pages, serve the directory over HTTP:

```bash
cd dchemi-peptide-calculator
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

No installation, `npm install`, bundler, environment variable, or build command is required.

## Calculation reference

### Average molecular weight

The average mass is calculated from standard free-amino-acid average masses. Each peptide bond removes one molecule of water:

```text
MW_avg = Σ MW_free_AA − (n − 1) × 18.01528 Da
```

where `n` is the number of residues. This differs from monoisotopic mass and may differ slightly from instrument-specific or modification-aware values.

### Molecular formula

Free-amino-acid elemental formulas are summed, then `H₂O` is subtracted for every peptide bond:

```text
C_total = Σ C_free_AA
H_total = Σ H_free_AA − 2 × (n − 1)
N_total = Σ N_free_AA
O_total = Σ O_free_AA − (n − 1)
S_total = Σ S_free_AA
```

Formula elements are displayed in the order C, H, N, O, S.

### Net charge and isoelectric point

Charge contributions use the Henderson–Hasselbalch relationship. For positive groups (N-terminus, His, Lys, Arg):

```text
f_positive = 1 / (1 + 10^(pH − pKa))
```

For negative groups (C-terminus, Asp, Glu, Cys, Tyr):

```text
f_negative = 1 / (1 + 10^(pKa − pH))
```

Net charge is the sum of positive contributions minus the sum of negative contributions. The pI is the pH at which net charge is zero. Since the charge curve is monotonically decreasing over the modeled range, the application solves it by bisection on the interval pH 0–14 with 90 iterations.

**pKa values used**

| Group | pKa | Group | pKa |
| --- | ---: | --- | ---: |
| N-terminus | 9.69 | C-terminus | 2.34 |
| Asp (D) | 3.65 | Glu (E) | 4.25 |
| Cys (C) | 8.18 | Tyr (Y) | 10.07 |
| His (H) | 6.00 | Lys (K) | 10.53 |
| Arg (R) | 12.48 |  |  |

These are commonly cited aqueous approximations. Sequence context, ionic strength, temperature, neighboring residues, and terminal modifications can shift the true values.

### Hydrophobicity

- **GRAVY** is the arithmetic mean of the Kyte–Doolittle hydropathy values across the sequence.
- **Hydrophobic residue fraction** counts residues with a positive Kyte–Doolittle value: A, C, F, I, L, M, and V.
- Handling suggestions combine net charge, GRAVY, hydrophobic fraction, and cysteine content. They are starting points for solubility screening, not experimental guarantees.

### Reconstitution

Let:

- `m` = lyophilized peptide mass in mg
- `V_solvent` = solvent volume in mL
- `MW` = average molecular weight in g/mol

```text
Stock concentration (mg/mL) = m / V_solvent
Stock concentration (mM)    = (Stock mg/mL ÷ MW) × 1000
```

For a target concentration in µM:

```text
Target concentration (mg/mL) = (C_target(µM) × MW) ÷ 1,000,000
```

For a target concentration in mg/mL, use the value directly. The required stock volume is:

```text
V_stock(µL) = [C_target(mg/mL) × V_total(µL)] ÷ C_stock(mg/mL)
V_diluent(µL) = V_total(µL) − V_stock(µL)
```

### Molarity

```text
mass(g) = C(mol/L) × V(L) × MW(g/mol)
```

The calculator converts the selected concentration and volume units to M and L before applying the formula, then displays the mass in g, mg, and µg.

### C₁V₁ = C₂V₂

```text
C₁V₁ = C₂V₂
```

All concentration terms are converted to molarity and all volume terms to liters before solving. The selected unknown is then converted back to its chosen display unit.

## Worked examples

The interface includes three one-click examples:

| Example | Sequence | Residues | Research context |
| --- | --- | ---: | --- |
| Angiotensin II | `DRVYIHPF` | 8 | Renin–angiotensin system research peptide |
| Bradykinin | `RPPGFSPFR` | 9 | Kinin system research peptide |
| Leu-enkephalin | `YGGFL` | 5 | Opioid-receptor research peptide |

Example values are for calculation familiarization only. Solubility, stability, and handling must be established experimentally for each lot and application.

## Project structure

```text
dchemi-peptide-calculator/
├── index.html    # Semantic page structure, calculator UI, metadata
├── styles.css    # Responsive laboratory-style design system
├── app.js        # Sequence parser, chemistry calculations, UI logic
├── README.md     # Documentation and deployment guide
└── LICENSE       # MIT License
```

All asset references are relative. The application can therefore be served from a GitHub Pages project URL or a custom domain without configuration.

## Deploy to GitHub Pages

1. Create a GitHub repository and push these five files to the default branch (`main`).
2. Open the repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch and the `/(root)` folder, then save.
5. Wait for the deployment status to become successful. The published URL appears at the top of the Pages settings.
6. Open the URL and verify that the sample sequence calculates correctly on desktop and mobile.

Suggested commands for an initialized repository:

```bash
git add index.html styles.css app.js README.md LICENSE
git commit -m "Add peptide and solution calculator"
git push origin main
```

No GitHub Actions workflow, build artifact, or environment secret is required. If you later add a custom domain, configure it under **Settings → Pages → Custom domain** and follow GitHub's DNS instructions.

### Updating the site

Edit the static files, commit, and push to the Pages branch. GitHub Pages republishes the site automatically. Because there is no generated output, the source files are the deployment.

## Privacy and accessibility

- **Privacy:** All calculations execute in the browser. The application sets no cookies, uses no analytics or telemetry, stores no sequences, and makes no network requests. The Copy Report action writes a plain-text report to the local clipboard through the browser Clipboard API, with a legacy fallback when needed.
- **Accessibility:** The interface uses semantic landmarks, visible labels, descriptive buttons, `aria-invalid` on failed fields, error regions with `role="alert"`, focus-visible outlines, and reduced-motion media support. The layout is tested for fluid widths down to small mobile screens.
- **Browser support:** Current evergreen versions of Chrome, Edge, Firefox, and Safari. JavaScript must be enabled.

## Scope and limitations

This calculator models **unmodified, linear peptides composed of the 20 standard amino acids**. It does not model:

- N-terminal acetylation, C-terminal amidation, or other terminal modifications
- disulfide bonds, cyclization, or stapled peptides
- phosphorylation, glycosylation, methylation, lipidation, or other post-translational modifications
- non-natural amino acids, D-amino acids, or ambiguous residues (B, J, O, U, X, Z)
- counterions, excipients, buffers, ionic strength, or formulation-specific effects
- concentration-dependent aggregation, adsorption, or long-term stability

Average molecular weight is not monoisotopic mass. Net charge and pI are approximations. The handling suggestions are screening prompts and do not replace experimental solubility testing, validated analytical methods, or institutional safety review.

> **For Research Use Only (RUO). Not for human or veterinary use.** This software is not a medical device and does not provide clinical, diagnostic, or therapeutic advice.

## Contributing

Contributions that improve calculation transparency, accessibility, or test coverage are welcome.

1. Open an issue describing the proposed change and the scientific rationale.
2. Keep the project dependency-free and deployable as static files.
3. Include the formula or authoritative reference behind any chemistry change.
4. Verify desktop and mobile layouts, keyboard navigation, and the report copy flow.
5. Update this README when behavior or parameters change.

Please avoid adding trackers, remote fonts, third-party scripts, or any code that transmits sequences or user inputs.

## License

Released under the [MIT License](LICENSE). Copyright © 2026 DCHEMI.

You may use, modify, and redistribute the code under the terms of the license. The software is provided without warranty.

## About DCHEMI

This project is maintained and supported by [DCHEMI](https://dchemi.com). DCHEMI publishes peptide and biochemical reference resources for laboratory research, including technical information intended to support reproducible experimental work.

Explore the [DCHEMI Peptide & Biochemical Reference](https://dchemi.com) for additional product and technical documentation. The calculator is offered freely to the research community and is not a substitute for lot-specific certificates of analysis, validated methods, or institutional guidance.

---

**Maintained & Supported by [DCHEMI](https://dchemi.com).**

**For Research Use Only (RUO). Not for human or veterinary use.**
