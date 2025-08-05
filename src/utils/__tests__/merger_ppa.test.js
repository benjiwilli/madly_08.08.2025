/**
 * Tests for merger.js and ppa.js engines.
 * Focus: accounting tie-ins, EPS accretion/dilution behavior, PPA schedules and integration hooks.
 */

import { describe, it, expect } from '@jest/globals';
import { merger } from '../valuation/merger.js';
import { ppa } from '../valuation/ppa.js';

function makeFlatProjection(n, { revenue, ebitdaMargin, dep, amort, interest, capex, taxRate, shares, nwc }) {
  const rev = Array(n).fill(revenue);
  const ebitda = Array(n).fill(revenue * ebitdaMargin);
  return {
    projection: {
      revenue: rev,
      ebitda,
      depreciation: Array(n).fill(dep),
      amortization: Array(n).fill(amort),
      interest: Array(n).fill(interest),
      capex: Array(n).fill(capex),
      taxesPaid: Array(n).fill(0),
      shares: Array(n).fill(shares),
      nwcDelta: Array(n).fill(nwc),
    },
    taxRate,
    cash: 100,
    debt: 50,
    sharePrice: 10,
  };
}

describe('PPA engine', () => {
  it('builds goodwill and amort schedules deterministically', () => {
    const n = 5;
    const inputs = {
      purchasePrice: 300,
      netAssetsFairValue: 180,
      intangibles: [
        { name: 'Customer Lists', fairValue: 50, amortYears: 5 },
        { name: 'Trademark', fairValue: 20, amortYears: 10 },
        { name: 'Goodwill-only', fairValue: 0, amortYears: 0 },
      ],
      deferredTaxRate: 0.25,
      periods: n,
    };
    const out = ppa(inputs);

    expect(out.goodwill).toBeCloseTo(300 - (180 + 70), 6); // 50+20 identifiable
    expect(out.intangibleSchedules.length).toBe(3);
    expect(out.totalAmortization.length).toBe(n);
    // First period amortization: 50/5 + 20/10 = 10 + 2 = 12
    expect(out.totalAmortization[0]).toBeCloseTo(12, 6);
    // DTL first period: 12 * 0.25 = 3
    expect(out.totalDTLDelta[0]).toBeCloseTo(3, 6);
  });
});

describe('Merger engine', () => {
  it('computes pro forma EPS and accretion with equity issuance and buybacks', () => {
    const n = 5;
    const acq = makeFlatProjection(n, {
      revenue: 200, ebitdaMargin: 0.25, dep: 5, amort: 0, interest: 2, capex: 10, taxRate: 0.25, shares: 100, nwc: 1
    });
    const tgt = makeFlatProjection(n, {
      revenue: 100, ebitdaMargin: 0.2, dep: 3, amort: 0, interest: 1, capex: 6, taxRate: 0.25, shares: 0, nwc: 0.5
    });

    const ppaOut = ppa({
      purchasePrice: 220,
      netAssetsFairValue: 160,
      intangibles: [{ name: 'Customer', fairValue: 30, amortYears: 5 }],
      deferredTaxRate: 0.25,
      periods: n
    });

    const out = merger({
      acquirer: acq,
      target: tgt,
      purchasePrice: 220,
      targetNetDebt: 0,
      mix: { cashPct: 0.2, debtPct: 0.3, equityPct: 0.5 },
      newDebtRate: 0.06,
      issuanceDiscount: 0.02,
      commitmentFees: 0,
      buybacks: { count: 5, price: 11 },
      synergies: { revenueSynergyPct: 0.03, costSynergyPct: 0.05, ramp: Array(n).fill(1) },
      oneOffs: { fees: 3, integrationCosts: Array(n).fill(1) },
      ppaAmort: { amortization: ppaOut.totalAmortization },
      periods: n,
      ppaBasisFairValueAssets: 160,
      ppaBasisFairValueLiabilities: 0,
      ppaIntangiblesFairValue: 30
    });

    expect(out.proForma.length).toBe(n);
    // EPS should be finite and not NaN
    for (const p of out.proForma) {
      expect(Number.isFinite(p.eps)).toBe(true);
    }
    // Accretion may be positive or negative depending on mix; just ensure deterministic and finite
    const acc = out.proForma.map(p => p.accretionPct);
    expect(acc.every(x => Number.isFinite(x))).toBe(true);

    // Financing summary sanity
    expect(out.financing.equityRaised).toBeCloseTo(220 * 0.5, 6);
    expect(out.financing.debtRaised).toBeCloseTo(220 * 0.3, 6);
    // PPA bridge aligns with inputs
    expect(out.ppaBridge.purchasePrice).toBe(220);
    expect(out.ppaBridge.amortization[0]).toBeCloseTo(6, 6); // 30/5
  });

  it('handles zero synergies and no buybacks deterministically', () => {
    const n = 3;
    const acq = makeFlatProjection(n, {
      revenue: 150, ebitdaMargin: 0.3, dep: 4, amort: 0, interest: 1.5, capex: 8, taxRate: 0.25, shares: 80, nwc: 1
    });
    const tgt = makeFlatProjection(n, {
      revenue: 80, ebitdaMargin: 0.22, dep: 2, amort: 0, interest: 1, capex: 5, taxRate: 0.25, shares: 0, nwc: 0.5
    });

    const out = merger({
      acquirer: acq,
      target: tgt,
      purchasePrice: 120,
      targetNetDebt: 0,
      mix: { cashPct: 0.4, debtPct: 0.4, equityPct: 0.2 },
      newDebtRate: 0.05,
      issuanceDiscount: 0,
      commitmentFees: 0,
      buybacks: { count: 0, price: 0 },
      synergies: { revenueSynergyPct: 0, costSynergyPct: 0, ramp: Array(n).fill(0) },
      oneOffs: { fees: 0, integrationCosts: Array(n).fill(0) },
      ppaAmort: { amortization: Array(n).fill(0) },
      periods: n,
      ppaBasisFairValueAssets: 80,
      ppaBasisFairValueLiabilities: 0,
      ppaIntangiblesFairValue: 0
    });

    expect(out.synergyDetail.total.every(v => v === 0)).toBe(true);
    expect(out.proForma[0].eps).toBeGreaterThan(0);
  });
});
