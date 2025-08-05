/**
 * Solver and optimization utilities for valuation engines.
 * Deterministic, pure, no side effects. All inputs are plain JSON.
 * Units: engines use decimals; UI handles percent conversions via units.js.
 *
 * @module solver
 */

/**
 * @typedef {Object} SolveResult
 * @property {'success'|'non_monotonic'|'infeasible'|'max_iter'|'invalid_bounds'|'bad_target'} status
 * @property {number|null} value - Solved parameter value (within bounds) when status === 'success'
 * @property {number} iterations
 * @property {number|null} fValue - Objective at the solved value
 * @property {Object} diagnostics - Extra details: bracket endpoints, last two evaluations, monotonicity, history
 */

/**
 * @typedef {Object} MaximizeResult
 * @property {'success'|'infeasible'|'max_iter'} status
 * @property {Record<string, number>} bestVars
 * @property {number} bestObjective
 * @property {number} iterations
 * @property {Object} diagnostics
 */

/**
 * Goal seek using bisection or secant on a single scalar parameter to match a target metric.
 * The run function must be deterministic and pure.
 *
 * @param {(params:Object) => any} run - Deterministic engine runner returning outputs object.
 * @param {string} paramKey - Dot-notation supported (e.g., "lbo.exitMultiple")
 * @param {{lower:number, upper:number}} bounds
 * @param {(outputs:any) => number} targetMetricSelector - Extracts scalar metric from outputs.
 * @param {'bisection'|'secant'} method
 * @param {number} tol - Absolute tolerance for |f(x) - target|
 * @param {number} maxIter
 * @param {'increasing'|'decreasing'|'auto'} [monotonicity='auto']
 * @param {Object} baseParams - Base parameter vector to mutate the paramKey within (not mutated in-place)
 * @param {number} [target] - Optional explicit target for the metric; if omitted, seeks zero of f(x)
 * @returns {SolveResult}
 */
