/* =========================================================
   DCHEMI · Peptide & Solution Calculator
   Vanilla JavaScript, no dependencies, no network calls.
   ========================================================= */

(() => {
  "use strict";

  const WATER_MASS = 18.01528;
  const N_TERM_PKA = 9.69;
  const C_TERM_PKA = 2.34;
  const MAX_SEQUENCE_LENGTH = 2000;
  const APP_VERSION = "1.2.0";
  const TOOL_URL = "https://dchemgroup.github.io/dchemi-peptide-calculator/";
  const BRAND_URL = "https://dchemi.com";

  const AMINO_ACIDS = Object.freeze({
    A: Object.freeze({ name: "Alanine", formula: Object.freeze({ C: 3, H: 7, N: 1, O: 2 }), freeMass: 89.0932, sideChainPka: null, hydropathy: 1.8 }),
    R: Object.freeze({ name: "Arginine", formula: Object.freeze({ C: 6, H: 14, N: 4, O: 2 }), freeMass: 174.2017, sideChainPka: 12.48, hydropathy: -4.5 }),
    N: Object.freeze({ name: "Asparagine", formula: Object.freeze({ C: 4, H: 8, N: 2, O: 3 }), freeMass: 132.1184, sideChainPka: null, hydropathy: -3.5 }),
    D: Object.freeze({ name: "Aspartate", formula: Object.freeze({ C: 4, H: 7, N: 1, O: 4 }), freeMass: 133.1032, sideChainPka: 3.65, hydropathy: -3.5 }),
    C: Object.freeze({ name: "Cysteine", formula: Object.freeze({ C: 3, H: 7, N: 1, O: 2, S: 1 }), freeMass: 121.1582, sideChainPka: 8.18, hydropathy: 2.5 }),
    E: Object.freeze({ name: "Glutamate", formula: Object.freeze({ C: 5, H: 9, N: 1, O: 4 }), freeMass: 147.1299, sideChainPka: 4.25, hydropathy: -3.5 }),
    Q: Object.freeze({ name: "Glutamine", formula: Object.freeze({ C: 5, H: 10, N: 2, O: 3 }), freeMass: 146.1451, sideChainPka: null, hydropathy: -3.5 }),
    G: Object.freeze({ name: "Glycine", formula: Object.freeze({ C: 2, H: 5, N: 1, O: 2 }), freeMass: 75.0669, sideChainPka: null, hydropathy: -0.4 }),
    H: Object.freeze({ name: "Histidine", formula: Object.freeze({ C: 6, H: 9, N: 3, O: 2 }), freeMass: 155.1552, sideChainPka: 6.0, hydropathy: -3.2 }),
    I: Object.freeze({ name: "Isoleucine", formula: Object.freeze({ C: 6, H: 13, N: 1, O: 2 }), freeMass: 131.1736, sideChainPka: null, hydropathy: 4.5 }),
    L: Object.freeze({ name: "Leucine", formula: Object.freeze({ C: 6, H: 13, N: 1, O: 2 }), freeMass: 131.1736, sideChainPka: null, hydropathy: 3.8 }),
    K: Object.freeze({ name: "Lysine", formula: Object.freeze({ C: 6, H: 14, N: 2, O: 2 }), freeMass: 146.1882, sideChainPka: 10.53, hydropathy: -3.9 }),
    M: Object.freeze({ name: "Methionine", formula: Object.freeze({ C: 5, H: 11, N: 1, O: 2, S: 1 }), freeMass: 149.2124, sideChainPka: null, hydropathy: 1.9 }),
    F: Object.freeze({ name: "Phenylalanine", formula: Object.freeze({ C: 9, H: 11, N: 1, O: 2 }), freeMass: 165.19, sideChainPka: null, hydropathy: 2.8 }),
    P: Object.freeze({ name: "Proline", formula: Object.freeze({ C: 5, H: 9, N: 1, O: 2 }), freeMass: 115.131, sideChainPka: null, hydropathy: -1.6 }),
    S: Object.freeze({ name: "Serine", formula: Object.freeze({ C: 3, H: 7, N: 1, O: 3 }), freeMass: 105.093, sideChainPka: null, hydropathy: -0.8 }),
    T: Object.freeze({ name: "Threonine", formula: Object.freeze({ C: 4, H: 9, N: 1, O: 3 }), freeMass: 119.1197, sideChainPka: null, hydropathy: -0.7 }),
    W: Object.freeze({ name: "Tryptophan", formula: Object.freeze({ C: 11, H: 12, N: 2, O: 2 }), freeMass: 204.2262, sideChainPka: null, hydropathy: -0.9 }),
    Y: Object.freeze({ name: "Tyrosine", formula: Object.freeze({ C: 9, H: 11, N: 1, O: 3 }), freeMass: 181.1894, sideChainPka: 10.07, hydropathy: -1.3 }),
    V: Object.freeze({ name: "Valine", formula: Object.freeze({ C: 5, H: 11, N: 1, O: 2 }), freeMass: 117.1469, sideChainPka: null, hydropathy: 4.2 })
  });

  const CONCENTRATION_UNITS = Object.freeze({
    M: Object.freeze({ label: "M", toMolar: 1 }),
    mM: Object.freeze({ label: "mM", toMolar: 1e-3 }),
    uM: Object.freeze({ label: "µM", toMolar: 1e-6 }),
    nM: Object.freeze({ label: "nM", toMolar: 1e-9 })
  });

  const VOLUME_UNITS = Object.freeze({
    L: Object.freeze({ label: "L", toLiter: 1 }),
    mL: Object.freeze({ label: "mL", toLiter: 1e-3 }),
    uL: Object.freeze({ label: "µL", toLiter: 1e-6 })
  });

  const DILUTION_FIELDS = Object.freeze([
    Object.freeze({ key: "c1", input: "c1Input", unit: "c1Unit", kind: "concentration", symbol: "C₁" }),
    Object.freeze({ key: "v1", input: "v1Input", unit: "v1Unit", kind: "volume", symbol: "V₁" }),
    Object.freeze({ key: "c2", input: "c2Input", unit: "c2Unit", kind: "concentration", symbol: "C₂" }),
    Object.freeze({ key: "v2", input: "v2Input", unit: "v2Unit", kind: "volume", symbol: "V₂" })
  ]);

  const el = {};
  const state = {
    peptide: null,
    preparation: null,
    molarity: null,
    dilution: null
  };

  let scheduledCalculation = null;
  let toastTimer = null;
  let toastHideTimer = null;

  /* =======================================================
     Formatting helpers
     ======================================================= */

  function formatSignificant(value, significantDigits = 4) {
    if (!Number.isFinite(value)) {
      return "—";
    }
    if (value === 0) {
      return "0";
    }

    const absolute = Math.abs(value);
    if (absolute >= 1e12 || absolute < 1e-7) {
      const [mantissa, exponent] = value.toExponential(Math.max(0, significantDigits - 1)).split("e");
      return `${mantissa.replace(/\.?0+$/, "")} × 10^${Number(exponent)}`;
    }

    const decimalPlaces = Math.max(0, significantDigits - 1 - Math.floor(Math.log10(absolute)));
    let output = value.toFixed(Math.min(decimalPlaces, 10));
    if (output.includes(".")) {
      output = output.replace(/0+$/, "").replace(/\.$/, "");
    }
    return output;
  }

  function formatCharge(value) {
    if (!Number.isFinite(value)) {
      return "—";
    }
    if (Math.abs(value) < 0.005) {
      return "0.00";
    }
    return `${value > 0 ? "+" : "−"}${Math.abs(value).toFixed(2)}`;
  }

  function formatSigned(value, digits = 2) {
    if (!Number.isFinite(value)) {
      return "—";
    }
    if (Math.abs(value) < 0.5 * 10 ** -digits) {
      return (0).toFixed(digits);
    }
    return `${value > 0 ? "+" : "−"}${Math.abs(value).toFixed(digits)}`;
  }

  function formatInputValue(value) {
    if (!Number.isFinite(value)) {
      return "";
    }
    return Number(value.toPrecision(8)).toString();
  }

  function unitLabel(kind, unit) {
    if (kind === "concentration") {
      return CONCENTRATION_UNITS[unit]?.label ?? unit;
    }
    return VOLUME_UNITS[unit]?.label ?? unit;
  }

  function toBaseValue(value, kind, unit) {
    if (kind === "concentration") {
      return value * (CONCENTRATION_UNITS[unit]?.toMolar ?? 1);
    }
    return value * (VOLUME_UNITS[unit]?.toLiter ?? 1);
  }

  function fromBaseValue(value, kind, unit) {
    if (kind === "concentration") {
      return value / (CONCENTRATION_UNITS[unit]?.toMolar ?? 1);
    }
    return value / (VOLUME_UNITS[unit]?.toLiter ?? 1);
  }

  function pluralize(count, singular, plural = `${singular}s`) {
    return `${count} ${count === 1 ? singular : plural}`;
  }

  /* =======================================================
     Sequence parsing & peptide chemistry
     ======================================================= */

  function parseSequence(rawValue) {
    const cleaned = String(rawValue)
      .replace(/[\u200B-\u200D\uFEFF]/g, "")
      .replace(/[\s\d]/g, "")
      .toUpperCase();

    const invalidChars = Array.from(new Set(Array.from(cleaned).filter((character) => !AMINO_ACIDS[character])));

    if (!cleaned) {
      return {
        ok: false,
        code: "empty",
        cleaned,
        invalidChars: [],
        error: "Enter a peptide sequence containing at least one standard amino acid."
      };
    }

    if (invalidChars.length > 0) {
      const visible = invalidChars
        .slice(0, 6)
        .map((character) => `“${character}”`)
        .join(", ");
      const remainder = invalidChars.length > 6 ? ` and ${invalidChars.length - 6} more` : "";
      return {
        ok: false,
        code: "invalid",
        cleaned,
        invalidChars,
        error: `Unsupported character${invalidChars.length === 1 ? "" : "s"}: ${visible}${remainder}. Use the 20 standard one-letter codes: ACDEFGHIKLMNPQRSTVWY.`
      };
    }

    if (cleaned.length > MAX_SEQUENCE_LENGTH) {
      return {
        ok: false,
        code: "toolong",
        cleaned,
        invalidChars: [],
        error: `Sequence is too long. The limit is ${MAX_SEQUENCE_LENGTH.toLocaleString("en-US")} residues.`
      };
    }

    const residueCounts = Object.fromEntries(Object.keys(AMINO_ACIDS).map((residue) => [residue, 0]));
    const elementCounts = { C: 0, H: 0, N: 0, O: 0, S: 0 };

    for (const residue of cleaned) {
      residueCounts[residue] += 1;
      const formula = AMINO_ACIDS[residue].formula;
      for (const [element, count] of Object.entries(formula)) {
        elementCounts[element] += count;
      }
    }

    const peptideBonds = cleaned.length - 1;
    elementCounts.H -= peptideBonds * 2;
    elementCounts.O -= peptideBonds;

    const formulaText = ["C", "H", "N", "O", "S"]
      .filter((element) => elementCounts[element] > 0)
      .map((element) => `${element}${elementCounts[element] === 1 ? "" : elementCounts[element]}`)
      .join("");

    const formulaHtml = ["C", "H", "N", "O", "S"]
      .filter((element) => elementCounts[element] > 0)
      .map((element) => `${element}${elementCounts[element] === 1 ? "" : `<sub>${elementCounts[element]}</sub>`}`)
      .join("");

    return {
      ok: true,
      code: "ok",
      sequence: cleaned,
      cleaned,
      invalidChars: [],
      residueCounts,
      elementCounts,
      formulaText,
      formulaHtml
    };
  }

  function netChargeAtPh(residueCounts, pH) {
    let charge = 0;

    charge += 1 / (1 + 10 ** (pH - N_TERM_PKA));
    charge -= 1 / (1 + 10 ** (C_TERM_PKA - pH));

    const positiveSideChains = ["K", "R", "H"];
    const negativeSideChains = ["D", "E", "C", "Y"];

    for (const residue of positiveSideChains) {
      const pKa = AMINO_ACIDS[residue].sideChainPka;
      const count = residueCounts[residue] ?? 0;
      if (pKa !== null && count > 0) {
        charge += count / (1 + 10 ** (pH - pKa));
      }
    }

    for (const residue of negativeSideChains) {
      const pKa = AMINO_ACIDS[residue].sideChainPka;
      const count = residueCounts[residue] ?? 0;
      if (pKa !== null && count > 0) {
        charge -= count / (1 + 10 ** (pKa - pH));
      }
    }

    return charge;
  }

  function estimateIsoelectricPoint(residueCounts) {
    // Net charge decreases monotonically with pH, so bisection is stable.
    let low = 0;
    let high = 14;

    for (let iteration = 0; iteration < 90; iteration += 1) {
      const midpoint = (low + high) / 2;
      if (netChargeAtPh(residueCounts, midpoint) > 0) {
        low = midpoint;
      } else {
        high = midpoint;
      }
    }

    return (low + high) / 2;
  }

  function buildHandlingGuidance(analysis) {
    const { netCharge, hydrophobicFraction, gravy, residueCounts } = analysis;
    let title;
    let copy;

    if (netCharge >= 2) {
      title = "Basic peptide";
      copy = "Start with sterile water. If solubility is limited, screen 10–50 mM acetic acid or 0.1% TFA, then dilute into assay buffer. Avoid high-salt neutral buffers until the stock is clear.";
    } else if (netCharge <= -2) {
      title = "Acidic peptide";
      copy = "Start with sterile water or 20–50 mM ammonium bicarbonate (pH ≈ 7.8). For stubborn material, a dilute ammonium hydroxide solution may help. Avoid strongly acidic stock buffers.";
    } else if (hydrophobicFraction >= 0.4 || gravy >= 0.5) {
      title = "Hydrophobic-rich peptide";
      copy = "Consider DMSO, DMF, or 30–50% acetic acid for the stock, then dilute into aqueous buffer. Keep the final organic solvent at or below 5–10% for most assays.";
    } else {
      title = "Neutral / hydrophilic peptide";
      copy = "Sterile water or PBS (pH 7.4) is a reasonable starting point. If aggregation appears, screen 10–20% acetonitrile or a low concentration of non-ionic detergent.";
    }

    if (residueCounts.C > 0) {
      copy += " Contains Cys: use degassed buffers under inert gas and consider TCEP or DTT to limit oxidation.";
    }

    const tags = [
      `Net ${formatCharge(netCharge)} at pH 7.4`,
      `GRAVY ${formatSigned(gravy, 2)}`
    ];

    if (hydrophobicFraction >= 0.4) {
      tags.push("Hydrophobic-rich");
    }
    if (residueCounts.C > 0) {
      tags.push("Cys present");
    }
    if ((residueCounts.R ?? 0) + (residueCounts.K ?? 0) >= 3) {
      tags.push("Cationic cluster");
    }

    return { title, copy, tags };
  }

  function estimateCharacter(netCharge, hydrophobicFraction, gravy) {
    if (netCharge >= 2) {
      return "Basic";
    }
    if (netCharge <= -2) {
      return "Acidic";
    }
    if (hydrophobicFraction >= 0.4 || gravy >= 0.5) {
      return "Hydrophobic-rich";
    }
    if (Math.abs(netCharge) < 0.5) {
      return "Near-neutral";
    }
    return "Mixed";
  }

  function buildPeptideAnalysis(parsed) {
    const { sequence, residueCounts } = parsed;
    const residueCount = sequence.length;

    const freeMassSum = Array.from(sequence).reduce((sum, residue) => sum + AMINO_ACIDS[residue].freeMass, 0);
    const averageMw = freeMassSum - (residueCount - 1) * WATER_MASS;
    const isoelectricPoint = estimateIsoelectricPoint(residueCounts);
    const netCharge = netChargeAtPh(residueCounts, 7.4);

    const hydropathySum = Array.from(sequence).reduce((sum, residue) => sum + AMINO_ACIDS[residue].hydropathy, 0);
    const gravy = hydropathySum / residueCount;
    const hydrophobicCount = Array.from(sequence).filter((residue) => AMINO_ACIDS[residue].hydropathy > 0).length;
    const hydrophobicFraction = hydrophobicCount / residueCount;

    const analysis = {
      sequence,
      residueCounts,
      residueCount,
      formulaText: parsed.formulaText,
      formulaHtml: parsed.formulaHtml,
      freeMassSum,
      averageMw,
      isoelectricPoint,
      netCharge,
      gravy,
      hydrophobicCount,
      hydrophobicFraction,
      cysCount: residueCounts.C ?? 0,
      character: estimateCharacter(netCharge, hydrophobicFraction, gravy)
    };

    analysis.handling = buildHandlingGuidance(analysis);
    return analysis;
  }

  /* =======================================================
     Generic parsing / validation helpers
     ======================================================= */

  function readPositiveNumber(input, label) {
    const raw = input.value.trim();

    if (raw === "") {
      return { ok: false, code: "empty", message: `Enter ${label}.` };
    }

    const value = Number(raw);
    if (!Number.isFinite(value) || value <= 0) {
      return {
        ok: false,
        code: "invalid",
        message: `The ${label.replace(/^the /, "")} must be a number greater than zero.`
      };
    }

    return { ok: true, value };
  }

  function setInputInvalid(input, isInvalid) {
    input.classList.toggle("is-invalid", isInvalid);
    if (isInvalid) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
  }

  function setError(node, message) {
    node.textContent = message || "";
    node.hidden = !message;
  }

  function inputsAreBlank(inputs) {
    return inputs.every((input) => input.value.trim() === "");
  }

  /* =======================================================
     Peptide result rendering
     ======================================================= */

  function clearPeptideResults() {
    el.resultsEmpty.hidden = false;
    el.resultsContent.hidden = true;
    el.resultSummary.textContent = "";
    state.peptide = null;
    updateCopyAvailability();
  }

  function renderPeptideResults(analysis) {
    el.resultsEmpty.hidden = true;
    el.resultsContent.hidden = false;

    el.resultSequence.textContent = analysis.sequence;
    el.resultResidues.textContent = String(analysis.residueCount);
    el.resultAverageMw.textContent = analysis.averageMw.toFixed(2);
    el.resultPI.textContent = analysis.isoelectricPoint.toFixed(2);
    el.resultCharge.textContent = formatCharge(analysis.netCharge);
    el.resultFormula.innerHTML = analysis.formulaHtml;
    el.resultGravy.textContent = formatSigned(analysis.gravy, 2);
    el.resultHydrophobic.textContent = `${(analysis.hydrophobicFraction * 100).toFixed(1)}% (${analysis.hydrophobicCount}/${analysis.residueCount})`;
    el.resultClass.textContent = analysis.character;
    el.resultHandlingTitle.textContent = analysis.handling.title;
    el.resultHandling.textContent = analysis.handling.copy;

    el.resultCharge.classList.remove("charge-positive", "charge-negative");
    if (analysis.netCharge > 0.005) {
      el.resultCharge.classList.add("charge-positive");
    } else if (analysis.netCharge < -0.005) {
      el.resultCharge.classList.add("charge-negative");
    }

    const tagElements = analysis.handling.tags.map((tag) => {
      const span = document.createElement("span");
      span.className = "tag";
      span.textContent = tag;
      return span;
    });
    el.resultTags.replaceChildren(...tagElements);

    el.resultSummary.textContent = `Analysis complete. ${pluralize(analysis.residueCount, "residue")}, average molecular weight ${analysis.averageMw.toFixed(2)} daltons, estimated pI ${analysis.isoelectricPoint.toFixed(2)}, net charge ${formatCharge(analysis.netCharge)} at pH 7.4.`;

    updateCopyAvailability();
  }

  function updateSequenceCount(parsed) {
    if (parsed.ok) {
      el.sequenceCount.textContent = pluralize(parsed.sequence.length, "residue");
    } else if (!parsed.cleaned) {
      el.sequenceCount.textContent = "0 residues";
    } else {
      el.sequenceCount.textContent = "Check input";
    }
  }

  /* =======================================================
     Preparation calculations
     ======================================================= */

  function clearStockOutputs() {
    el.stockMgMl.textContent = "—";
    el.stockMm.textContent = "—";
  }

  function clearWorkingOutputs() {
    el.stockVolume.textContent = "—";
    el.diluentVolume.textContent = "—";
    el.dilutionBarStock.style.width = "0%";
    state.preparation = null;
  }

  function clearPreparationOutputs() {
    clearStockOutputs();
    clearWorkingOutputs();
  }

  function updatePreparation(peptide, announce = false) {
    const fields = [el.massInput, el.solventInput, el.targetConcInput, el.targetVolumeInput];
    fields.forEach((input) => setInputInvalid(input, false));
    setError(el.prepError, "");

    if (!peptide) {
      clearPreparationOutputs();
      el.prepMw.textContent = "—";
      return;
    }

    el.prepMw.textContent = peptide.averageMw.toFixed(2);

    if (inputsAreBlank(fields)) {
      clearPreparationOutputs();
      return;
    }

    const mass = readPositiveNumber(el.massInput, "the lyophilized mass in milligrams");
    const solvent = readPositiveNumber(el.solventInput, "the solvent volume in milliliters");
    const targetConcentration = readPositiveNumber(el.targetConcInput, "the working concentration");
    const targetVolume = readPositiveNumber(el.targetVolumeInput, "the final volume in microliters");

    const validations = [
      { input: el.massInput, result: mass },
      { input: el.solventInput, result: solvent },
      { input: el.targetConcInput, result: targetConcentration },
      { input: el.targetVolumeInput, result: targetVolume }
    ];

    validations.forEach(({ input, result }) => setInputInvalid(input, !result.ok));
    const firstFailure = validations.find(({ result }) => !result.ok);

    if (mass.ok && solvent.ok) {
      const stockMgPerMl = mass.value / solvent.value;
      const stockMm = (stockMgPerMl / peptide.averageMw) * 1000;

      if (!Number.isFinite(stockMgPerMl) || stockMgPerMl <= 0 || !Number.isFinite(stockMm)) {
        setError(el.prepError, "These values produce an out-of-range stock concentration. Check the mass and solvent volume.");
        clearPreparationOutputs();
        return;
      }

      el.stockMgMl.textContent = formatSignificant(stockMgPerMl, 4);
      el.stockMm.textContent = formatSignificant(stockMm, 4);
    } else {
      clearStockOutputs();
    }

    if (firstFailure) {
      setError(el.prepError, firstFailure.result.message);
      clearWorkingOutputs();
      return;
    }

    const stockMgPerMl = mass.value / solvent.value;
    const stockMm = (stockMgPerMl / peptide.averageMw) * 1000;

    const targetUnit = el.targetConcUnit.value;
    const targetMgPerMl = targetUnit === "mgmL"
      ? targetConcentration.value
      : (targetConcentration.value * peptide.averageMw) / 1e6;

    const totalVolumeUl = targetVolume.value;
    const stockVolumeUl = (targetMgPerMl * totalVolumeUl) / stockMgPerMl;

    if (!Number.isFinite(targetMgPerMl) || !Number.isFinite(stockVolumeUl)) {
      setError(el.prepError, "These values are outside the supported calculation range. Check the concentration and volumes.");
      clearWorkingOutputs();
      return;
    }

    if (stockVolumeUl > totalVolumeUl + 1e-9) {
      setError(
        el.prepError,
        "The requested working concentration is higher than the stock concentration. Prepare a more concentrated stock or choose a lower working concentration."
      );
      clearWorkingOutputs();
      return;
    }

    const diluentVolumeUl = totalVolumeUl - stockVolumeUl;

    el.stockVolume.textContent = formatSignificant(stockVolumeUl, 4);
    el.diluentVolume.textContent = formatSignificant(diluentVolumeUl, 4);

    const stockPercentage = Math.min(100, Math.max(0, (stockVolumeUl / totalVolumeUl) * 100));
    el.dilutionBarStock.style.width = `${stockPercentage.toFixed(2)}%`;

    state.preparation = {
      massMg: mass.value,
      solventMl: solvent.value,
      stockMgPerMl,
      stockMm,
      targetConcentration: targetConcentration.value,
      targetUnit,
      targetUnitLabel: targetUnit === "mgmL" ? "mg/mL" : "µM",
      targetMgPerMl,
      totalVolumeUl,
      stockVolumeUl,
      diluentVolumeUl
    };

    if (announce) {
      el.prepStatus.textContent = `Stock concentration ${formatSignificant(stockMgPerMl, 4)} milligrams per milliliter, ${formatSignificant(stockMm, 4)} millimolar. Add ${formatSignificant(stockVolumeUl, 4)} microliters of stock to ${formatSignificant(diluentVolumeUl, 4)} microliters of diluent.`;
    }
  }

  /* =======================================================
     Molarity calculations
     ======================================================= */

  function clearMolarityResult(message = "Enter molecular weight, concentration, and volume.") {
    el.molarityMass.textContent = "—";
    el.molarityBreakdown.textContent = message;
    el.molarityMassResult.classList.remove("is-invalid");
    state.molarity = null;
  }

  function updateMolarity() {
    const fields = [el.molarityMw, el.molarityConc, el.molarityVolume];
    fields.forEach((input) => setInputInvalid(input, false));
    setError(el.molarityError, "");

    if (inputsAreBlank(fields)) {
      clearMolarityResult();
      return;
    }

    const molecularWeight = readPositiveNumber(el.molarityMw, "the molecular weight in grams per mole");
    const concentration = readPositiveNumber(el.molarityConc, "the target concentration");
    const volume = readPositiveNumber(el.molarityVolume, "the final volume");

    const validations = [
      { input: el.molarityMw, result: molecularWeight },
      { input: el.molarityConc, result: concentration },
      { input: el.molarityVolume, result: volume }
    ];

    validations.forEach(({ input, result }) => setInputInvalid(input, !result.ok));
    const firstFailure = validations.find(({ result }) => !result.ok);

    if (firstFailure) {
      setError(el.molarityError, firstFailure.result.message);
      clearMolarityResult("Correct the highlighted fields to calculate the required mass.");
      el.molarityMassResult.classList.add("is-invalid");
      return;
    }

    const concentrationM = toBaseValue(concentration.value, "concentration", el.molarityConcUnit.value);
    const volumeL = toBaseValue(volume.value, "volume", el.molarityVolumeUnit.value);
    const massG = concentrationM * volumeL * molecularWeight.value;

    if (!Number.isFinite(massG) || massG <= 0) {
      setError(el.molarityError, "These values do not produce a valid mass. Check the units and inputs.");
      clearMolarityResult("Check the values and units.");
      el.molarityMassResult.classList.add("is-invalid");
      return;
    }

    let mainMass;
    if (massG >= 1) {
      mainMass = `${formatSignificant(massG, 4)} g`;
    } else if (massG >= 1e-3) {
      mainMass = `${formatSignificant(massG * 1000, 4)} mg`;
    } else {
      mainMass = `${formatSignificant(massG * 1e6, 4)} µg`;
    }

    el.molarityMass.textContent = mainMass;
    el.molarityBreakdown.textContent = `${formatSignificant(massG, 4)} g · ${formatSignificant(massG * 1000, 4)} mg · ${formatSignificant(massG * 1e6, 4)} µg`;
    el.molarityMassResult.classList.remove("is-invalid");

    state.molarity = {
      molecularWeight: molecularWeight.value,
      concentration: concentration.value,
      concentrationUnit: el.molarityConcUnit.value,
      concentrationUnitLabel: CONCENTRATION_UNITS[el.molarityConcUnit.value].label,
      volume: volume.value,
      volumeUnit: el.molarityVolumeUnit.value,
      volumeUnitLabel: VOLUME_UNITS[el.molarityVolumeUnit.value].label,
      massG,
      mainMass
    };
  }

  /* =======================================================
     C1V1 = C2V2 calculations
     ======================================================= */

  function dilutionField(key) {
    return DILUTION_FIELDS.find((field) => field.key === key);
  }

  function configureDilutionTarget() {
    const targetKey = el.dilutionSolveFor.value;

    for (const field of DILUTION_FIELDS) {
      const input = el[field.input];
      const term = input.closest(".dilution-term");
      const isTarget = field.key === targetKey;

      if (term) {
        term.classList.toggle("is-target", isTarget);
      }

      input.disabled = isTarget;
      input.placeholder = isTarget ? "Solved" : "";

      if (isTarget) {
        input.value = "";
        setInputInvalid(input, false);
      }
    }
  }

  function clearDilutionResult(message = "Fill the three known terms to solve the selected variable.") {
    el.dilutionResultValue.textContent = "—";
    el.dilutionFactor.textContent = "—";
    el.dilutionEquation.textContent = "C₁V₁ = C₂V₂";
    el.dilutionHint.textContent = message;
    state.dilution = null;
  }

  function updateDilution() {
    const targetKey = el.dilutionSolveFor.value;
    const targetField = dilutionField(targetKey);
    const targetInput = el[targetField.input];
    const targetUnitSelect = el[targetField.unit];

    targetInput.value = "";
    setInputInvalid(targetInput, false);

    for (const field of DILUTION_FIELDS) {
      if (field.key !== targetKey) {
        setInputInvalid(el[field.input], false);
      }
    }
    setError(el.dilutionError, "");

    const knownFields = DILUTION_FIELDS.filter((field) => field.key !== targetKey);
    const knownInputs = knownFields.map((field) => el[field.input]);

    if (inputsAreBlank(knownInputs)) {
      el.dilutionResultLabel.textContent = targetField.symbol;
      clearDilutionResult("Fill the three known terms to solve the selected variable.");
      return;
    }

    const readings = knownFields.map((field) => ({
      field,
      input: el[field.input],
      unitSelect: el[field.unit],
      result: readPositiveNumber(el[field.input], `the ${field.symbol} value`)
    }));

    readings.forEach(({ input, result }) => setInputInvalid(input, !result.ok));
    const firstFailure = readings.find(({ result }) => !result.ok);

    if (firstFailure) {
      setError(el.dilutionError, firstFailure.result.message);
      el.dilutionResultLabel.textContent = targetField.symbol;
      clearDilutionResult("Correct the highlighted terms to continue.");
      return;
    }

    const baseValues = {};
    for (const reading of readings) {
      baseValues[reading.field.key] = toBaseValue(
        reading.result.value,
        reading.field.kind,
        reading.unitSelect.value
      );
    }

    let solvedBaseValue;
    switch (targetKey) {
      case "c1":
        solvedBaseValue = (baseValues.c2 * baseValues.v2) / baseValues.v1;
        break;
      case "v1":
        solvedBaseValue = (baseValues.c2 * baseValues.v2) / baseValues.c1;
        break;
      case "c2":
        solvedBaseValue = (baseValues.c1 * baseValues.v1) / baseValues.v2;
        break;
      case "v2":
      default:
        solvedBaseValue = (baseValues.c1 * baseValues.v1) / baseValues.c2;
        break;
    }

    const solvedDisplayValue = fromBaseValue(solvedBaseValue, targetField.kind, targetUnitSelect.value);

    if (!Number.isFinite(solvedDisplayValue) || solvedDisplayValue <= 0) {
      setError(el.dilutionError, "These terms do not produce a valid result. Check the values and units.");
      clearDilutionResult("Check the values and units.");
      return;
    }

    targetInput.value = formatInputValue(solvedDisplayValue);
    el.dilutionResultLabel.textContent = targetField.symbol;
    el.dilutionResultValue.textContent = `${formatSignificant(solvedDisplayValue, 5)} ${unitLabel(targetField.kind, targetUnitSelect.value)}`;

    const displayedValues = {};
    for (const reading of readings) {
      displayedValues[reading.field.key] = `${formatSignificant(reading.result.value, 4)} ${unitLabel(reading.field.kind, reading.unitSelect.value)}`;
    }
    displayedValues[targetKey] = `${formatSignificant(solvedDisplayValue, 4)} ${unitLabel(targetField.kind, targetUnitSelect.value)}`;

    const equation = `${displayedValues.c1} × ${displayedValues.v1} = ${displayedValues.c2} × ${displayedValues.v2}`;
    el.dilutionEquation.textContent = equation;

    const dilutionRatio = baseValues.c1 / baseValues.c2;
    if (Number.isFinite(dilutionRatio) && dilutionRatio > 0) {
      if (dilutionRatio >= 1) {
        el.dilutionFactor.textContent = `${formatSignificant(dilutionRatio, 3)}× dilution`;
      } else {
        el.dilutionFactor.textContent = `${formatSignificant(1 / dilutionRatio, 3)}× concentration`;
      }
    } else {
      el.dilutionFactor.textContent = "—";
    }

    const knownSymbols = knownFields.map((field) => field.symbol).join(", ");
    el.dilutionHint.textContent = `Solved ${targetField.symbol} from ${knownSymbols}.`;

    state.dilution = {
      solvedFor: targetField.symbol,
      solvedValue: solvedDisplayValue,
      solvedUnit: unitLabel(targetField.kind, targetUnitSelect.value),
      equation,
      dilutionFactor: el.dilutionFactor.textContent
    };
  }

  /* =======================================================
     Orchestration
     ======================================================= */

  function updateCopyAvailability() {
    const available = Boolean(state.peptide);
    el.copyReportBtn.disabled = !available;
    el.copyReportBtn.title = available
      ? "Copy all current results as a plain-text report"
      : "Analyze a valid peptide sequence to copy a report";
  }

  function calculateAll({ announce = false } = {}) {
    const parsed = parseSequence(el.sequenceInput.value);
    updateSequenceCount(parsed);

    let peptide = null;

    if (parsed.ok) {
      setError(el.sequenceError, "");
      setInputInvalid(el.sequenceInput, false);
      peptide = buildPeptideAnalysis(parsed);
      state.peptide = peptide;
      renderPeptideResults(peptide);
    } else {
      state.peptide = null;
      clearPeptideResults();

      const shouldShowError = !(parsed.code === "empty" && el.sequenceInput.value.trim() === "");
      setError(el.sequenceError, shouldShowError ? parsed.error : "");
      setInputInvalid(el.sequenceInput, shouldShowError);
    }

    updatePreparation(peptide, announce);
    updateMolarity();
    updateDilution();
    updateCopyAvailability();
  }

  function scheduleCalculation() {
    window.clearTimeout(scheduledCalculation);
    scheduledCalculation = window.setTimeout(() => {
      calculateAll({ announce: false });
    }, 160);
  }

  /* =======================================================
     Report, clipboard & toast
     ======================================================= */

  function buildReport() {
    const peptide = state.peptide;
    if (!peptide) {
      return "";
    }

    const generated = new Date().toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short"
    });

    const lines = [
      "PEPTIDE & SOLUTION CALCULATOR — CALCULATION REPORT",
      `Version: ${APP_VERSION}`,
      `Tool: ${TOOL_URL}`,
      `Generated: ${generated}`,
      `Publisher: DCHEMI — ${BRAND_URL}`,
      "",
      "PEPTIDE PROPERTIES",
      `Sequence: ${peptide.sequence}`,
      `Residues: ${peptide.residueCount}`,
      `Molecular formula: ${peptide.formulaText}`,
      `Average molecular weight: ${peptide.averageMw.toFixed(2)} Da`,
      `Estimated pI: ${peptide.isoelectricPoint.toFixed(2)}`,
      `Net charge at pH 7.4: ${formatCharge(peptide.netCharge)}`,
      `GRAVY (Kyte–Doolittle): ${formatSigned(peptide.gravy, 2)}`,
      `Hydrophobic residues: ${(peptide.hydrophobicFraction * 100).toFixed(1)}% (${peptide.hydrophobicCount}/${peptide.residueCount})`,
      `Estimated character: ${peptide.character}`,
      `Suggested handling and solubility: ${peptide.handling.title} — ${peptide.handling.copy}`,
      `Flags: ${peptide.handling.tags.join("; ")}`
    ];

    lines.push("", "RECONSTITUTION & WORKING DILUTION");
    if (state.preparation) {
      const prep = state.preparation;
      lines.push(
        `Lyophilized mass: ${formatSignificant(prep.massMg, 5)} mg`,
        `Solvent volume: ${formatSignificant(prep.solventMl, 5)} mL`,
        `Stock concentration: ${formatSignificant(prep.stockMgPerMl, 5)} mg/mL (${formatSignificant(prep.stockMm, 5)} mM)`,
        `Working concentration: ${formatSignificant(prep.targetConcentration, 5)} ${prep.targetUnitLabel}`,
        `Final volume: ${formatSignificant(prep.totalVolumeUl, 5)} µL`,
        `Stock volume required: ${formatSignificant(prep.stockVolumeUl, 5)} µL`,
        `Diluent volume required: ${formatSignificant(prep.diluentVolumeUl, 5)} µL`
      );
    } else {
      lines.push("Not calculated. Complete the sample preparation inputs.");
    }

    lines.push("", "MOLARITY");
    if (state.molarity) {
      const molarity = state.molarity;
      lines.push(
        `Molecular weight: ${formatSignificant(molarity.molecularWeight, 5)} g/mol`,
        `Target concentration: ${formatSignificant(molarity.concentration, 5)} ${molarity.concentrationUnitLabel}`,
        `Final volume: ${formatSignificant(molarity.volume, 5)} ${molarity.volumeUnitLabel}`,
        `Required mass: ${molarity.mainMass}`,
        `Mass breakdown: ${formatSignificant(molarity.massG, 4)} g; ${formatSignificant(molarity.massG * 1000, 4)} mg; ${formatSignificant(molarity.massG * 1e6, 4)} µg`
      );
    } else {
      lines.push("Not calculated. Complete the molarity inputs.");
    }

    lines.push("", "C1V1 = C2V2 DILUTION");
    if (state.dilution) {
      const dilution = state.dilution;
      lines.push(
        `Solved for: ${dilution.solvedFor} = ${formatSignificant(dilution.solvedValue, 6)} ${dilution.solvedUnit}`,
        `Equation: ${dilution.equation}`,
        `Factor: ${dilution.dilutionFactor}`
      );
    } else {
      lines.push("Not calculated. Complete the dilution terms.");
    }

    lines.push(
      "",
      "NOTES",
      "For Research Use Only (RUO). Not for human or veterinary use.",
      "Average molecular weight and pI are estimates. Confirm critical values against a validated analytical method.",
      "No sequence or calculation data was uploaded; this report was generated locally in the browser.",
      "The calculator models unmodified linear peptides built from the 20 standard amino acids.",
      `Cite as: DCHEMI. Peptide & Solution Calculator, version ${APP_VERSION}. ${TOOL_URL} (accessed ${new Date().toISOString().slice(0, 10)}).`,
      "Maintained & Supported by DCHEMI — https://dchemi.com"
    );

    return lines.join("\n");
  }

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch {
        // Fall through to the legacy copy path when clipboard permission is denied.
      }
    }

    const previousFocus = document.activeElement;
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.setAttribute("aria-hidden", "true");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } finally {
      textarea.remove();
      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus({ preventScroll: true });
      }
    }

    if (!copied) {
      throw new Error("Clipboard copy was not available.");
    }
  }

  async function handleCopyReport() {
    calculateAll({ announce: false });
    const report = buildReport();

    if (!report) {
      showToast("Analyze a valid peptide before copying a report.");
      return;
    }

    try {
      await copyTextToClipboard(report);
      showToast("Full report copied to clipboard.");
    } catch {
      showToast("Copy failed. Select the results and copy them manually.");
    }
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    window.clearTimeout(toastHideTimer);
    el.toastText.textContent = message;
    el.toast.hidden = false;

    window.requestAnimationFrame(() => {
      el.toast.classList.add("is-visible");
    });

    toastTimer = window.setTimeout(() => {
      el.toast.classList.remove("is-visible");
      toastHideTimer = window.setTimeout(() => {
        el.toast.hidden = true;
      }, 200);
    }, 2800);
  }

  /* =======================================================
     Reset
     ======================================================= */

  function resetAll() {
    window.clearTimeout(scheduledCalculation);
    scheduledCalculation = null;

    el.sequenceInput.value = "";
    el.massInput.value = "";
    el.solventInput.value = "";
    el.targetConcInput.value = "";
    el.targetVolumeInput.value = "";
    el.targetConcUnit.value = "uM";

    el.molarityMw.value = "";
    el.molarityConc.value = "";
    el.molarityConcUnit.value = "uM";
    el.molarityVolume.value = "";
    el.molarityVolumeUnit.value = "mL";

    el.dilutionSolveFor.value = "v2";
    el.c1Input.value = "";
    el.c1Unit.value = "mM";
    el.v1Input.value = "";
    el.v1Unit.value = "mL";
    el.c2Input.value = "";
    el.c2Unit.value = "mM";
    el.v2Input.value = "";
    el.v2Unit.value = "mL";
    configureDilutionTarget();

    [el.sequenceInput, el.massInput, el.solventInput, el.targetConcInput, el.targetVolumeInput, el.molarityMw, el.molarityConc, el.molarityVolume, el.c1Input, el.v1Input, el.c2Input, el.v2Input]
      .forEach((input) => setInputInvalid(input, false));

    setError(el.sequenceError, "");
    setError(el.prepError, "");
    setError(el.molarityError, "");
    setError(el.dilutionError, "");

    state.peptide = null;
    state.preparation = null;
    state.molarity = null;
    state.dilution = null;

    el.sequenceCount.textContent = "0 residues";
    el.resultSummary.textContent = "";
    el.prepStatus.textContent = "";
    el.prepMw.textContent = "—";
    el.stockMgMl.textContent = "—";
    el.stockMm.textContent = "—";
    el.stockVolume.textContent = "—";
    el.diluentVolume.textContent = "—";
    el.dilutionBarStock.style.width = "0%";
    el.resultsEmpty.hidden = false;
    el.resultsContent.hidden = true;
    el.molarityMass.textContent = "—";
    el.molarityBreakdown.textContent = "Enter molecular weight, concentration, and volume.";
    el.molarityMassResult.classList.remove("is-invalid");
    el.dilutionResultLabel.textContent = "V₂";
    clearDilutionResult("Fill the three known terms to solve the selected variable.");
    updateCopyAvailability();

    el.sequenceInput.focus();
    showToast("Calculator reset. All fields are clear.");
  }

  /* =======================================================
     Events & initialization
     ======================================================= */

  function cacheElements() {
    const ids = [
      "sequenceInput",
      "sequenceCount",
      "sequenceError",
      "peptideForm",
      "analyzeBtn",
      "resetBtn",
      "copyReportBtn",
      "resultsEmpty",
      "resultsContent",
      "resultSummary",
      "resultSequence",
      "resultResidues",
      "resultAverageMw",
      "resultPI",
      "resultCharge",
      "resultFormula",
      "resultGravy",
      "resultHydrophobic",
      "resultClass",
      "resultHandlingTitle",
      "resultHandling",
      "resultTags",
      "massInput",
      "solventInput",
      "targetConcInput",
      "targetConcUnit",
      "targetVolumeInput",
      "prepError",
      "stockMgMl",
      "stockMm",
      "stockVolume",
      "diluentVolume",
      "dilutionBarStock",
      "prepMw",
      "prepStatus",
      "molarityMw",
      "molarityConc",
      "molarityConcUnit",
      "molarityVolume",
      "molarityVolumeUnit",
      "molarityError",
      "molarityMass",
      "molarityBreakdown",
      "dilutionSolveFor",
      "c1Input",
      "c1Unit",
      "v1Input",
      "v1Unit",
      "c2Input",
      "c2Unit",
      "v2Input",
      "v2Unit",
      "dilutionError",
      "dilutionResultLabel",
      "dilutionResultValue",
      "dilutionFactor",
      "dilutionEquation",
      "dilutionHint",
      "toast",
      "toastText",
      "copyrightYear"
    ];

    for (const id of ids) {
      el[id] = document.getElementById(id);
    }

    el.molarityMassResult = document.querySelector(".mass-result");
    el.exampleButtons = document.querySelectorAll(".example-button");
  }

  function bindEvents() {
    el.sequenceInput.addEventListener("input", scheduleCalculation);

    el.peptideForm.addEventListener("submit", (event) => {
      event.preventDefault();
      window.clearTimeout(scheduledCalculation);
      calculateAll({ announce: true });
      showToast(state.peptide ? "Analysis complete." : "Check the sequence to continue.");
    });

    el.exampleButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const sequence = button.dataset.sequence ?? "";
        const name = button.dataset.name ?? "example";
        window.clearTimeout(scheduledCalculation);
        el.sequenceInput.value = sequence;
        calculateAll({ announce: true });
        showToast(`${name} loaded.`);
      });
    });

    el.resetBtn.addEventListener("click", resetAll);
    el.copyReportBtn.addEventListener("click", handleCopyReport);

    [el.massInput, el.solventInput, el.targetConcInput, el.targetVolumeInput].forEach((input) => {
      input.addEventListener("input", scheduleCalculation);
    });
    el.targetConcUnit.addEventListener("change", scheduleCalculation);

    [el.molarityMw, el.molarityConc, el.molarityVolume].forEach((input) => {
      input.addEventListener("input", scheduleCalculation);
    });
    [el.molarityConcUnit, el.molarityVolumeUnit].forEach((select) => {
      select.addEventListener("change", scheduleCalculation);
    });

    el.dilutionSolveFor.addEventListener("change", () => {
      configureDilutionTarget();
      calculateAll({ announce: false });
    });

    for (const field of DILUTION_FIELDS) {
      el[field.input].addEventListener("input", scheduleCalculation);
      el[field.unit].addEventListener("change", scheduleCalculation);
    }

    el.copyrightYear.textContent = String(new Date().getFullYear());
  }

  function init() {
    cacheElements();
    configureDilutionTarget();
    bindEvents();
    document.documentElement.dataset.toolVersion = APP_VERSION;
    calculateAll({ announce: false });
  }

  init();
})();
