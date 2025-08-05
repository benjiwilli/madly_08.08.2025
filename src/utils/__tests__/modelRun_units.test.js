import { describe, it, expect } from '@jest/globals';
import { toEnginePercent, toUiPercent } from '../../utils/valuation/units';
import {
  stableHash,
  captureRun,
  diffRuns,
  validateAgainstSchema,
  validateRunPayload,
  exportRun,
  importRun,
} from '../../utils/valuation/modelRun';

describe('units.js conversions', () => {
  it('toEnginePercent converts percent to decimal', () => {
    expect(toEnginePercent(5)).toBeCloseTo(0.05, 12);
    expect(toEnginePercent(0)).toBe(0);
    expect(toEnginePercent(null)).toBeNull();
    expect(toEnginePercent(undefined)).toBeUndefined();
  });

  it('toUiPercent converts decimal to percent', () => {
    expect(toUiPercent(0.05)).toBeCloseTo(5, 12);
    expect(toUiPercent(0)).toBe(0);
    expect(toUiPercent(null)).toBeNull();
    expect(toUiPercent(undefined)).toBeUndefined();
  });

  it('round-trip retains value approximately', () => {
    const vals = [0, 1, 7.5, -3.25, 100];
    vals.forEach((p) => {
      const dec = toEnginePercent(p);
      const back = toUiPercent(dec);
      expect(back).toBeCloseTo(p, 12);
    });
  });
});

describe('modelRun stableHash', () => {
  it('stable across key order changes', async () => {
    const a = { x: 1, y: { z: 2, a: 3 } };
    const b = { y: { a: 3, z: 2 }, x: 1 };
    const h1 = await stableHash(a, { engineName: 'engine', engineVersion: '1.0.0', seed: 42 });
    const h2 = await stableHash(b, { engineName: 'engine', engineVersion: '1.0.0', seed: 42 });
    expect(h1).toBe(h2);
  });

  it('changes when seed changes', async () => {
    const value = { a: 1 };
    const h1 = await stableHash(value, { engineName: 'e', engineVersion: '1', seed: 1 });
    const h2 = await stableHash(value, { engineName: 'e', engineVersion: '1', seed: 2 });
    expect(h1).not.toBe(h2);
  });

  it('changes when engineVersion changes', async () => {
    const value = { a: 1 };
    const h1 = await stableHash(value, { engineName: 'e', engineVersion: '1', seed: 1 });
    const h2 = await stableHash(value, { engineName: 'e', engineVersion: '2', seed: 1 });
    expect(h1).not.toBe(h2);
  });
});

describe('captureRun', () => {
  it('produces id = hash and ISO timestamp', async () => {
    const run = await captureRun({
      inputs: { rate: 0.08, years: 5 },
      engineName: 'DCF',
      engineVersion: '2.1.0',
      seed: 123,
      outputs: { npv: 100.25, irr: 0.142 },
      metadata: { scenario: 'Base' },
      versions: { uiVersion: '2025.08.01', libVersion: '0.1.0' },
    });

    expect(run.id).toBe(run.hash);
    expect(typeof run.hash).toBe('string');
    expect(new Date(run.timestamp).toISOString()).toBe(run.timestamp);
    expect(run.version.engineName).toBe('DCF');
    expect(run.version.engineVersion).toBe('2.1.0');
    expect(run.inputs).toEqual({ rate: 0.08, years: 5 });
    expect(run.outputs).toEqual({ npv: 100.25, irr: 0.142 });
    expect(run.metadata).toEqual({ scenario: 'Base' });
  });

  it('hash stable given same payload, version, and seed', async () => {
    const a = await captureRun({
      inputs: { a: 1, b: [1, 2, 3] },
      engineName: 'X',
      engineVersion: '1.0.0',
      seed: 42,
      outputs: { r: 10 },
    });
    const b = await captureRun({
      inputs: { b: [1, 2, 3], a: 1 }, // order flipped
      engineName: 'X',
      engineVersion: '1.0.0',
      seed: 42,
      outputs: { r: 10 },
    });
    expect(a.hash).toBe(b.hash);
  });
});