export function solveForTarget(
  run,
  paramKey,
  bounds,
  targetMetricSelector,
  method = 'bisection',
  tol = 1e-6,
  maxIter = 100,
  monotonicity = 'auto',
  baseParams = {},
  target = 0
) {
  const lower = bounds?.lower;
  const upper = bounds?.upper;
  if (!isFinite(lower) || !isFinite(upper) || lower >= upper) {
    return {
      status: 'invalid_bounds',
      value: null,
      iterations: 0,
      fValue: null,
      diagnostics: { lower, upper }
    };
  }

  const history = [];

  const evaluateAt = (x) => {
    const params = setParam(baseParams, paramKey, x);
    const outputs = run(params);
    const metric = targetMetricSelector(outputs);
    const fx = metric - target;
    return { x, fx, metric, outputs };
  };

  // Initial bracket
  let a = evaluateAt(lower);
  let b = evaluateAt(upper);
  history.push(a, b);

  if (!isFinite(a.fx) || !isFinite(b.fx)) {
    return {
      status: 'infeasible',
      value: null,
      iterations: 1,
      fValue: null,
      diagnostics: { reason: 'non_finite_endpoints', a, b }
    };
  }

  // Determine/verify monotonicity
  let inferred = monotonicity;
  if (monotonicity === 'auto') {
    // Sample mid to infer monotonic direction
    const mid = evaluateAt((lower + upper) / 2);
    history.push(mid);
    // Estimate derivative sign via finite differences
    const da = (mid.metric - a.metric) / ((lower + upper) / 2 - lower || 1);
    const db = (b.metric - mid.metric) / (upper - (lower + upper) / 2 || 1);
    const signA = Math.sign(da);
    const signB = Math.sign(db);
    const sign = signA || signB || Math.sign(b.metric - a.metric);
    inferred = sign >= 0 ? 'increasing' : 'decreasing';
  }

  // For bisection, require bracketing a root given monotonic function
  const crossesZero = (a.fx <= 0 && b.fx >= 0) || (a.fx >= 0 && b.fx <= 0);
  if (method === 'bisection' && !crossesZero) {
    // If monotonic and does not cross target in bounds, it's infeasible.
    // If non-monotonic shape detected later, we return non_monotonic.
    const monotone = isMonotone(inferred);
    if (monotone) {
      return {
        status: 'infeasible',
        value: null,
        iterations: history.length,
        fValue: null,
        diagnostics: { reason: 'no_root_in_bracket', inferredMonotonicity: inferred, a, b }
      };
    }
  }

  let iterations = 0;
  let left = a;
  let right = b;

  if (method === 'bisection') {
    while (iterations < maxIter) {
      iterations++;
      const midX = 0.5 * (left.x + right.x);
      const mid = evaluateAt(midX);
      history.push(mid);

      if (Math.abs(mid.fx) <= tol) {
        return {
          status: 'success',
          value: mid.x,
          iterations,
          fValue: mid.fx,
          diagnostics: { method, monotonicity: inferred, bracket: { left, right }, history }
        };
      }

      // Maintain bracket according to sign change
      if ((left.fx < 0 && mid.fx > 0) || (left.fx > 0 && mid.fx < 0)) {
        right = mid;
      } else if ((mid.fx < 0 && right.fx > 0) || (mid.fx > 0 && right.fx < 0)) {
        left = mid;
      } else {
        // No sign change; if monotone, infeasible; otherwise non_monotonic
        const monotone = isMonotone(inferred);
        return {
          status: monotone ? 'infeasible' : 'non_monotonic',
          value: null,
          iterations,
          fValue: mid.fx,
          diagnostics: { reason: 'no_sign_change', left, mid, right, monotonicity: inferred, history }
        };
      }
    }
    return {
      status: 'max_iter',
      value: 0.5 * (left.x + right.x),
      iterations,
      fValue: evaluateAt(0.5 * (left.x + right.x)).fx,
      diagnostics: { method, bracket: { left, right }, history }
    };
  }

  // Secant method (does not require a strict sign change but prefers monotone functions)
  let prev = a;
  let curr = b;

  while (iterations < maxIter) {
    iterations++;
    const denom = (curr.fx - prev.fx);
    if (!isFinite(denom) || Math.abs(denom) <= 1e-18) {
      // Fallback to midpoint to avoid divide by zero
      const midX = 0.5 * (prev.x + curr.x);
      const mid = evaluateAt(midX);
      history.push(mid);
      if (Math.abs(mid.fx) <= tol) {
        return {
          status: 'success',
          value: mid.x,
          iterations,
          fValue: mid.fx,
          diagnostics: { method, fallback: 'midpoint', history }
        };
      }
      prev = curr;
      curr = mid;
      continue;
    }
    const nextX = curr.x - curr.fx * (curr.x - prev.x) / denom;

    // Keep inside bounds; if outside, project to nearest bound midpoint to stabilize
    let projectedX = nextX;
    if (projectedX < lower || projectedX > upper || !isFinite(projectedX)) {
      projectedX = Math.min(upper, Math.max(lower, 0.5 * (curr.x + prev.x)));
    }

    const next = evaluateAt(projectedX);
    history.push(next);

    if (Math.abs(next.fx) <= tol) {
      return {
        status: 'success',
        value: next.x,
        iterations,
        fValue: next.fx,
        diagnostics: { method, history }
      };
    }

    // Update secant points
    prev = curr;
    curr = next;

    // Optional monotonicity guard: if direction flips inconsistently, flag non_monotonic
    const monotone = isMonotone(inferred);
    if (monotone) {
      // If function values move away from zero consistently, continue; otherwise, still continue but could add checks
    }
  }

  return {
    status: 'max_iter',
    value: curr.x,
    iterations,
    fValue: curr.fx,
    diagnostics: { method, history }
  };
}

/**
 * Constrained optimization via coarse grid + local search (coordinate descent-like).
 * Deterministic grid enumeration by sorted keys and fixed step counts.
 *
 * @param {(params:Object) => any} run
 * @param {Record<string, number>} decisionVars - Starting values for variables (keys may be dot-notation)
 * @param {Record<string, {lower:number, upper:number, steps?:number}>} boundsMap - Bounds and optional grid steps
 * @param {(outputs:any) => number} objectiveSelector - Higher is better (maximize)
 * @param {Array<(outputs:any) => boolean>} [constraints=[]] - All must be true
 * @param {{ gridPasses?: number, localIters?: number, stepShrink?: number }} [options]
 * @param {Object} [baseParams={}] - Base parameter vector to mutate within
 * @returns {MaximizeResult}
 */
