/* eslint-env jest */
import { normalizeCalendarization, computeMultiples, outlierFilter, weightedStats, applyToTarget } from '../valuation/comps';
import { impliedMultiples, controlPremiumStats, synergyAdjustedMultiples, blendedValuation } from '../valuation/precedents';

describe('comps engine', () => {
  const items = [
    { id: 'A', asOf: '2025-01-01', EV: 1000, equityValue: 700, revenue_LTM: 500, EBITDA_LTM: 200, EBIT_LTM: 150, NI_LTM: 70, FCF_LTM: 50, revenue_NTM: 550, EBITDA_NTM: 220, qualityWeight: 0.8, sizeWeight: 1.0 },
    { id: 'B', asOf: '2025-01-01', EV: 2000, equityValue: 1200, revenue_LTM: 800, EBITDA_LTM: 320, EBIT_LTM: 260, NI_LTM: 120, FCF_LTM: 80, revenue_NTM: 880, EBITDA_NTM: 360, qualityWeight: 1.0, sizeWeight: 0.9 },
    { id: 'C', asOf: '2025-01-01', EV: 1500, equityValue: 1000, revenue_LTM: 600, EBITDA_LTM: 240, EBIT_LTM: 180, NI_LTM: 90, FCF_LTM: 60, revenue_NTM: 660, EBITDA_NTM: 264, financialCalendar: { stubMonths: 6 }, qualityWeight: 0.9, sizeWeight: 0.95 }
  ];

  test('normalizeCalendarization handles stub months deterministically', () => {
    const norm = normalizeCalendarization(items, '2025-01-01');
    expect(norm).toHaveLength(3);
    const c = norm.find(x => x.id === 'C');
    expect(c).toBeTruthy();
    // With stubMonths=6, stubFactor=12/6=2 => scale by 1/2
    expect(c.EBITDA).toBeCloseTo(240 * 0.5);
  });

  test('computeMultiples produces EV/Revenue and EV/EBITDA with/without NTM', () => {
    const norm = normalizeCalendarization(items, '2025-01-01');
    const multLTM = computeMultiples(norm, false);
    expect(multLTM[0].multiples.EV_Revenue).toBeCloseTo(1000 / 500);
    expect(multLTM[1].multiples.EV_EBITDA).toBeCloseTo(2000 / 320);

    const multNTM = computeMultiples(norm, true);
    expect(multNTM[0].multiples.EV_Revenue).toBeCloseTo(1000 / 550);
    expect(multNTM[2].multiples.EV_EBITDA).toBeCloseTo(1500 / 264);
  });

  test('outlierFilter: MAD vs zscore basic behavior', () => {
    const values = [5, 5.5, 6, 100]; // 100 is an outlier
    const keepMAD = outlierFilter('MAD', 3, values);
    const keepZ = outlierFilter('zscore', 3, values);
    expect(keepMAD[3]).toBe(false);
    expect(keepZ[3]).toBe(false);
    expect(keepMAD[0]).toBe(true);
  });

  test('weightedStats produces weighted quantiles and mean', () => {
    const vals = [1, 2, 3, 4];
    const weights = [1, 1, 1, 1];
    const s = weightedStats(vals, weights);
    expect(s.median).toBe(2.5);
    expect(s.mean).toBe(2.5);
    expect(s.min).toBe(1);
    expect(s.max).toBe(4);
  });

  test('applyToTarget maps intervals to EV and equity ranges', () => {
    const dist = { metric: 'EV_EBITDA', values: [6, 7, 8, 9], weights: [1, 1, 1, 1] };
    const target = { EBITDA: 100, netDebt: 300 };
    const res = applyToTarget(dist, target);
    expect(res.EVRange.median).toBeCloseTo(8 * 100);
    expect(res.equityRange.median).toBeCloseTo(800 - 300);
  });

  test('applyToTarget P/E yields equity directly', () => {
    const dist = { metric: 'P_E', values: [10, 12, 14] };
    const target = { NI: 50 };
    const res = applyToTarget(dist, target);
    expect(res.EVRange.median).toBeUndefined();
    expect(res.equityRange.median).toBeCloseTo(12 * 50);
  });
});

describe('precedents engine', () => {
  const txs = [
    { id: 'T1', announceDate: '2024-05-01', EV: 1000, revenue_LTM: 400, EBITDA_LTM: 150, premiumToClose: 0.3, synergiesPct: 0.1, control: true },
    { id: 'T2', announceDate: '2023-11-15', EV: 1800, revenue_LTM: 800, EBITDA_LTM: 250, premiumToClose: 0.2, synergiesPct: 0.0, control: true },
    { id: 'T3', announceDate: '2023-07-10', EV: 1200, revenue_LTM: 500, EBITDA_LTM: 220, premiumToClose: 0.15, synergiesPct: 0.05, control: false }
  ];

  test('impliedMultiples computes EV/Revenue and EV/EBITDA', () => {
    const rows = impliedMultiples(txs);
    expect(rows[0].multiples.EV_Revenue).toBeCloseTo(1000 / 400);
    expect(rows[1].multiples.EV_EBITDA).toBeCloseTo(1800 / 250);
  });

  test('controlPremiumStats returns descriptive stats', () => {
    const s = controlPremiumStats(txs);
    expect(s.count).toBe(3);
    expect(s.mean).toBeGreaterThan(0.1);
    expect(s.max).toBeGreaterThan(s.min);
  });

  test('synergyAdjustedMultiples reduces EV/EBITDA multiple when synergiesPct > 0', () => {
    const base = impliedMultiples(txs);
    const adj = synergyAdjustedMultiples(base);
    const idx = 0;
    const baseVal = base[idx].multiples.EV_EBITDA;
    const adjVal = adj[idx].multiples.EV_EBITDA_adj;
    expect(adjVal).toBeLessThan(baseVal); // denominator increased by (1 + sy)
  });

  test('blendedValuation blends comps and precedents to EV and equity ranges', () => {
    const comps = { metric: 'EV_EBITDA', values: [6, 7, 8, 9], weights: [1, 1, 1, 1] };
    const precedents = { values: [7, 7.5, 8.5], weights: [1, 2, 1] };
    const weights = { comps: 0.6, precedents: 0.4 };
    const target = { EBITDA: 120, netDebt: 300 };
    const res = blendedValuation({ comps, precedents, weights }, target);
    expect(res.blended.median).toBeDefined();
    expect(res.blended.equity.median).toBeCloseTo((res.blended.median) - 300);
  });
});
