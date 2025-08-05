/* eslint-env jest */
import { runMonteCarlo, _internal as mcInt } from '../valuation/monteCarlo';
import * as RM from '../valuation/riskMetrics';

describe('Monte Carlo Engine', () => {
  const run = (p) => {
    // Simple deterministic outputs: KPI = linear combo of drivers
    // equityValue = 100 + 10*a + 5*b
    const a = Number(p.a ?? 0);
    const b = Number(p.b ?? 0);
    return { equityValue: 100 + 10 * a + 5 * b };
  };

  test('seed stability: same seed => identical percentiles', () => {
    const spec = [
      { key: 'a', dist: 'normal', params: { mu: 0, sigma: 1 } },
      { key: 'b', dist: 'uniform', params: { a: -1, b: 1 } }
    ];
    const res1 = runMonteCarlo({ N: 2000, seed: 42, spec, run });
    const res2 = runMonteCarlo({ N: 2000, seed: 42, spec, run });
    expect(res1.percentiles.P50).toBeCloseTo(res2.percentiles.P50, 10);
    expect(res1.percentiles.P5).toBeCloseTo(res2.percentiles.P5, 10);
    expect(res1.percentiles.P95).toBeCloseTo(res2.percentiles.P95, 10);
  });

  test('bounds enforcement clips samples', () => {
    const spec = [
      { key: 'a', dist: 'normal', params: { mu: 0, sigma: 5 }, bounds: { min: -1, max: 1 } }
    ];
    const res = runMonteCarlo({ N: 1000, seed: 7, spec, run: (p) => ({ equityValue: p.a }) });
    const aSamples = res.samples.a;
    const minObserved = Math.min(...aSamples);
    const maxObserved = Math.max(...aSamples);
    expect(minObserved).toBeGreaterThanOrEqual(-1 - 1e-9);
    expect(maxObserved).toBeLessThanOrEqual(1 + 1e-9);
  });

  test('correlation realized ~ input matrix', () => {
    const spec = [
      { key: 'a', dist: 'normal', params: { mu: 0, sigma: 1 } },
      { key: 'b', dist: 'normal', params: { mu: 0, sigma: 1 } },
      { key: 'c', dist: 'normal', params: { mu: 0, sigma: 1 } }
    ];
    const keys = ['a', 'b', 'c'];
    const targetCorr = [
      [1, 0.5, -0.2],
      [0.5, 1, 0.1],
      [-0.2, 0.1, 1]
    ];
    const res = runMonteCarlo({
      N: 5000,
      seed: 123,
      spec,
      correlate: { keys, corr: targetCorr },
      run: (p) => ({ equityValue: p.a + p.b + p.c })
    });
    const realized = res.diagnostics.realizedCorr;
    // Check a handful of entries are close within tolerance
    expect(realized[0][1]).toBeCloseTo(0.5, 1);   // ~0.1 tolerance
    expect(realized[0][2]).toBeCloseTo(-0.2, 1);
    expect(realized[1][2]).toBeCloseTo(0.1, 1);
  });

  test('supports transforms for UI->engine mapping', () => {
    const spec = [
      { key: 'rate', dist: 'uniform', params: { a: 2, b: 8 }, transform: (x) => x / 100 } // 2-8% UI -> 0.02-0.08 engine
    ];
    const res = runMonteCarlo({ N: 1000, seed: 99, spec, run: (p) => ({ irr: p.rate }) });
    const minR = Math.min(...res.samples.rate);
    const maxR = Math.max(...res.samples.rate);
    expect(minR).toBeGreaterThanOrEqual(0.02 - 1e-9);
    expect(maxR).toBeLessThanOrEqual(0.08 + 1e-9);
  });
});

describe('Risk Metrics', () => {
  const arr = [ -10, -5, 0, 5, 10, 15, 20 ];

  test('percentile deterministic', () => {
    expect(RM.percentile(arr, 0)).toBe(-10);
    expect(RM.percentile(arr, 0.5)).toBe(5);
    expect(RM.percentile(arr, 1)).toBe(20);
  });

  test('VaR and ES monotonic properties', () => {
    const var95 = RM.valueAtRisk(arr, 0.95);
    const es95 = RM.expectedShortfall(arr, 0.95);
    expect(var95).toBeLessThanOrEqual(es95); // ES >= VaR for loss-tail when values increase up the array
  });

  test('coeffOfVariation returns sd/mean', () => {
    const xs = [1, 2, 3, 4];
    const cv = RM.coeffOfVariation(xs);
    const mean = 2.5;
    const sd = Math.sqrt(xs.reduce((s, x) => s + (x - mean) ** 2, 0) / xs.length);
    expect(cv).toBeCloseTo(sd / mean);
  });

  test('lossProbability and downsideDeviation', () => {
    const p = RM.lossProbability(arr, 0);
    expect(p).toBeCloseTo(3 / 7); // -10, -5, 0 (strictly less than 0 are 2, so check strictly)
    const pStrict = RM.lossProbability(arr, 1);
    expect(pStrict).toBeCloseTo(3 / 7); // -10, -5, 0 are < 1 => 3
    const dd = RM.downsideDeviation(arr, 0);
    expect(dd).toBeGreaterThan(0);
  });
});
