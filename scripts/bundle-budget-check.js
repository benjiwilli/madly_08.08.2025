/**
 * Simple bundle budget checker.
 * Fails CI if any JS chunk exceeds threshold or total bundle exceeds cap.
 * Expects vite-bundle-analyzer output directory at artifacts/bundle or stats JSON at dist.
 *
 * Strategy:
 * - Look for stats.json produced by vite-bundle-analyzer (if available).
 * - Fallback: scan dist/** for .js files and sum sizes.
 */

const fs = require("fs");
const path = require("path");

const BYTES_IN_KB = 1024;
const BYTES_IN_MB = 1024 * 1024;

// Budgets: adjust over time
const MAX_ENTRY_CHUNK_MB = parseFloat(process.env.BUNDLE_MAX_ENTRY_MB || "1.2"); // any single entry chunk
const MAX_ASSET_CHUNK_MB = parseFloat(process.env.BUNDLE_MAX_ASSET_MB || "0.8"); // non-entry chunks
const MAX_TOTAL_MB = parseFloat(process.env.BUNDLE_MAX_TOTAL_MB || "7"); // sum of all js assets

const ARTIFACT_DIR = path.resolve(process.cwd(), "artifacts/bundle");
const DIST_DIR = path.resolve(process.cwd(), "dist");

function toMB(bytes) {
  return bytes / BYTES_IN_MB;
}

function readJsonIfExists(file) {
  try {
    const raw = fs.readFileSync(file, "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function fileSize(filePath) {
  try {
    const st = fs.statSync(filePath);
    return st.size || 0;
  } catch {
    return 0;
  }
}

function scanDistJS(dir) {
  const files = [];
  function walk(d) {
    const entries = fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }) : [];
    for (const e of entries) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile() && /\.js(\.map)?$/.test(e.name) && !/\.map$/.test(e.name)) files.push(p);
    }
  }
  walk(dir);
  return files;
}

function checkUsingStats(statsJson) {
  let failed = false;
  const errors = [];
  let totalBytes = 0;

  // vite-bundle-analyzer stats format can vary; we handle generic "assets" list
  const assets = statsJson?.assets || statsJson?.output || [];
  for (const a of assets) {
    if (!a || typeof a !== "object") continue;
    const name = a.name || a.file || a.chunkName || "unknown";
    const bytes = typeof a.size === "number" ? a.size : 0;
    const isJS = /\.js$/.test(name);
    const isEntry = !!a.isEntry || /entry/i.test(a.type || "") || /main|index/.test(name);

    if (isJS) {
      totalBytes += bytes;
      const mb = toMB(bytes);
      if (isEntry && mb > MAX_ENTRY_CHUNK_MB) {
        failed = true;
        errors.push(`Entry chunk ${name} is ${mb.toFixed(2)} MB > ${MAX_ENTRY_CHUNK_MB} MB`);
      } else if (!isEntry && mb > MAX_ASSET_CHUNK_MB) {
        failed = true;
        errors.push(`Asset chunk ${name} is ${mb.toFixed(2)} MB > ${MAX_ASSET_CHUNK_MB} MB`);
      }
    }
  }

  const totalMB = toMB(totalBytes);
  if (totalMB > MAX_TOTAL_MB) {
    failed = true;
    errors.push(`Total JS bundle is ${totalMB.toFixed(2)} MB > ${MAX_TOTAL_MB} MB`);
  }

  return { failed, errors, totalMB: totalMB.toFixed(2) };
}

function checkUsingDist(distDir) {
  const files = scanDistJS(distDir);
  let failed = false;
  const errors = [];
  let totalBytes = 0;
  for (const f of files) {
    const size = fileSize(f);
    totalBytes += size;
    const name = path.basename(f);
    const isEntry = /(^|\/)(index|main)\-[a-f0-9]+\.js$/.test(f);
    const mb = toMB(size);
    if (isEntry && mb > MAX_ENTRY_CHUNK_MB) {
      failed = true;
      errors.push(`Entry chunk ${name} is ${mb.toFixed(2)} MB > ${MAX_ENTRY_CHUNK_MB} MB`);
    } else if (!isEntry && mb > MAX_ASSET_CHUNK_MB) {
      failed = true;
      errors.push(`Asset chunk ${name} is ${mb.toFixed(2)} MB > ${MAX_ASSET_CHUNK_MB} MB`);
    }
  }
  const totalMB = toMB(totalBytes);
  if (totalMB > MAX_TOTAL_MB) {
    failed = true;
    errors.push(`Total JS bundle is ${totalMB.toFixed(2)} MB > ${MAX_TOTAL_MB} MB`);
  }
  return { failed, errors, totalMB: totalMB.toFixed(2) };
}

function main() {
  // Try artifacts/bundle/stats.json first
  const statsPath = path.join(ARTIFACT_DIR, "stats.json");
  let result = null;
  const stats = readJsonIfExists(statsPath);
  if (stats) {
    result = checkUsingStats(stats);
  } else {
    // Fallback to scanning dist
    result = checkUsingDist(DIST_DIR);
  }

  if (!result) {
    console.log("No analyzer stats or dist assets found. Skipping budget check.");
    process.exit(0);
  }

  if (result.failed) {
    console.error("Bundle budget exceeded:");
    for (const e of result.errors) console.error(" -", e);
    process.exit(1);
  } else {
    console.log(`Bundle budget OK. Total JS ~${result.totalMB} MB`);
    process.exit(0);
  }
}

main();
