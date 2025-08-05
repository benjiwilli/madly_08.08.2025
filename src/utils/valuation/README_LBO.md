# LBO Engine (annual) — Module README

Location: src/utils/valuation/lbo.js

Overview
Pure, deterministic annual LBO engine that builds debt schedules, cash waterfall, covenants, and equity returns. Engine consumes rates as decimals; UI should convert from percentages.

Key design points
- Deterministic, side-effect free functions for reproducibility.
- Annual periods (5–7 typical), exit by EV/EBITDA multiple.
- Debt tranches with interest (cash or PIK), mandatory amortization (none/straight/custom), optional repayments via cash sweep.
- Revolver mechanics: draw to maintain minCash, commitment fee on undrawn, optional prioritized paydown with sweepFirst.
- Cash waterfall tracking for visualization.
- Covenants: leverage and interest coverage with optional thresholds, breach flags, and headroom.
- Returns: equity bridge at close, interim equity distributions (optional), MOIC, IRR.

API
export function lbo(inputs): outputs
export function computeGrid(baseInputs, axes, metric?): grid

Inputs (selected)
{
  entryEV: number,
  years: number,                 // annual periods
  tranches: [{
    name: string,
    opening: number,
    rate: number,                // decimal e.g., 0.08 for 8%
    rateFloor?: number,          // decimal
    amortSchedule: "none"|"straight"|"custom",
    amortPctPerPeriod?: number,  // decimal of original opening per year
    customAmort?: number[],      // explicit amounts per year
    PIK?: boolean,
    cashPay?: boolean,
    revolver?: {
      max: number,
      rate: number,              // decimal
      commitmentFee?: number,    // decimal on undrawn
      sweepFirst?: boolean
    }
  }],
  fees?: number,
  minCash: number,
  sweep: boolean,                // if true, optional debt repayments with excess cash
  equityDistribution?: boolean,  // if true, distribute residual excess cash to equity after debt service
  taxRate: number,               // decimal
  exitMultiple?: number,
  exitYear?: number,             // default = years
  ebitda: number|number[],       // annual array or scalar
  capex?: number|number[],
  deltaNWC?: number|number[],
  otherCashItems?: number|number[],
  covenantLimits?: {
    maxLeverage?: number|number[],
    minInterestCoverage?: number|number[]
  }
}

Outputs (selected)
{
  schedules: {
    periods: number[],
    debtByTranche: Record<string, {
      begBal: number[],
      interestCash: number[],
      interestPIK: number[],
      mandatoryAmort: number[],
      optionalRepay: number[],
      endBal: number[]
    }>,
    revolver?: {
      begBal: number[],
      draws: number[],
      paydowns: number[],
      interestCash: number[],
      commitmentFee: number[],
      endBal: number[]
    }
  },
  cashflows: {
    ebitda: number[],
    ebt: number[],
    taxes: number[],
    capex: number[],
    deltaNWC: number[],
    interestTotal: number[],
    cashInterest: number[],
    mandatoryDebtService: number[],
    optionalRepayTotal: number[],
    equityDistributions: number[],
    endingCash: number[],
    waterfall: {
      EBITDA: number[],
      Taxes: number[],
      Capex: number[],
      DeltaNWC: number[],
      CashInterest: number[],
      MandatoryDebt: number[],
      OptionalDebt: number[],
      EquityDist: number[]
    }
  },
  equityBridge: {
    entryEV: number,
    netDebtAtClose: number,
    fees: number,
    equityContribution: number
  },
  covenants: {
    leverage: number[],                 // NetDebt/EBITDA
    interestCoverage: number[],         // EBITDA/CashInterest
    leverageLimit?: (number|null)[],
    interestCoverageLimit?: (number|null)[],
    leverageHeadroom: (number|null)[],
    interestCoverageHeadroom: (number|null)[],
    leverageBreach: boolean[],
    interestCoverageBreach: boolean[]
  },
  returns: {
    equityFlows: number[],              // t0 + interim distributions + exit equity
    MOIC: number,
    IRR: number
  }
}

Sensitivity helper
computeGrid(baseInputs, { leverageScalars[], exitMultiples[] }, metric?)
- Scales non-revolver opening balances by leverageScalars and permutes exitMultiples.
- metric defaults to returns.IRR.

Units
- Engine: decimals (0.08).
- UI: percentages (8.0). Convert at boundaries using src/utils/valuation/units.js:
  - toEnginePercent(ui) -> dec
  - toUiPercent(dec) -> ui%

Caveats and extensions
- EBIT approximated as EBITDA in v1 (no D&A schedule); extend when PPA or D&A available.
- Taxes modeled on EBT using cash interest only; extend to NOLs as needed.
- Interim equity distributions are a simple sweep of residual cash post-debt service; refine policy if needed.

Testing
- See src/utils/__tests__/lbo.test.js for coverage: amortization behaviors, PIK effect, revolver, covenants, returns, sensitivity grid.

Changelog (polish)
- Added covenant thresholds and headroom computations; breach flags.
- Added optional interim equity distributions and equity waterfall output.
- Added per-period cash waterfall breakdown for visualization.
