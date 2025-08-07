/**
 * Comparable companies (Comps) engine with filtering, winsorization/trim, and summary stats.
 * Provides robust handling of invalid peers (N/M, negative EBITDA) and sector tagging.
 *
 * API:
 *   summarizeComps({ peers, metric, trims, filters }) => { count, median, q1, q3, trimmedMean, mean, std, usedPeers }
 *
 * Peer shape (example):
 *   {
 *     id: "PEER_TICKER",
 *     sector: "SaaS",
 *     ev: 1500000000,
 *     revenue: 150000000,
 *     ebitda: 15000000,
 *     price: 25,
 *     eps: 1.25,
 *     flags: { nm: false, stale: false, outlier: false }
 *   }
 */

import { round, makePolicy } from "./policy.js";

/**
 * @typedef {"EV/Revenue"|"EV/EBITDA"|"P/E"} MultipleType
 */

/**
 * Safe numeric guard.
 * @param {any} v
 * @returns {boolean}
 */
function isFiniteNum(v) {
  return typeof v === "number" && isFinite(v);
}

/**
 * Compute point-in-time multiple for a peer.
 * @param {MultipleType} metric
 * @param {any} peer
 * @returns {number|undefined}
 */
export function computeMultiple(metric, peer) {
  try {
    switch (metric) {
      case "EV/Revenue":
        if (!isFiniteNum(peer.ev) || !isFiniteNum(peer.revenue) || peer.revenue <= 0) return undefined;
        return peer.ev / peer.revenue;
      case "EV/EBITDA":
        if (!isFiniteNum(peer.ev) || !isFiniteNum(peer.ebitda) || peer.ebitda <= 0) return undefined;
        return peer.ev / peer.ebitda;
      case "P/E":
        if (!isFiniteNum(peer.price) || !isFiniteNum(peer.eps) || peer.eps <= 0) return undefined;
        return peer.price / peer.eps;
      default:
        return undefined;
    }
  } catch {
    return undefined;
  }
}

/**
 * Basic stats utilities.
 */
function quantile(sorted, q) {
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

function mean(arr) {
  return arr.reduce((a, b) => a + b, 0) / (arr.length || 1);
}

function stddev(arr) {
  const m = mean(arr);
  const v = mean(arr.map((x) => (x - m) ** 2));
  return Math.sqrt(v);
}

/**
 * Winsorize array at given percentiles.
 * @param {number[]} values
 * @param {{lower:number, upper:number}} limits - e.g., {lower:0.05, upper:0.95}
 */
export function winsorize(values, { lower, upper }) {
  const sorted = [...values].sort((a, b) => a - b);
  const lo = quantile(sorted, lower);
  const hi = quantile(sorted, upper);
  return values.map((v) => Math.min(Math.max(v, lo), hi));
}

/**
 * Trim array by dropping observations outside percentile range.
 * @param {number[]} values
 * @param {{lower:number, upper:number}} limits
 */
export function trim(values, { lower, upper }) {
  const sorted = [...values].sort((a, b) => a - b);
  const lo = quantile(sorted, lower);
  const hi = quantile(sorted, upper);
  return values.filter((v) => v >= lo && v <= hi);
}

/**
 * Filter peers by sector, validity, and custom flags.
 * @param {any[]} peers
 * @param {{ sector?:string, excludeNegatives?:boolean, excludeNM?:boolean, excludeFlags?:string[] }} filters
 * @param {MultipleType} metric
 * @returns {{ peer:any, multiple:number }[]}
 */
export function filterAndMapPeers(peers, filters, metric) {
  const {
    sector,
    excludeNegatives = true,
    excludeNM = true,
    excludeFlags = ["stale", "outlier"]
  } = filters || {};

  const results = [];
  for (const peer of peers || []) {
    if (sector && peer.sector && peer.sector !== sector) continue;
    if (excludeNM && peer.flags?.nm) continue;

    const mult = computeMultiple(metric, peer);
    if (!isFiniteNum(mult)) continue;
    if (excludeNegatives && mult <= 0) continue;

    const hasExcludedFlag = (excludeFlags || []).some((f) => peer.flags?.[f]);
    if (hasExcludedFlag) continue;

    results.push({ peer, multiple: mult });
  }
  return results;
}

/**
 * Summarize comps with robust options: trimming or winsorization (choose one).
 * @param {Object} args
 * @param {any[]} args.peers
 * @param {MultipleType} args.metric
 * @param {{ method?:"trim"|"winsorize"|"none", lower?:number, upper?:number }} [args.trims]
 * @param {{ sector?:string, excludeNegatives?:boolean, excludeNM?:boolean, excludeFlags?:string[] }} [args.filters]
 * @param {ReturnType<typeof makePolicy>} [args.policy]
 * @returns {{
 *   count:number,
 *   median:number|null,
 *   q1:number|null,
 *   q3:number|null,
 *   trimmedMean:number|null,
 *   mean:number|null,
 *   std:number|null,
 *   usedPeers: { id:any, multiple:number }[]
 * }}
 */
export function summarizeComps({ peers, metric, trims, filters, policy }) {
  const p = makePolicy(policy);
  const mapped = filterAndMapPeers(peers, filters, metric);
  const usedPeers = mapped.map(({ peer, multiple }) => ({ id: peer.id ?? peer.ticker ?? peer.name ?? "unknown", multiple }));
  const values = mapped.map((m) => m.multiple);

  if (values.length === 0) {
    return { count: 0, median: null, q1: null, q3: null, trimmedMean: null, mean: null, std: null, usedPeers: [] };
  }

  let working = [...values];
  const method = trims?.method ?? "trim";
  const lower = trims?.lower ?? 0.1;
  const upper = trims?.upper ?? 0.9;

  // Only apply trimming if we have enough data points
  if (working.length >= 3) {
    if (method === "trim") {
      working = trim(working, { lower, upper });
    } else if (method === "winsorize") {
      working = winsorize(working, { lower, upper });
    }
  }

  const sorted = [...working].sort((a, b) => a - b);
  const med = quantile(sorted, 0.5);
  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);

  const m = mean(working);
  const sd = stddev(working);

  // Trimmed mean: drop 10% tails by default if using 'trim'; else use mean of working
  let tMean = m;
  if (method === "trim") {
    const trimmed = trim(values, { lower, upper });
    tMean = mean(trimmed);
  }

  return {
    count: working.length,
    median: round(med, p.precision.display),
    q1: round(q1, p.precision.display),
    q3: round(q3, p.precision.display),
    trimmedMean: round(tMean, p.precision.display),
    mean: round(m, p.precision.display),
    std: round(sd, p.precision.display),
    usedPeers
  };
}

export default {
  computeMultiple,
  filterAndMapPeers,
  summarizeComps,
  winsorize,
  trim
};
