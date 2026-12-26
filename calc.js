'use strict';

(function (root) {
  const USPS_DIM_THRESHOLD_CU_IN = 1728;
  const FLAT_RATE_MAX_LB = 70;

  // Official USPS Priority Mail Flat Rate domestic containers (2026 Notice 123).
  // Rigid boxes use exact interior dimensions (inches); Padded Envelope uses
  // outer dimensions with an approximate 1.5" gusset/flap-closure check.
  const FLAT_RATE_CONTAINERS = Object.freeze([
    Object.freeze({
      id: 'small-box',
      name: 'Small Flat Rate Box',
      shortName: 'Small Box',
      dims: [8.625, 5.375, 1.625],
      dimLabel: '8-5/8" × 5-3/8" × 1-5/8"',
      kind: 'rigid',
      retailPrice: 14.65,
      commercialPrice: 12.95
    }),
    Object.freeze({
      id: 'padded-env',
      name: 'Padded Flat Rate Envelope',
      shortName: 'Padded Env.',
      dims: [12.5, 9.5, 1.5],
      dimLabel: '12-1/2" × 9-1/2" (soft, ~1.5" max)',
      kind: 'envelope',
      retailPrice: 15.00,
      commercialPrice: null
    }),
    Object.freeze({
      id: 'medium-top',
      name: 'Medium Flat Rate Box (Top-Load)',
      shortName: 'Medium Top',
      dims: [11, 8.5, 5.5],
      dimLabel: '11" × 8-1/2" × 5-1/2"',
      kind: 'rigid',
      retailPrice: 25.80,
      commercialPrice: 22.02
    }),
    Object.freeze({
      id: 'medium-side',
      name: 'Medium Flat Rate Box (Side-Load)',
      shortName: 'Medium Side',
      dims: [13.625, 11.875, 3.375],
      dimLabel: '13-5/8" × 11-7/8" × 3-3/8"',
      kind: 'rigid',
      retailPrice: 25.80,
      commercialPrice: 22.02
    }),
    Object.freeze({
      id: 'large-box',
      name: 'Large Flat Rate Box',
      shortName: 'Large Box',
      dims: [12, 11.75, 5.5],
      dimLabel: '12" × 11-3/4" × 5-1/2"',
      kind: 'rigid',
      retailPrice: 36.10,
      commercialPrice: 32.75
    })
  ]);

  function toPositive(val) {
    const n = Number(val);
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  function toNonNegative(val) {
    if (val === '' || val === null || val === undefined) return null;
    const n = Number(val);
    return Number.isFinite(n) && n >= 0 ? n : null;
  }

  function checkContainerFit(itemSortedDesc, weightLb, container) {
    const overWeight = weightLb !== null && weightLb > FLAT_RATE_MAX_LB;
    const [iL, iW, iH] = itemSortedDesc;
    const boxSorted = [...container.dims].sort((a, b) => b - a);

    if (container.kind === 'envelope') {
      // Soft mailer: item thickness consumes width/length gusset when flaps fold shut.
      const maxThickness = 1.5;
      const effL = iL + iH;
      const effW = iW + iH;
      const dL = 12.25 - effL;
      const dW = 9.25 - effW;
      const dH = maxThickness - iH;
      const minClearance = Math.min(dL, dW, dH);
      const fitsDims = minClearance >= 0;
      return {
        ...container,
        fits: fitsDims && !overWeight,
        fitsDims,
        overWeight,
        minClearance: Number(minClearance.toFixed(3)),
        overBy: fitsDims ? 0 : Number(Math.abs(minClearance).toFixed(2)),
        approx: true
      };
    }

    const deltas = [
      boxSorted[0] - iL,
      boxSorted[1] - iW,
      boxSorted[2] - iH
    ];
    const minClearance = Math.min(...deltas);
    const fitsDims = minClearance >= 0;
    return {
      ...container,
      fits: fitsDims && !overWeight,
      fitsDims,
      overWeight,
      minClearance: Number(minClearance.toFixed(3)),
      overBy: fitsDims ? 0 : Number(Math.abs(minClearance).toFixed(2)),
      approx: false
    };
  }

  function analyzePackage(input) {
    const L = toPositive(input?.length);
    const W = toPositive(input?.width);
    const H = toPositive(input?.height);
    const rawWeight = toNonNegative(input?.weightLb);
    const divisor = input?.divisor === 166 ? 166 : 139;

    if (L === null || W === null || H === null) {
      return {
        ready: false,
        divisor,
        weightLb: rawWeight,
        flatRate: FLAT_RATE_CONTAINERS.map(c => ({
          ...c,
          fits: false,
          fitsDims: false,
          overWeight: rawWeight !== null && rawWeight > FLAT_RATE_MAX_LB,
          minClearance: null,
          overBy: null,
          recommended: false,
          approx: c.kind === 'envelope'
        }))
      };
    }

    const roundedL = Math.ceil(L);
    const roundedW = Math.ceil(W);
    const roundedH = Math.ceil(H);
    const wasRounded = roundedL !== L || roundedW !== W || roundedH !== H;
    const volumeCuIn = roundedL * roundedW * roundedH;
    const volumeCuFt = volumeCuIn / USPS_DIM_THRESHOLD_CU_IN;
    const uspsExempt = volumeCuIn <= USPS_DIM_THRESHOLD_CU_IN;

    const dim139 = Math.ceil(volumeCuIn / 139);
    const dim166 = Math.ceil(volumeCuIn / 166);
    const activeDimLb = divisor === 166 ? dim166 : dim139;

    const actualLb = rawWeight ?? 0;
    const actualBilledLb = actualLb > 0 ? Math.ceil(actualLb) : 0;
    const billableLb = Math.max(actualBilledLb, activeDimLb);
    const surchargeLb = rawWeight !== null ? Math.max(0, activeDimLb - actualBilledLb) : null;

    const upsFedexBillable = Math.max(actualBilledLb, dim139);
    const upsRetailBillable = Math.max(actualBilledLb, dim166);
    const uspsBillable = uspsExempt ? actualBilledLb : Math.max(actualBilledLb, dim139);

    const itemSorted = [L, W, H].sort((a, b) => b - a);
    const flatRateRaw = FLAT_RATE_CONTAINERS.map(c => checkContainerFit(itemSorted, rawWeight, c));
    const bestFit = flatRateRaw.find(c => c.fits) || null;
    const flatRate = flatRateRaw.map(c => ({
      ...c,
      recommended: bestFit ? c.id === bestFit.id : false
    }));

    return {
      ready: true,
      exactDims: [L, W, H],
      roundedDims: [roundedL, roundedW, roundedH],
      wasRounded,
      volumeCuIn,
      volumeCuFt,
      uspsExempt,
      divisor,
      weightLb: rawWeight,
      actualBilledLb,
      dim139,
      dim166,
      activeDimLb,
      billableLb,
      surchargeLb,
      hasSurcharge: surchargeLb !== null && surchargeLb > 0,
      upsFedexBillable,
      upsRetailBillable,
      uspsBillable,
      flatRate,
      bestFitId: bestFit ? bestFit.id : null
    };
  }

  const api = Object.freeze({
    USPS_DIM_THRESHOLD_CU_IN,
    FLAT_RATE_MAX_LB,
    FLAT_RATE_CONTAINERS,
    analyzePackage
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.ShipBoxCalc = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