describe('diffRuns', () => {
  it('detects added, removed, and changed primitives', () => {
    const a = { inputs: { x: 1 }, outputs: { y: 2 } };
    const b = { inputs: { x: 2, z: 9 }, outputs: { } };

    const diff = diffRuns(a, b, { epsilon: 1e-12 });
    // inputs: x changed, z added; outputs: y removed
    const pathsInputs = diff.inputs.map(d => d.path).sort();
    expect(pathsInputs).toEqual(['x', 'z']);

    const kindsInputs = Object.fromEntries(diff.inputs.map(d => [d.path, d.kind]));
    expect(kindsInputs['x']).toBe('changed');
    expect(kindsInputs['z']).toBe('added');

    const pathsOutputs = diff.outputs.map(d => d.path).sort();
    expect(pathsOutputs).toContain('y');
    expect(diff.outputs.find(d => d.path === 'y')?.kind).toBe('removed');
  });

  it('handles numeric epsilon tolerance', () => {
    const a = { inputs: { r: 0.1000000001 }, outputs: {} };
    const b = { inputs: { r: 0.1 }, outputs: {} };
    const diffTight = diffRuns(a, b, { epsilon: 1e-12 });
    expect(diffTight.inputs.find(d => d.path === 'r')).toBeUndefined();
  });

  it('diffs arrays including length change and element-wise differences', () => {
    const a = { inputs: { arr: [1, 2, 3] }, outputs: { out: [0, 1] } };
    const b = { inputs: { arr: [1, 2, 4, 5] }, outputs: { out: [0] } };
    const diff = diffRuns(a, b);

    // length difference signals presence
    expect(diff.inputs.find(d => d.path === 'arr.length')).toBeDefined();
    // element-wise at index 2 and 3
    expect(diff.inputs.find(d => d.path === 'arr.2')).toBeDefined();
    expect(diff.inputs.find(d => d.path === 'arr.3')).toBeDefined();

    expect(diff.outputs.find(d => d.path === 'out.length')).toBeDefined();
  });
});

describe('schema validation', () => {
  const inputSchema = {
    type: 'object',
    required: true,
    shape: {
      rate: { type: 'number', required: true, min: 0, max: 1 },
      years: { type: 'number', required: true, min: 1, max: 100 },
      method: { type: 'string', enum: ['base', 'bull', 'bear'], required: false },
      shocks: { type: 'array', items: { type: 'number' }, required: false, nullable: true },
    },
  };

  const outputSchema = {
    type: 'object',
    required: true,
    shape: {
      npv: { type: 'number', required: true },
      irr: { type: 'number', required: true },
      details: {
        type: 'object',
        required: false,
        shape: {
          cashflows: { type: 'array', items: { type: 'number' } },
        },
      },
    },
  };

  it('validateAgainstSchema catches type and bounds errors', () => {
    const badInputs = { rate: 1.2, years: 0 }; // out of bounds
    const res = validateAgainstSchema(badInputs, inputSchema, 'inputs');
    expect(res.valid).toBe(false);
    expect(res.errors.join(' ')).toMatch(/min|max/);
  });

  it('validateRunPayload flags missing version info', () => {
    const payload = {
      inputs: { rate: 0.1, years: 5 },
      outputs: { npv: 10, irr: 0.1 },
      version: { engineName: 'x' }, // engineVersion missing
    };
    const res = validateRunPayload(payload, inputSchema, outputSchema);
    expect(res.valid).toBe(false);
    expect(res.errors.join(' ')).toMatch(/engineVersion/);
  });

  it('validateRunPayload passes correct payload', () => {
    const payload = {
      inputs: { rate: 0.1, years: 5, method: 'base', shocks: [0.01, -0.02] },
      outputs: { npv: 10, irr: 0.1, details: { cashflows: [1, 2, 3] } },
      version: { engineName: 'DCF', engineVersion: '1.0.0' },
    };
    const res = validateRunPayload(payload, inputSchema, outputSchema);
    expect(res.valid).toBe(true);
    expect(res.errors.length).toBe(0);
  });
});

describe('export/import run', () => {
  it('round-trips via exportRun/importRun', async () => {
    const run = await captureRun({
      inputs: { rate: 0.1, years: 3 },
      engineName: 'DCF',
      engineVersion: '1.0.0',
      seed: 7,
      outputs: { npv: 5 },
      metadata: { note: 'test' },
    });
    const json = exportRun(run);
    const parsed = importRun(json);
    expect(parsed.hash).toBe(run.hash);
    expect(parsed.id).toBe(run.id);
    expect(parsed.inputs).toEqual(run.inputs);
    expect(parsed.outputs).toEqual(run.outputs);
  });
});
