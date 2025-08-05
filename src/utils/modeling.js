/**
 * Lightweight modeling utilities for the Financial Model Builder
 * - Named range registry helpers
 * - Formula helpers (very small subset)
 * - CSV parsing/formatting
 * - Display formatting for currency/percent
 *
 * Non-invasive: does not pull heavy deps (e.g., SheetJS). XLSX can be added later.
 */

// -------------------- Named Ranges --------------------

/**
 * Create a normalized map for named ranges.
 * Example shape:
 *  {
 *    WACC: { cellKey: 'B2', sheet: 'Main' },
 *    EBITDA_MARGIN: { cellKey: 'B3', sheet: 'Main' }
 *  }
 */
export function createNamedRangeMap(initial = {}) {
  const map = {};
  for (const k of Object.keys(initial || {})) {
    const name = sanitizeName(k);
    if (name) {
      const entry = initial[k];
      map[name] = {
        cellKey: entry?.cellKey ?? entry,
        sheet: entry?.sheet ?? 'Main',
      };
    }
  }
  return map;
}

export function addOrUpdateNamedRange(map, name, cellKey, sheet = 'Main') {
  const n = sanitizeName(name);
  if (!n) return { ...map };
  return {
    ...map,
    [n]: { cellKey, sheet },
  };
}

export function removeNamedRange(map, name) {
  const n = sanitizeName(name);
  if (!n || !map[n]) return { ...map };
  const next = { ...map };
  delete next[n];
  return next;
}

export function sanitizeName(name) {
  if (!name || typeof name !== 'string') return null;
  // Disallow spaces and special symbols except underscore; normalize to upper snake.
  const trimmed = name.trim();
  if (!trimmed) return null;
  return trimmed.replace(/\s+/g, '_').replace(/[^A-Za-z0-9_]/g, '').toUpperCase();
}

export function resolveNamedReference(namedRanges, token) {
  const n = sanitizeName(token);
  if (!n) return null;
  return namedRanges?.[n] ?? null;
}

// -------------------- Formula Helpers (tiny subset) --------------------
/**
 * Minimal evaluator scaffold. Intentionally simplistic:
 *  - Supports references to named ranges as tokens (e.g., "=WACC * 2")
 *  - Supports + - * / and parentheses
 * Any real engine should be swapped in later; here we only offer a safe placeholder.
 */
export function evaluateFormula(formula, { getCellValueByKey, namedRanges }) {
  if (!formula || typeof formula !== 'string') return null;
  if (!formula.startsWith('=')) return null;

  // Tokenize by non-alphanumeric to find possible named tokens
  const tokens = formula.slice(1).match(/[A-Za-z_][A-Za-z0-9_]*|\d+(\.\d+)?|[()+\-*/]/g);
  if (!tokens) return null;

  // Replace named tokens with underlying numeric values, if resolvable
  const replaced = tokens
    .map((t) => {
      // numeric or operator or parenthesis
      if (/^\d+(\.\d+)?$/.test(t) || /^[()+\-*/]$/.test(t)) return t;

      // Try resolve named range
      const ref = resolveNamedReference(namedRanges, t);
      if (ref?.cellKey) {
        const val = toNumberSafe(getCellValueByKey(ref.cellKey));
        return String(val ?? 0);
      }
      // If unresolved name, treat as 0 but annotate
      return '0';
    })
    .join(' ');

  try {
    // eslint-disable-next-line no-new-func
    const result = Function(`"use strict"; return (${replaced});`)();
    return typeof result === 'number' && Number.isFinite(result) ? result : null;
  } catch {
    return null;
  }
}

function toNumberSafe(v) {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') {
    const s = v.replace(/[$,%\s]/g, '');
    const n = Number(s);
    return Number.isNaN(n) ? null : n;
  }
  return null;
}

// -------------------- CSV Helpers --------------------

export function toCSV(grid, { columns = 26, rows = 100 } = {}) {
  // grid is a map like { 'A1': { value, formula, displayFormat }, ... }
  const lines = [];
  for (let r = 1; r <= rows; r++) {
    const rowVals = [];
    for (let c = 0; c < columns; c++) {
      const col = colIndexToName(c);
      const key = `${col}${r}`;
      const cell = grid[key];
      const out = cell?.value ?? '';
      rowVals.push(csvEscape(String(out)));
    }
    lines.push(rowVals.join(','));
  }
  return lines.join('\n');
}

export function fromCSV(text) {
  const lines = text.split(/\r?\n/);
  const grid = {};
  for (let r = 0; r < lines.length; r++) {
    const cols = parseCSVLine(lines[r]);
    for (let c = 0; c < cols.length; c++) {
      const key = `${colIndexToName(c)}${r + 1}`;
      const raw = cols[c];
      const value = parseValue(raw);
      grid[key] = {
        value,
        formula: String(value).startsWith('=') ? String(value) : '',
        displayFormat: guessDisplayFormat(String(raw)),
      };
    }
  }
  return grid;
}

function csvEscape(s) {
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function parseCSVLine(line) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        result.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
  }
  result.push(cur);
  return result;
}

function parseValue(raw) {
  // Preserve formulas starting with =
  if (raw?.trim?.().startsWith('=')) return raw.trim();
  // Try number
  const stripped = raw.replace(/[$,%\s]/g, '');
  const n = Number(stripped);
  if (!Number.isNaN(n) && raw.trim() !== '') return n;
  return raw;
}

function guessDisplayFormat(raw) {
  if (/^\s*\$/.test(raw)) return 'currency';
  if (/%\s*$/.test(raw)) return 'percent';
  return undefined;
}

// -------------------- Formatting --------------------

export function formatDisplay(value, format) {
  if (value == null) return '';
  const n = typeof value === 'number' ? value : Number(String(value).replace(/[,$%\s]/g, ''));
  if (Number.isNaN(n)) return String(value);
  switch (format) {
    case 'currency':
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n);
    case 'percent':
      return `${(n).toFixed(2)}%`;
    default:
      return String(value);
  }
}

// -------------------- Column Helpers --------------------

export function colIndexToName(index) {
  // 0 => A, 25 => Z, 26 => AA
  let i = index;
  let name = '';
  while (i >= 0) {
    name = String.fromCharCode((i % 26) + 65) + name;
    i = Math.floor(i / 26) - 1;
  }
  return name;
}

export function cellKey(row, colIndex) {
  return `${colIndexToName(colIndex)}${row}`;
}
