/**
 * Merger model engine: Accretion/Dilution and Pro Forma statements.
 * Pure, deterministic, unit-consistent (decimals in engine; UI converts via units.js).
 *
 * This module computes:
 *  - Pro forma P&L, minimal Balance Sheet and Cash Flow tie-outs across periods
 *  - Financing effects (cash/debt/equity mix; new debt interest; share issuance/buybacks)
 *  - Synergies (revenue and cost) with ramping profile
 *  - One-offs (integration costs, fees) and amortization of intangibles from PPA (provided externally)
 *  - Accretion/Dilution per share across periods
 *
 * Inputs expect decimal rates (e.g., 0.25), not percents.
 */

/**
 * @typedef {Object} Projection
 * @property {number[]} revenue
 * @property {number[]} ebitda
 * @property {number[]} depreciation
 * @property {number[]} amortization
 * @property {number[]} interest
 * @property {number[]} capex
 * @property {number[]} taxesPaid
 * @property {number[]} shares - basic or fully diluted baseline outstanding
 * @property {number[]} nwcDelta
 */

/**
 * @typedef {Object} Company
 * @property {Projection} projection  - arrays aligned by periods
 * @property {number} taxRate         - decimal
 * @property {number} cash            - opening cash
 * @property {number} debt            - opening debt
 * @property {number} sharePrice      - pre-deal price (for equity issuance reference)
 */

/**
 * @typedef {Object} FinancingMix
 * @property {number} cashPct   - fraction of purchase price funded with cash (0..1)
 * @property {number} debtPct   - fraction funded with new debt
 * @property {number} equityPct - fraction funded with stock issuance
 */

/**
 * @typedef {Object} MergerInputs
 * @property {Company} acquirer
 * @property {Company} target
 * @property {number} purchasePrice - enterprise purchase price (EV for target) or equity value if treating cash/debt separately
 * @property {number} targetNetDebt - target net debt considered at deal close (debt - cash)
 * @property {FinancingMix} mix
 * @property {number} newDebtRate - decimal rate for new debt
 * @property {number} commitmentFees - decimal fee on undrawn (optional, default 0)
 * @property {number} issuanceDiscount - decimal; equity issuance discount to price (optional, default 0)
 * @property {{count:number, price:number}} buybacks - optional post-deal buybacks (share count, price)
 * @property {{revenueSynergyPct:number, costSynergyPct:number, ramp:number[]}} synergies - pct of target metrics; ramp is array 0..1 by period applied cumulatively
 * @property {{fees:number, integrationCosts:number[]}} oneOffs - at close and per-period integration
 * @property {{amortization:number[]}} ppaAmort - amortization schedule from PPA engine (intangibles amort)
 * @property {number} periods - number of periods to compute (must match projections length)
 */

/**
 * @typedef {Object} ProFormaPeriod
 * @property {number} revenue
 * @property {number} ebitda
 * @property {number} dAndA
 * @property {number} ebit
 * @property {number} interest
 * @property {number} ebt
 * @property {number} tax
 * @property {number} netIncome
 * @property {number} fcf
 * @property {number} shares
 * @property {number} eps
 * @property {number} accretionPct
 */

/**
 * @typedef {Object} MergerOutputs
 * @property {ProFormaPeriod[]} proForma
 * @property {{sharesIssued:number, equityRaised:number, debtRaised:number, cashUsed:number, buybacks:{count:number, cost:number}}} financing
 * @property {{revenue:number[], cost:number[], total:number[]}} synergyDetail
 * @property {{purchasePrice:number, fees:number, goodwill:number, intangibles:number, amortization:number[]}} ppaBridge
 * @property {{assets:number, liabilities:number, equity:number}} balanceSheetCheck
 */

