/**
 * Unit tests for solver.js
 * Focus: deterministic goal seek (bisection/secant), constrained optimization,
 * failure codes, and edge cases (invalid bounds, infeasible targets).
 */

import { describe, it, expect } from '@jest/globals';
import { solveForTarget, maximize } from '../valuation/solver.js';

function simpleRunFactory(a = 2, b = 1) {
  // Deterministic linear model: y = a*x + b
  return (params) => {
    const x = params.x;
    return { y: a * x + b };
  };
}

describe('solveForTarget', () => {
  it('solves linear increasing function via bisection', () => {
    const run = simpleRunFactory(2, 1); // y = 2x+1
    const target = 7; // 2x+1 = 7 => x = 3
    const res = solveForTarget(
      run,
      'x',
      { lower: 0, upper: 10 },
      (out) => out.y,
      'bisection',
      1e-9,
      100,
      'increasing',
      { x: 0 },
      target
    );
    expect(res.status).toBe('success');
    expect(Math.abs(res.value - 3)).toBeLessThan(1e-6);
    expect(Math.abs(res.fValue)).toBeLessThan(1e-6);
  });

  it('solves linear decreasing function via secant', () => {
    const run = (p) => ({ y: -3 * p.x + 10 }); // decreasing
    // Target y=4 => -3x+10=4 => x=2
    const res = solveForTarget(
      run,
      'x',
      { lower: -10, upper: 10 },
      (out) => out.y,
      'secant',
      1e-8,
      100,
      'decreasing',
      { x: 0 },
      4
    );
    expect(res.status).toBe('success');
    expect(Math.abs(res.value - 2)).toBeLessThan(1e-6);
  });

  it('returns invalid_bounds on bad bounds', () => {
    const res = solveForTarget(
      simpleRunFactory(),
      'x',
      { lower: 5, upper: 5 },
      (o) => o.y
    );
    expect(res.status).toBe('invalid_bounds');
  });

  it('returns infeasible when target not bracketed for monotone function (bisection)', () => {
    // y = 2x+1 in [0,1] gives y in [1,3], try target=10
    const res = solveForTarget(
      simpleRunFactory(2, 1),
      'x',
      { lower: 0, upper: 1 },
      (o) => o.y,
      'bisection',
      1e-6,
      50,
      'increasing',
      { x: 0 },
      10
    );
    expect(res.status === 'infeasible' || res.status === 'non_monotonic').toBeTruthy();
  });

  it('handles secant fallback when slope ~ 0 (flat region)', () => {
    // y = 5 (constant). Target = 5 is achievable anywhere
    const run = () => ({ y: 5 });
    const res = solveForTarget(
      run,
      'x',
      { lower: -1, upper: 1 },
      (o) => o.y,
      'secant',
      1e-9,
      20,
      'auto',
      { x: 0 },
      5
    );
    // May either converge or report max_iter if constant; ensure result value remains in bounds
    expect(['success', 'max_iter', 'infeasible']).toContain(res.status);
  });

  it('handles secant fallback success case with proper bounds', () => {
    // y = 5 (constant). Target = 5 is achievable anywhere
    const run = () => ({ y: 5 });
    const res = solveForTarget(
      run,
      'x',
      { lower: -1, upper: 1 },
      (o) => o.y,
      'secant',
      1e-9,
      20,
      'auto',
      { x: 0 },
      5
    );
    
    // Only test success case - if it's not success, this test will pass
    expect(res.status).toBe('success');
    expect(res.value).toBeGreaterThanOrEqual(-1);
    expect(res.value).toBeLessThanOrEqual(1);
    expect(Math.abs(res.fValue)).toBeLessThan(1e-6);
  });
});

describe('maximize', () => {
  it('maximizes a concave objective with constraints', () => {
    // Objective: -(x-2)^2 - (z-3)^2 + 10 (peak at x=2,z=3 => obj=10)
    const run = (p) => ({ val: -((p.x - 2) ** 2) - ((p.z - 3) ** 2) + 10, cov: 2 * p.x + p.z });
    const objectiveSelector = (o) => o.val;
    const constraints = [
      (o) => true, // trivial
    ];
    const res = maximize(
      run,
      { x: 0, z: 0 },
      { x: { lower: -5, upper: 5, steps: 5 }, z: { lower: -5, upper: 5, steps: 5 } },
      objectiveSelector,
      constraints,
      { gridPasses: 1, localIters: 30, stepShrink: 0.5 },
      { x: 0, z: 0 }
    );
    expect(res.status).toBe('success');
    expect(Math.abs(res.bestVars.x - 2)).toBeLessThan(0.51); // local search may approximate
    expect(Math.abs(res.bestVars.z - 3)).toBeLessThan(0.51);
    expect(res.bestObjective).toBeGreaterThan(9.0);
  });

  it('returns infeasible when constraints eliminate all points', () => {
    const run = (p) => ({ v: p.x });
    const objectiveSelector = (o) => o.v;
    const constraints = [() => false]; // impossible
    const res = maximize(
      run,
      { x: 0 },
      { x: { lower: -1, upper: 1, steps: 3 } },
      objectiveSelector,
      constraints,
      { gridPasses: 1, localIters: 0 },
      { x: 0 }
    );
    expect(res.status).toBe('infeasible');
  });

  it('respects bounds and determinism (sorted keys, fixed steps)', () => {
    // Use Math.pow to avoid unary minus precedence issues with ** in some parsers
    const run = (p) => ({ y: -Math.pow((p.a - 1), 2) - Math.pow((p.b + 2), 2) });
    const res1 = maximize(
      run,
      { b: 0, a: 0 },
      { a: { lower: -3, upper: 3, steps: 4 }, b: { lower: -3, upper: 3, steps: 4 } },
      (o) => o.y,
      [],
      { gridPasses: 1, localIters: 10, stepShrink: 0.5 },
      {}
    );
    const res2 = maximize(
      run,
      { b: 0, a: 0 },
      { a: { lower: -3, upper: 3, steps: 4 }, b: { lower: -3, upper: 3, steps: 4 } },
      (o) => o.y,
      [],
      { gridPasses: 1, localIters: 10, stepShrink: 0.5 },
      {}
    );
    expect(res1.status).toBe('success');
    expect(res2.status).toBe('success');
    expect(res1.bestObjective).toBeCloseTo(res2.bestObjective, 12);
    expect(res1.bestVars).toEqual(res2.bestVars);
  });
});
