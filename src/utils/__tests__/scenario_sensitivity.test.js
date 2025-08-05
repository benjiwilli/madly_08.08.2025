/* eslint-env jest */
import { createScenario, listScenarios, getScenario, updateScenario, deleteScenario, diff as diffScenarios, serialize, deserialize, _internal as _scn } from '../valuation/scenarioManager';
import { oneWay, twoWay, tornado, vectorize, _internal as _sens } from '../valuation/sensitivity';

// Deterministic mock run engine returning common KPIs for selector
const run = (params) => {
  // Simple deterministic function: equityValue = a*leverage + b*exitMultiple + c
  const lev = Number(params.leverage ?? 3);
  const ex = Number(params.exitMultiple ?? 8);
  const base = Number(params.base ?? 100);
  const equityValue = base + 50 * lev + 25 * ex;
  const irr = 0.10 + 0.01 * (lev - 3) + 0.005 * (ex - 8);
  const moic = 1 + 0.1 * (ex - 8) + 0.2 * (lev - 3);
  return { equityValue, IRR: irr, MOIC: moic };
};

describe('scenarioManager', () => {
  test('create/list/get scenario deterministic id', () => {
    const s1 = createScenario('Base', { leverage: 3, exitMultiple: 8, base: 100 }, { tag: 'v1' });
    const s2 = createScenario('Base', { leverage: 3, exitMultiple: 8, base: 100 }, { tag: 'v1' });
    expect(s1.id).toBe(s2.id);
    const all = listScenarios();
    expect(all.find(x => x.id === s1.id)).toBeTruthy();
    expect(getScenario(s1.id)).toEqual(s1);
  });

  test('update scenario recomputes id on param change; rename keeps logic', () => {
    const s = createScenario('Case A', { leverage: 4, exitMultiple: 10 }, { note: 'a' });
    const renamed = updateScenario(s.id, { name: 'Case A - renamed' });
    expect(renamed.id).not.toBe(undefined);
    // renaming without params change will still recompute id from payload; allow id to change deterministically
    const changed = updateScenario(renamed.id, { params: { leverage: 5, exitMultiple: 10 } });
    expect(changed.id).not.toBe(renamed.id);
    expect(changed.params.leverage).toBe(5);
  });

  test('diff scenarios with numeric deltas', () => {
    const sA = createScenario('A', { leverage: 3, exitMultiple: 8, nested: { x: 5 } });
    const sB = createScenario('B', { leverage: 4, exitMultiple: 6, nested: { x: 7 } });
    const d = diffScenarios(sA, sB);
    expect(d.leverage.delta).toBeCloseTo(1);
    expect(d.exitMultiple.delta).toBeCloseTo(-2);
    expect(d.nested.x.delta).toBeCloseTo(2);
  });

  test('serialize/deserialize round-trip', () => {
    const blob = serialize();
    const before = listScenarios();
    const loaded = deserialize(blob);
    expect(loaded.length).toBe(before.length);
    // ids are stable via buildId / provided id
    expect(loaded.map(s => s.id).sort()).toEqual(before.map(s => s.id).sort());
  });

  test('delete scenario', () => {
    const s = createScenario('ToDelete', { leverage: 2, exitMultiple: 7 });
    expect(getScenario(s.id)).toBeTruthy();
    const ok = deleteScenario(s.id);
    expect(ok).toBe(true);
    expect(getScenario(s.id)).toBeUndefined();
  });

  test('internal hash is stable', () => {
    const h1 = _scn.stableHash({ a: 1, b: { c: 2 } });
    const h2 = _scn.stableHash({ b: { c: 2 }, a: 1 });
    expect(h1).toBe(h2);
  });
});

describe('sensitivity oneWay', () => {
  test('produces ordered rows and deltas', () => {
    const base = { leverage: 3, exitMultiple: 8, base: 100 };
    const values = [2, 3, 4, 5];
    const rows = oneWay(base, 'leverage', values, run);
    expect(rows).toHaveLength(values.length);
    expect(rows[0].value).toBe(2);
    // Delta from base leverage=3
    const baseOut = run(base);
    const out2 = run({ ...base, leverage: 2 });
    expect(rows[0].delta).toBeCloseTo(_sens.defaultSelector(out2) - _sens.defaultSelector(baseOut));
    expect(rows[0].provenance.baseHash).toBeDefined();
    expect(rows[0].provenance.overridesHash).toBeDefined();
  });
});

describe('sensitivity twoWay', () => {
  test('matrix shape and provenance', () => {
    const base = { leverage: 3, exitMultiple: 8, base: 100 };
    const xs = [7, 8, 9];
    const ys = [2, 3, 4];
    const res = twoWay(base, 'exitMultiple', xs, 'leverage', ys, run);
    expect(res.x).toEqual(xs);
    expect(res.y).toEqual(ys);
    expect(res.grid.length).toBe(ys.length);
    expect(res.grid[0].length).toBe(xs.length);
    expect(res.deltaGrid.length).toBe(ys.length);
    expect(res.provenance[1][2].baseHash).toBeDefined();
  });
});

describe('sensitivity tornado', () => {
  test('orders by absolute impact and labels direction', () => {
    const base = { leverage: 3, exitMultiple: 8, base: 100 };
    const ranges = {
      leverage: { minus: 2, plus: 5 },
      exitMultiple: { minus: 6, plus: 10 }
    };
    const rows = tornado(base, ranges, run);
    expect(rows.length).toBe(2);
    // leverage likely larger impact than exitMultiple in this mock (50 per lev vs 25 per ex)
    expect(rows[0].key).toBe('leverage');
    expect(['positive', 'negative', 'mixed', 'flat']).toContain(rows[0].direction);
    expect(rows[0].impactAbs).toBeGreaterThanOrEqual(rows[1].impactAbs);
  });
});

describe('sensitivity vectorize', () => {
  test('runs in chunks and supports abort', async () => {
    const tasks = Array.from({ length: 50 }, (_, i) => ({ params: { leverage: 2 + (i % 4), exitMultiple: 7 + (i % 3) } }));
    const signal = { aborted: false };
    const out = await vectorize(tasks, run, { chunkSize: 10, signal });
    expect(out.length).toBe(50);

    // abort mid-way
    const signal2 = { aborted: false };
    const p = vectorize(tasks, run, { chunkSize: 10, signal: signal2 });
    // abort after a tick
    signal2.aborted = true;
    const out2 = await p;
    expect(out2.length).toBeLessThanOrEqual(10);
  });
});