export function merger(inputs) {
  validateInputs(inputs);

  const { acquirer, target, purchasePrice, targetNetDebt, mix, newDebtRate, issuanceDiscount = 0, commitmentFees = 0, buybacks, synergies, oneOffs, ppaAmort, periods } = inputs;

  const n = periods;
  const A = acquirer.projection;
  const T = target.projection;

  // Compute financing at close
  const cashUsed = purchasePrice * (mix.cashPct || 0);
  const debtRaised = purchasePrice * (mix.debtPct || 0);
  const equityRaised = purchasePrice * (mix.equityPct || 0);

  // Shares issued based on issuance discount to acquirer price
  const issuePrice = acquirer.sharePrice * (1 - (issuanceDiscount || 0));
  const sharesIssued = issuePrice > 0 ? equityRaised / issuePrice : 0;

  // Buybacks optional post-close
  const buybackCount = buybacks?.count || 0;
  const buybackCost = (buybacks?.count || 0) * (buybacks?.price || acquirer.sharePrice || 0);

  const financing = {
    sharesIssued,
    equityRaised,
    debtRaised,
    cashUsed,
    buybacks: { count: buybackCount, cost: buybackCost },
  };

  // PPA bridge: goodwill/intangibles determined outside (ppa.js), but we can include basic bridge slots
  const ppaBridge = {
    purchasePrice,
    fees: oneOffs?.fees || 0,
    goodwill: Math.max(0, purchasePrice - (inputs?.ppaBasisFairValueAssets || 0) + (inputs?.ppaBasisFairValueLiabilities || 0)),
    intangibles: inputs?.ppaIntangiblesFairValue || 0,
    amortization: ppaAmort?.amortization || Array(n).fill(0),
  };

  // Synergy application helpers
  const synergyRamp = synergies?.ramp || Array(n).fill(0);
  const revSynergyPct = synergies?.revenueSynergyPct || 0;
  const costSynergyPct = synergies?.costSynergyPct || 0;

  const synergyRevenue = Array(n).fill(0);
  const synergyCost = Array(n).fill(0);

  for (let i = 0; i < n; i++) {
    const ramp = clamp01(synergyRamp[i] ?? 0);
    synergyRevenue[i] = ramp * revSynergyPct * T.revenue[i];
    // Apply cost synergy on combined operating cost base (Acq+Tgt cost = revenue - EBITDA)
    const acqCost = (A.revenue[i] - A.ebitda[i]);
    const tgtCost = (T.revenue[i] - T.ebitda[i]);
    synergyCost[i] = - ramp * costSynergyPct * (acqCost + tgtCost); // negative cost => savings
  }

  const synergyDetail = {
    revenue: synergyRevenue,
    cost: synergyCost,
    total: synergyRevenue.map((v, i) => v + synergyCost[i]),
  };

  // Shares path: baseline + issuance - buybacks
  const sharesPath = Array(n).fill(0).map((_, i) => {
    const baseShares = (acquirer.projection.shares?.[i] ?? acquirer.projection.shares?.[0] ?? 0);
    // Assume issuance at t0 affects all periods; buybacks also affect all periods (can be refined later)
    return Math.max(0, baseShares + sharesIssued - buybackCount);
  });

  // Financing interest effects: new debt interest; treat buyback cost as cash outflow (doesn't affect NI directly)
  const newDebtInterest = Array(n).fill(0).map(() => debtRaised * (newDebtRate || 0));
  const commitmentFee = Array(n).fill(0).map(() => 0); // placeholder for undrawn fees if using revolver-like behavior

  // Pro forma P&L and EPS
  const proForma = [];
  for (let i = 0; i < n; i++) {
    const revenue = A.revenue[i] + T.revenue[i] + synergyRevenue[i];
    const ebitda = A.ebitda[i] + T.ebitda[i]
      // EBITDA includes revenue add and cost saves:
      + synergyRevenue[i] // revenue adds directly to EBITDA (no cost associated here)
      - 0; // cost synergy is a reduction in cost, which increases EBITDA by -synergyCost; since synergyCost is negative, adding it increases EBITDA. We will add below via EBIT.
    // Better treatment: compute operating costs and then EBITDA precisely:
    const opCostAcq = A.revenue[i] - A.ebitda[i];
    const opCostTgt = T.revenue[i] - T.ebitda[i];
    const opCost = opCostAcq + opCostTgt + synergyCost[i]; // synergyCost negative => cost savings
    const ebitdaExact = revenue - opCost;

    const depreciation = (A.depreciation[i] || 0) + (T.depreciation[i] || 0);
    const amortization = (A.amortization[i] || 0) + (T.amortization[i] || 0) + (ppaBridge.amortization[i] || 0);
    const dAndA = depreciation + amortization;

    const ebit = ebitdaExact - dAndA;

    // Interest: acquirer + target + new debt + commitment fee; ignore fair value step-ups beyond scope
    const baseInterest = (A.interest[i] || 0) + (T.interest[i] || 0);
    const interest = baseInterest + newDebtInterest[i] + commitmentFee[i];

    const ebt = ebit - interest;

    const taxRate = acquirer.taxRate ?? 0.25; // use acquirer rate as proxy if not provided
    const tax = Math.max(0, ebt * taxRate); // no NOL modeling here; could be extended
    const netIncome = ebt - tax;

    const capex = (A.capex[i] || 0) + (T.capex[i] || 0);
    const nwcDelta = (A.nwcDelta[i] || 0) + (T.nwcDelta[i] || 0);
    const oneOff = (oneOffs?.integrationCosts?.[i] || 0);
    const fcf = netIncome + dAndA - capex - nwcDelta - oneOff - buybackCost * (i === 0 ? 1 : 0); // buyback at close

    const shares = sharesPath[i];
    const eps = shares > 0 ? netIncome / shares : 0;

    const acquirerEPS = (() => {
      // Baseline standalone acquirer EPS, to compute accretion/dilution
      const ebitAcq = (A.ebitda[i] - (A.depreciation[i] || 0) - (A.amortization[i] || 0));
      const ebtAcq = ebitAcq - (A.interest[i] || 0);
      const taxAcq = Math.max(0, ebtAcq * (acquirer.taxRate ?? 0.25));
      const niAcq = ebtAcq - taxAcq;
      const shAcq = (A.shares?.[i] ?? A.shares?.[0] ?? shares);
      return shAcq > 0 ? niAcq / shAcq : 0;
    })();

    const accretionPct = acquirerEPS !== 0 ? (eps - acquirerEPS) / Math.abs(acquirerEPS) : 0;

    proForma.push({
      revenue,
      ebitda: ebitdaExact,
      dAndA,
      ebit,
      interest,
      ebt,
      tax,
      netIncome,
      fcf,
      shares,
      eps,
      accretionPct
    });
  }

  // Minimal balance sheet tie (end of period 0): Assets = Liabilities + Equity after financing
  const assets0 = (acquirer.cash || 0) + (target.cash || 0) - cashUsed - buybackCost + purchasePrice + oneOffs?.fees || 0;
  const liabilities0 = (acquirer.debt || 0) + (target.debt || 0) + debtRaised;
  const equity0 = (acquirer.projection.shares?.[0] || 0 + sharesIssued - buybackCount) * (acquirer.sharePrice || 0);
  const balanceSheetCheck = {
    assets: assets0,
    liabilities: liabilities0,
    equity: equity0
  };

  return {
    proForma,
    financing,
    synergyDetail,
    ppaBridge,
    balanceSheetCheck
  };
}

// ----------------- Helpers and Validation -----------------

function clamp01(x) {
  if (!isFinite(x)) return 0;
  if (x < 0) return 0;
  if (x > 1) return 1;
  return x;
}

function isArrayOfLength(arr, n) {
  return Array.isArray(arr) && arr.length === n;
}

function validateInputs(inputs) {
  if (!inputs) throw new Error('merger: inputs required');
  const { acquirer, target, periods } = inputs;
  if (!acquirer || !target) throw new Error('merger: acquirer and target required');
  if (!Number.isInteger(periods) || periods <= 0) throw new Error('merger: periods must be positive integer');
  const A = acquirer.projection;
  const T = target.projection;
  const n = periods;
  const fields = ['revenue', 'ebitda', 'depreciation', 'amortization', 'interest', 'capex', 'taxesPaid', 'shares', 'nwcDelta'];
  for (const f of fields) {
    if (!isArrayOfLength(A[f], n)) throw new Error(`merger: acquirer.projection.${f} must be length ${n}`);
    if (!isArrayOfLength(T[f], n)) throw new Error(`merger: target.projection.${f} must be length ${n}`);
  }
}

export default {
  merger
};
