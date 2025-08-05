/**
 * Portfolio-grade scenario primitives with deterministic keys, presets, and diffs.
 * Provides bull/base/bear scaffolding, hashing for cache keys, and utilities to apply
 * scenarios across engines (e.g., DCF, Comps) in a reproducible manner.
 */

import { makePolicy } from "../valuation-core/policy.js";
import { hashString, stableStringify } from "../audit/auditLog.js";

/**
 * @typedef {Object} Scenario
 * @property {string} id - stable id (hash) for the scenario definition
 * @property {string} name - human-friendly name
 * @property {Record<string, any>} assumptions - key-value inputs (e.g., { wacc:0.09, g:0.025 })
 * @property {Record<string, string>} [tags] - semantic labels, e.g., { preset:"base", sector:"SaaS" }
 * @property {string} version - semantic version of the scenario shape/rules ("1.0.0")
 */

/**
 * Create a deterministic scenario id from its assumptions and tags.
 * @param {Omit<Scenario, "id">} s
 */
export function makeScenarioId(s) {
  return hashString(stableStringify({ name: s.name, assumptions: s.assumptions, tags: s.tags, version: s.version }));
}

/**
 * Build a scenario and attach a deterministic id.
 * @param {Omit<Scenario, "id">} s
 * @returns {Scenario}
 */
export function buildScenario(s) {
  return { ...s, id: makeScenarioId(s) };
}

/**
 * Minimal in-memory scenario registry. Replace with persistent store later.
 */
const _store = new Map(); // id -> Scenario

/**
 * Upsert a scenario into the registry.
 * @param {Scenario} scenario
 * @returns {Scenario}
 */
export function upsertScenario(scenario) {
  _store.set(scenario.id, scenario);
  return scenario;
}

/**
 * Get a scenario by id.
 * @param {string} id
 * @returns {Scenario | undefined}
 */
export function getScenario(id) {
  return _store.get(id);
}

/**
 * List all scenarios.
 * @returns {Scenario[]}
 */
export function listScenarios() {
  return Array.from(_store.values());
}

/**
 * Compute a shallow diff between two scenario assumptions (for tornado inputs, etc).
 * @param {Record<string, any>} a
 * @param {Record<string, any>} b
 * @returns {{ added: string[], removed: string[], changed: string[] }}
 */
export function diffAssumptions(a, b) {
  const keysA = new Set(Object.keys(a || {}));
  const keysB = new Set(Object.keys(b || {}));
  const added = [...keysB].filter((k) => !keysA.has(k));
  const removed = [...keysA].filter((k) => !keysB.has(k));
  const changed = [...keysA].filter((k) => keysB.has(k) && a[k] !== b[k]);
  return { added, removed, changed };
}

/**
 * Preset templates for bull/base/bear with sector-agnostic, policy-compatible fields.
 * Callers can enrich/override assumptions.
 * @param {Object} args
 * @param {number} [args.baseWacc=0.09]
 * @param {number} [args.baseG=0.025]
 * @param {number} [args.deltaWacc=0.015] - +/- adjustment for bull/bear
 * @param {number} [args.deltaG=0.005] - +/- adjustment for bull/bear
 * @param {ReturnType<typeof makePolicy>} [args.policy]
 */
export function scenarioPresets({
  baseWacc = 0.09,
  baseG = 0.025,
  deltaWacc = 0.015,
  deltaG = 0.005,
  policy
} = {}) {
  const p = makePolicy(policy);
  const base = buildScenario({
    name: "Base Case",
    version: "1.0.0",
    assumptions: { wacc: baseWacc, g: baseG, midYear: !!p.date.midYearConvention },
    tags: { preset: "base" }
  });

  const bull = buildScenario({
    name: "Bull Case",
    version: "1.0.0",
    assumptions: { wacc: Math.max(0, baseWacc - deltaWacc), g: baseG + deltaG, midYear: !!p.date.midYearConvention },
    tags: { preset: "bull" }
  });

  const bear = buildScenario({
    name: "Bear Case",
    version: "1.0.0",
    assumptions: { wacc: baseWacc + deltaWacc, g: Math.max(0, baseG - deltaG), midYear: !!p.date.midYearConvention },
    tags: { preset: "bear" }
  });

  return { bull, base, bear };
}

/**
 * Deterministic cache key for expensive computations keyed by engine + inputs.
 * @param {string} engineKey - e.g., "dcf:fcff"
 * @param {any} inputs - JSON-serializable
 */
export function makeCacheKey(engineKey, inputs) {
  return `${engineKey}:${hashString(stableStringify(inputs))}`;
}

/**
 * Apply a scenario to a base input object, shallowly overriding matching keys.
 * @template T
 * @param {T} baseInputs
 * @param {Scenario} scenario
 * @returns {T}
 */
export function applyScenario(baseInputs, scenario) {
  return { ...baseInputs, ...scenario.assumptions };
}

export default {
  buildScenario,
  upsertScenario,
  getScenario,
  listScenarios,
  diffAssumptions,
  scenarioPresets,
  makeScenarioId,
  makeCacheKey,
  applyScenario
};