export function maximize(
  run,
  decisionVars,
  boundsMap,
  objectiveSelector,
  constraints = [],
  options = {},
  baseParams = {}
) {
  const gridPasses = options.gridPasses ?? 1;
  const localIters = options.localIters ?? 50;
  const stepShrink = options.stepShrink ?? 0.5;

  const keys = Object.keys(decisionVars).sort(); // deterministic order
  let bestVars = { ...decisionVars };
  let best = -Infinity;
  let iterations = 0;
  const history = [];

  // Helper to evaluate a full vector
  const evalVector = (vars) => {
    const params = setParams(baseParams, vars);
    const outputs = run(params);
    const feasible = constraints.every((c) => {
      try { return !!c(outputs); } catch { return false; }
    });
    const obj = feasible ? objectiveSelector(outputs) : -Infinity;
    return { vars: { ...vars }, feasible, obj, outputs };
  };

  // Coarse grid passes (optional multi-pass)
  for (let pass = 0; pass < gridPasses; pass++) {
    // Build discrete grids per variable
    const grids = keys.map((k) => {
      const b = boundsMap[k];
      const steps = Math.max(2, Math.floor(b?.steps ?? 5));
      const arr = linspace(b.lower, b.upper, steps);
      return { key: k, grid: arr };
    });

    const enumerate = (idx, acc) => {
      if (idx === grids.length) {
        iterations++;
        const res = evalVector(acc);
        history.push(res);
        if (res.obj > best) {
          best = res.obj;
          bestVars = { ...acc };
        }
        return;
      }
      const { key, grid } = grids[idx];
      for (const v of grid) {
        const next = { ...acc, [key]: v };
        enumerate(idx + 1, next);
      }
    };
    enumerate(0, { ...bestVars }); // seeded from current best
  }

  if (!isFinite(best)) {
    return {
      status: 'infeasible',
      bestVars,
      bestObjective: best,
      iterations,
      diagnostics: { reason: 'no_feasible_points', history }
    };
  }

  // Local search: coordinate-wise hill climbing with shrinking steps
  let stepSizes = {};
  for (const k of keys) {
    const b = boundsMap[k];
    stepSizes[k] = (b.upper - b.lower) / 4;
  }

  for (let i = 0; i < localIters; i++) {
    let improved = false;
    for (const k of keys) {
      const b = boundsMap[k];
      const s = stepSizes[k];
      if (!isFinite(s) || s <= 0) continue;

      const tryVals = [
        clamp(bestVars[k] + s, b.lower, b.upper),
        clamp(bestVars[k] - s, b.lower, b.upper),
      ];

      for (const v of tryVals) {
        if (v === bestVars[k]) continue;
        const candidate = { ...bestVars, [k]: v };
        iterations++;
        const res = evalVector(candidate);
        history.push(res);
        if (res.obj > best) {
          best = res.obj;
          bestVars = candidate;
          improved = true;
        }
      }
    }
    if (!improved) {
      // Shrink steps and continue
      for (const k of keys) {
        stepSizes[k] *= stepShrink;
      }
    }
  }

  return {
    status: 'success',
    bestVars,
    bestObjective: best,
    iterations,
    diagnostics: { history, stepSizes }
  };
}

// ----------------- Helpers -----------------

function isMonotone(m) {
  return m === 'increasing' || m === 'decreasing';
}

function clamp(x, lo, hi) {
  return Math.min(hi, Math.max(lo, x));
}

function linspace(a, b, n) {
  const arr = [];
  const step = (b - a) / (n - 1);
  for (let i = 0; i < n; i++) {
    arr.push(i === n - 1 ? b : a + i * step);
  }
  return arr;
}

function deepClone(obj) {
  return obj == null ? obj : JSON.parse(JSON.stringify(obj));
}

function setParam(base, key, value) {
  const obj = deepClone(base);
  const parts = key.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    if (typeof cur[p] !== 'object' || cur[p] === null) cur[p] = {};
    cur = cur[p];
  }
  cur[parts[parts.length - 1]] = value;
  return obj;
}

function setParams(base, vars) {
  let obj = deepClone(base);
  for (const [k, v] of Object.entries(vars)) {
    obj = setParam(obj, k, v);
  }
  return obj;
}

export default {
  solveForTarget,
  maximize,
};
