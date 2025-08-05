/**
 * Append-only audit log with deterministic runId and lineage metadata.
 * - Generates runId from a stable hash of inputs + timestamp bucket.
 * - Writes entries to an in-memory buffer (injectable sink for future persistence).
 * - Thread runId through valuation computations to ensure traceability.
 *
 * Usage:
 *   const { runId } = beginRun({ module: "valuation-core/dcf", inputs });
 *   logEvent(runId, "computeWACC", { inputs, outputs });
 *   endRun(runId, { status: "ok" });
 */

import { makePolicy } from "../valuation-core/policy.js";

/**
 * Simple deterministic string hash (FNV-1a variant).
 * @param {string} str
 */
export function hashString(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return ("00000000" + h.toString(16)).slice(-8);
}

/**
 * Stable stringify that sorts object keys to avoid nondeterministic ordering.
 * @param {any} value
 */
export function stableStringify(value) {
  const cache = new Set();
  const str = JSON.stringify(
    value,
    function replacer(key, val) {
      if (val && typeof val === "object") {
        if (cache.has(val)) return "[Circular]";
        cache.add(val);
        if (!Array.isArray(val)) {
          const sorted = {};
          Object.keys(val)
            .sort()
            .forEach((k) => (sorted[k] = val[k]));
          return sorted;
        }
      }
      return val;
    }
  );
  cache.clear();
  return str;
}

/**
 * Generate a deterministic runId using input hash + time bucket (minute precision).
 * @param {any} inputs
 */
export function makeRunId(inputs) {
  const isoMinute = new Date().toISOString().slice(0, 16); // YYYY-MM-DDTHH:MM
  const hash = hashString(stableStringify(inputs));
  return `${isoMinute}-${hash}`;
}

/** @typedef {"info"|"warn"|"error"} Level */

const _buffer = [];
let _sink = null; // optional external sink function

/**
 * Set an external sink: (entry) => void. E.g., persist to server/API or localStorage.
 * @param {(entry:any)=>void} sink
 */
export function setSink(sink) {
  _sink = sink;
}

/**
 * Begin a run and record header metadata.
 * @param {{ module:string, inputs:any, tags?:Record<string,string>, policy?:ReturnType<typeof makePolicy> }} args
 */
export function beginRun({ module, inputs, tags, policy }) {
  const p = makePolicy(policy);
  const runId = makeRunId({ module, inputs, tags, policy: p });
  const entry = {
    runId,
    ts: new Date().toISOString(),
    type: "begin",
    module,
    tags: tags || {},
    inputs
  };
  _buffer.push(entry);
  if (_sink) try { _sink(entry); } catch {}
  return { runId };
}

/**
 * Append an event within a run.
 * @param {string} runId
 * @param {string} step - e.g., "computeWACC"
 * @param {any} payload - arbitrary JSON-serializable data
 * @param {Level} [level="info"]
 */
export function logEvent(runId, step, payload, level = "info") {
  const entry = {
    runId,
    ts: new Date().toISOString(),
    type: "event",
    level,
    step,
    payload
  };
  _buffer.push(entry);
  if (_sink) try { _sink(entry); } catch {}
  return entry;
}

/**
 * End a run with summary status.
 * @param {string} runId
 * @param {{ status:"ok"|"error", summary?:any }} payload
 */
export function endRun(runId, payload) {
  const entry = {
    runId,
    ts: new Date().toISOString(),
    type: "end",
    ...payload
  };
  _buffer.push(entry);
  if (_sink) try { _sink(entry); } catch {}
  return entry;
}

/**
 * Retrieve audit entries, optionally filtered by runId.
 * @param {string} [runId]
 */
export function getEntries(runId) {
  if (!runId) return [..._buffer];
  return _buffer.filter((e) => e.runId === runId);
}

/**
 * Clear the in-memory buffer (for tests). Not exposed in UI flows.
 */
export function _clear() {
  _buffer.length = 0;
}

export default {
  setSink,
  beginRun,
  logEvent,
  endRun,
  getEntries,
  _clear,
  makeRunId,
  stableStringify,
  hashString
};
