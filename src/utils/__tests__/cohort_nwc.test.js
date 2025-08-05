/**
 * Tests for cohort engine and NWC (DSO/DPO/DIO) schedules.
 * Validates monotonic behaviors, reconciliation, and ΔNWC correctness.
 */

import { describe, it, expect } from '@jest/globals';
import { cohort } from '../valuation/cohort.js';
import { computeNWC } from '../valuation/nwc.js';

describe('Cohort engine', () => {
  it('builds active units from acquisitions and retention curve deterministically', () => {
    const n = 6;
    const acquisitions = [100, 120, 140, 160, 180, 200];
    const retentionCurve = [1.0, 0.8, 0.6, 0.5, 0.4, 0.3];
    const arpu = [10, 10, 11, 11, 12, 12];
    const cac = Array(n).fill(3);
    const gm = 0.7;

    const out = cohort({
      periods: n,
      acquisitions,
      retentionCurve,
      arpuSeries: arpu,
      cacSeries: cac,
      grossMargin: gm,
      discountRate: 0.01
    });

    expect(out.activeUnits.length).toBe(n);
    // Active units should be non-decreasing here because acquisitions grow and retention is <=1
    for (let i = 1; i < n; i++) {
      expect(out.activeUnits[i]).toBeGreaterThanOrEqual(out.activeUnits[i - 1]);
    }
    // LTV/CAC ratio should be finite and positive when CAC > 0
    expect(out.ltvCac.CAC).toBeGreaterThan(0);
    expect(out.ltvCac.LTV).toBeGreaterThan(0);
    expect(out.ltvCac.LTVtoCAC).toBeGreaterThan(0);
    // Contribution = GP - CAC spend
    const gp0 = out.grossProfit[0];
    const cac0 = out.cacSpend[0];
    expect(out.contribution[0]).toBeCloseTo(gp0 - cac0, 8);
  });

  it('reconciles to top-down revenue when retention=1 and acquisitions constant', () => {
    const n = 4;
    const acquisitions = Array(n).fill(100);
    const retentionCurve = [1,1,1,1];
    const arpu = Array(n).fill(5);
    const out = cohort({
      periods: n,
      acquisitions,
      retentionCurve,
      arpuSeries: arpu,
      cacSeries: 0,
      grossMargin: 1.0
    });
    // With retention=1, active units should equal cumulative acquisitions
    const cumulative = acquisitions.map((_, i) => (i+1) * 100);
    for (let i = 0; i < n; i++) {
      expect(out.activeUnits[i]).toBeCloseTo(cumulative[i], 8);
      expect(out.revenue[i]).toBeCloseTo(cumulative[i] * arpu[i], 8);
    }
  });
});

describe('NWC schedules (DSO/DPO/DIO)', () => {
  it('computes AR/AP/Inventory and ΔNWC with seasonality', () => {
    const n = 6;
    const revenue = [100, 110, 120, 130, 140, 150];
    const cogs = revenue.map(r => r * 0.6);
    const purchases = cogs; // assume purchases ~ COGS
    const dso = [45, 45, 45, 50, 50, 40]; // days
    const dpo = [30, 30, 35, 35, 35, 30];
    const dio = [20, 22, 24, 24, 22, 20];
    const seasonality = [1, 1.1, 0.9, 1, 1, 1];

    const nwc = computeNWC({
      periods: n,
      revenue,
      cogs,
      purchases,
      dso,
      dpo,
      dio,
      seasonality
    });

    expect(nwc.AR.length).toBe(n);
    expect(nwc.AP.length).toBe(n);
    expect(nwc.Inventory.length).toBe(n);
    expect(nwc.deltaNWC.length).toBe(n);

    // Basic sanity: AR should broadly increase with higher DSO or revenue
    expect(nwc.AR[1]).toBeGreaterThan(nwc.AR[0]);
    // ΔNWC equals period change in (AR + Inventory - AP)
    for (let i = 1; i < n; i++) {
      const current = nwc.AR[i] + nwc.Inventory[i] - nwc.AP[i];
      const prior = nwc.AR[i-1] + nwc.Inventory[i-1] - nwc.AP[i-1];
      expect(nwc.deltaNWC[i]).toBeCloseTo(current - prior, 8);
    }
  });
});
