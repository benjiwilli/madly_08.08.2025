/**
 * Market data adapters with caching, validation, and deterministic fallbacks.
 * Provides risk-free rate, ERP, and beta estimation scaffolds suitable for IC workflows.
 *
 * Design:
 *  - Input schema validation with strict ranges.
 *  - In-memory TTL cache with circuit breaker and fallback values.
 *  - Deterministic fallback seeded by tickers to avoid large swings when offline.
 *  - OLS beta estimation placeholder with guardrails.
 */

import { makePolicy } from "../valuation-core/policy.js";
import { validateNumber, validateRate01, validateOrThrow } from "../data/schema.js";
import { hashString, stableStringify } from "../audit/auditLog.js";

/**
 * @typedef {Object} FetchOptions
 * @property {number} [timeoutMs=4000]
 * @property {number} [ttlMs=5*60*1000]
 * @property {number} [circuitBreakerFailures=3]
 * @property {ReturnType<typeof makePolicy>} [policy]
 */

const _cache = new Map(); // key -> { ts:number, data:any }
const _failCounts = new Map(); // key -> number

function now() {
  return Date.now();
}

function cacheGet(key, ttlMs) {
  const hit = _cache.get(key);
  if (!hit) return null;
  if (now() - hit.ts > ttlMs) {
    _cache.delete(key);
    return null;
  }
  return hit.data;
}

function cacheSet(key, data) {
  _cache.set(key, { ts: now(), data });
}

function failCountInc(key) {
  const n = (_failCounts.get(key) || 0) + 1;
  _failCounts.set(key, n);
  return n;
}

function failCountReset(key) {
  _failCounts.set(key, 0);
}

/**
 * Deterministic fallback number in [min,max], seeded by a string.
 * @param {string} seed
 * @param {number} min
 * @param {number} max
 */
function seededFallback(seed, min, max) {
  const h = parseInt(hashString(seed), 16) / 0xffffffff;
  return min + (max - min) * h;
}

/**
 * Simulated HTTP fetch with timeout (placeholder; replace with real API).
 * @param {string} url
 * @param {number} timeoutMs
 */
async function httpGet(url, timeoutMs) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), timeoutMs);
    // Placeholder: no real network calls; resolve null to force fallback.
    clearTimeout(t);
    resolve(null);
  });
}

/**
 * Validate ERP in a reasonable band [0,0.12].
 * @param {number} erp
 */
function validateErp(erp) {
  const issues = validateNumber("erp", erp, { min: 0, max: 0.12 });
  if (issues.length) throw new Error(issues.map((i) => `${i.field}: ${i.message}`).join("; "));
}

/**
 * Validate risk-free short rate [0,0.08] typical band; adjust as needed.
 * @param {number} rf
 */
function validateRf(rf) {
  const issues = validateNumber("rf", rf, { min: 0, max: 0.08 });
  if (issues.length) throw new Error(issues.map((i) => `${i.field}: ${i.message}`).join("; "));
}

/**
 * Retrieve risk-free rate (e.g., 10y Treasury) with caching and fallback.
 * @param {{ tenor?: "3M"|"2Y"|"5Y"|"10Y"|"30Y" }} params
 * @param {FetchOptions} [opts]
 * @returns {Promise<number>} decimal rate
 */
export async function getRiskFreeRate(params = {}, opts = {}) {
  const { tenor = "10Y" } = params;
  const { timeoutMs = 4000, ttlMs = 5 * 60 * 1000, circuitBreakerFailures = 3 } = opts;
  const key = `rf:${tenor}`;
  const cached = cacheGet(key, ttlMs);
  if (cached != null) return cached;

  if ((_failCounts.get(key) || 0) >= circuitBreakerFailures) {
    const fb = seededFallback(key, 0.02, 0.05);
    cacheSet(key, fb);
    return fb;
  }

  try {
    // Replace URL with actual data provider
    const url = `https://api.example.com/market/rf?tenor=${encodeURIComponent(tenor)}`;
    const res = await httpGet(url, timeoutMs);
    // Placeholder: simulate no data -> fallback
    if (!res) throw new Error("no data");

    const rf = Number(res.rate);
    validateRf(rf);
    cacheSet(key, rf);
    failCountReset(key);
    return rf;
  } catch (e) {
    const n = failCountInc(key);
    const fb = seededFallback(key, 0.02, 0.05);
    cacheSet(key, fb);
    return fb;
  }
}

