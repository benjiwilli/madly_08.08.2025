// Phase D: Non-invasive size budget checker for Vite builds
// - Reads vite-bundle-analyzer output if available, or dist file sizes as fallback
// - Does NOT fail CI unless ENFORCE_BUDGET=true
// - Budgets are simple and can be tuned per-route/vendor
//
// Usage:
//   1) Build: npm run build
//   2) Analyze (optional artifact): npm run analyze
//   3) Check sizes: npm run bundle-size
//
// Env:
//   ENFORCE_BUDGET=true -> exit 1 when budget exceeded
//
// Notes:
//   This script is framework-agnostic for Vite. If migrating to Next.js, replace readers to parse .next/analyze stats.

import fs from "fs";
import path from "path";
import zlib from "zlib";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Budgets (gzipped)
// Phase D: Adjust as needed; conservative defaults to encourage incremental wins.
const BUDGETS = {
  dashboard: 250 * 1024, // 250KB gz for dashboard route JS
  sharedVendors: 300 * 1024 // 300KB gz for shared vendors
};

// Helper: gzip size of a buffer
function gzipSizeSync(buf) {
  try {
    const gz = zlib.gzipSync(buf, { level: zlib.constants.Z_BEST_COMPRESSION });
    return gz.length;
  } catch {
    return buf.length; // fallback to raw size
  }
}

// Helper: safe stat
function safeReadFile(file) {
  try {
    return fs.readFileSync(file);
  } catch {
    return null;
  }
}

// Attempt 1: read vite-bundle-analyzer artifacts if present
function tryReadAnalyzerArtifacts() {
  const reportDir = path.resolve(process.cwd(), "artifacts/bundle");
  // vite-bundle-analyzer typically outputs HTML report; we will fall back to dist scanning.
  // TODO(Phase D): Wire in JSON stats if plugin supports it, then parse bundles and sizes accurately.
  const html = safeReadFile(path.join(reportDir, "report.html"));
  if (html) {
    return { hasAnalyzer: true, note: "Analyzer HTML found; budgets checked via dist scan fallback (no JSON)." };
  }
  return { hasAnalyzer: false };
}

// Fallback: scan dist assets for route/vendor chunks
function scanDist() {
  const distDir = path.resolve(process.cwd(), "dist/assets");
  if (!fs.existsSync(distDir)) {
    return { ok: false, reason: "dist/assets not found. Run `npm run build` first." };
  }

  const files = fs.readdirSync(distDir).filter(f => f.endsWith(".js") || f.endsWith(".mjs"));
  const assets = files.map(f => {
    const abs = path.join(distDir, f);
    const buf = safeReadFile(abs) || Buffer.from([]);
    const gz = gzipSizeSync(buf);
    return { file: f, path: abs, raw: buf.length, gz };
  });

  return { ok: true, assets };
}

// Heuristics to classify assets
function classify(assets) {
  const vend = [];
  const routes = [];

  for (const a of assets) {
    const name = a.file.toLowerCase();
    const isVendor = name.includes("vendor") || name.includes("vendors") || name.includes("chunk-vendors") || name.includes("vendor-");
    if (isVendor) {
      vend.push(a);
      continue;
    }

    // Route heuristic: look for "dashboard" in chunk name
    const isDashboard = name.includes("dashboard");
    routes.push({ ...a, route: isDashboard ? "dashboard" : "other" });
  }

  return { vendors: vend, routes };
}

function summarize(classification) {
  const sum = (arr) => arr.reduce((acc, x) => acc + (x.gz || 0), 0);

  const sharedVendorsGz = sum(classification.vendors);
  const dashboardChunks = classification.routes.filter(r => r.route === "dashboard");
  const dashboardGz = sum(dashboardChunks);

  return {
    sharedVendorsGz,
    dashboardGz,
    dashboardFiles: dashboardChunks.map(c => ({ file: c.file, gz: c.gz })),
    vendorFiles: classification.vendors.map(c => ({ file: c.file, gz: c.gz }))
  };
}

function formatKB(n) {
  return `${(n / 1024).toFixed(1)} KB`;
}

function main() {
  const enforce = process.env.ENFORCE_BUDGET === "true";

  const analyzer = tryReadAnalyzerArtifacts();

  const scan = scanDist();
  if (!scan.ok) {
    console.log("[Phase D] Size Budget: " + scan.reason);
    console.log("[Phase D] Tip: Run `npm run build` and optionally `npm run analyze` to generate artifacts.");
    process.exit(0); // non-failing by default
  }

  const classified = classify(scan.assets);
  const summary = summarize(classified);

  const results = [];

  // Dashboard budget
  if (summary.dashboardGz > 0) {
    const within = summary.dashboardGz <= BUDGETS.dashboard;
    results.push({
      name: "dashboard",
      gz: summary.dashboardGz,
      budget: BUDGETS.dashboard,
      within
    });
  } else {
    results.push({
      name: "dashboard",
      gz: 0,
      budget: BUDGETS.dashboard,
      within: true,
      note: "No dashboard-specific chunks detected by heuristic."
    });
  }

  // Shared vendors budget
  const withinVendors = summary.sharedVendorsGz <= BUDGETS.sharedVendors;
  results.push({
    name: "sharedVendors",
    gz: summary.sharedVendorsGz,
    budget: BUDGETS.sharedVendors,
    within: withinVendors
  });

  // Report
  console.log("=== Phase D: Bundle Size Summary (gzipped) ===");
  if (analyzer.hasAnalyzer) {
    console.log("Analyzer: vite-bundle-analyzer report detected (HTML). " + (analyzer.note || ""));
  } else {
    console.log("Analyzer: not detected. Using dist/assets scan.");
  }
  for (const r of results) {
    const status = r.within ? "OK" : "EXCEEDED";
    console.log(`- ${r.name}: ${formatKB(r.gz)} (budget ${formatKB(r.budget)}) -> ${status}${r.note ? " • " + r.note : ""}`);
  }

  // Detail files
  if (summary.dashboardFiles.length) {
    console.log("Dashboard chunks:");
    for (const f of summary.dashboardFiles) {
      console.log(`  • ${f.file} - ${formatKB(f.gz)}`);
    }
  }
  if (summary.vendorFiles.length) {
    console.log("Vendor chunks:");
    for (const f of summary.vendorFiles) {
      console.log(`  • ${f.file} - ${formatKB(f.gz)}`);
    }
  }

  const exceeded = results.some(r => !r.within);
  if (exceeded && enforce) {
    console.error("Phase D: Budget exceeded and ENFORCE_BUDGET=true, failing.");
    process.exit(1);
  } else if (exceeded) {
    console.warn("Phase D: Budget exceeded, but not enforcing. Set ENFORCE_BUDGET=true to fail CI.");
    process.exit(0);
  } else {
    console.log("Phase D: All budgets within limits.");
    process.exit(0);
  }
}

main();