/**
 * Retrieve Equity Risk Premium with caching and fallback.
 * @param {{ region?:"US"|"EU"|"GLOBAL" }} params
 * @param {FetchOptions} [opts]
 * @returns {Promise<number>} decimal premium
 */
export async function getERP(params = {}, opts = {}) {
  const { region = "US" } = params;
  const { timeoutMs = 4000, ttlMs = 5 * 60 * 1000, circuitBreakerFailures = 3 } = opts;
  const key = `erp:${region}`;
  const cached = cacheGet(key, ttlMs);
  if (cached != null) return cached;

  if ((_failCounts.get(key) || 0) >= circuitBreakerFailures) {
    const fb = seededFallback(key, 0.04, 0.07);
    cacheSet(key, fb);
    return fb;
  }

  try {
    const url = `https://api.example.com/market/erp?region=${encodeURIComponent(region)}`;
    const res = await httpGet(url, timeoutMs);
    if (!res) throw new Error("no data");
    const erp = Number(res.erp);
    validateErp(erp);
    cacheSet(key, erp);
    failCountReset(key);
    return erp;
  } catch (e) {
    const n = failCountInc(key);
    const fb = seededFallback(key, 0.04, 0.07);
    cacheSet(key, fb);
    return fb;
  }
}

/**
 * Estimate beta via OLS on historical returns (placeholder stub with guards).
 * In production, supply arrays of market and asset returns.
 * @param {{ assetReturns:number[], marketReturns:number[] }} data
 * @returns {{ beta:number, r2:number }}
 */
export function estimateBetaOLS({ assetReturns, marketReturns }) {
  validateOrThrow(assetReturns, (arr) => (Array.isArray(arr) && arr.length > 1 ? [] : [{ level: "error", field: "assetReturns", message: "non-empty array required" }]));
  validateOrThrow(marketReturns, (arr) => (Array.isArray(arr) && arr.length === assetReturns.length ? [] : [{ level: "error", field: "marketReturns", message: "length mismatch" }]));

  // Guard against zero variance
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const ma = mean(assetReturns);
  const mm = mean(marketReturns);
  const cov = assetReturns.reduce((acc, a, i) => acc + (a - ma) * (marketReturns[i] - mm), 0) / (assetReturns.length - 1);
  const varM = marketReturns.reduce((acc, r) => acc + (r - mm) ** 2, 0) / (marketReturns.length - 1);
  const beta = varM > 0 ? cov / varM : 1.0;
  const r2 = varM > 0 ? Math.min(1, Math.max(0, (cov ** 2) / (varM * (assetReturns.reduce((acc, r) => acc + (r - ma) ** 2, 0) / (assetReturns.length - 1))))) : 0;

  return { beta, r2 };
}

/**
 * Convenience: get market-cap weighted sector beta fallback when OLS unavailable.
 * @param {{ sector:string }} params
 */
export function getSectorBetaFallback({ sector }) {
  // Simple deterministic mapping; replace with dataset in production.
  const base = {
    "SaaS": 1.2,
    "Fin": 1.0,
    "Energy": 1.3,
    "Consumer": 0.9,
    "Industrial": 1.1
  };
  const seed = sector || "GLOBAL";
  const delta = seededFallback(`beta:${seed}`, -0.1, 0.1);
  return (base[sector] ?? 1.0) + delta;
}

export default {
  getRiskFreeRate,
  getERP,
  estimateBetaOLS,
  getSectorBetaFallback
};
