# Phase D: Performance Notes (Vite + Tailwind)

This project uses Vite and Tailwind (no Next.js). The following incremental, opt-in steps were applied to reduce CSS/JS weight while preserving runtime behavior.

## Tailwind purge hardening
- Updated tailwind.config.js content globs to ensure all source files are included (src/**/*.{js,jsx,ts,tsx}, pages/**, components/**, app/**).
- Added a Phase D safelist for dynamic classes set at runtime:
  - Variants: group-hover, focus-within
  - Utilities: rounded-2xl, shadow-sm, bg-white/95, dark:bg-slate-900/95
  - Focus outlines: focus-within:outline, focus-within:outline-2, focus-within:outline-indigo-500

Suggested snippet if you need to replicate in other repos:
```js
// Phase D: Tailwind hardening snippet
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./pages/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
  ],
  safelist: [
    { pattern: /^(group-hover|focus-within):.*/ },
    "rounded-2xl",
    "shadow-sm",
    "bg-white/95",
    "dark:bg-slate-900/95",
    "focus-within:outline",
    "focus-within:outline-2",
    "focus-within:outline-indigo-500",
  ],
  theme: { extend: {} },
  plugins: [],
}
```

## Shared icon helper
- Created src/components/ui/icons.ts to centralize lucide-react imports and avoid multi-source duplication.
- Page-level imports in Dashboard and Deal Intake Wizard updated to use the shared helper. DVW currently relies mostly on SVG/UI-provided icons, so an advisory comment was added.

Import pattern example:
```ts
import { Eye, RefreshCw, X, ArrowRight, Settings, Plus } from "../../components/ui/icons";
```

## Dashboard code-splitting (React.lazy)
- Wrapped heavy sections in src/pages/dashboard/index.jsx with React.lazy and Suspense fallback={null}:
  - SmartDataStories
  - RealTimeCollaborationPanel
- This keeps initial bundle slim without visual regressions or layout shift.

## Bundle analysis and size budget (Vite)
- Scripts added to package.json:
  - "analyze": Generates vite-bundle-analyzer HTML at artifacts/bundle/report.html.
  - "bundle-size": Runs scripts/size-budget.mjs to check gzipped budgets using dist/assets as a source of truth.

How to run locally:
1. Build: `npm run build`
2. Analyze (optional): `npm run analyze` (opens no browser; writes artifacts/bundle/report.html)
3. Check budgets: `npm run bundle-size`

Environment to enforce budgets (CI opt-in):
- Set `ENFORCE_BUDGET=true` to make the size-budget script exit 1 when budgets are exceeded.
- Default behavior is non-failing with warnings.

Budgets (adjust in scripts/size-budget.mjs):
- Dashboard route: < 250 KB gz (heuristic: chunks with "dashboard" in name)
- Shared vendors: < 300 KB gz (heuristic: vendor-named chunks)

TODOs for future owners (Phase D)
- If heavy charting libraries are imported inside child components (outside the dashboard page), apply `React.lazy` in those files as well with `<Suspense fallback={null}>`.
- If moving to Next.js, replace the Vite analyzer flow:
  - Use next-bundle-analyzer or Webpack stats JSON.
  - Update scripts/size-budget.mjs to parse .next/analyze or stats.json instead of dist/assets.

All changes are opt‑in and reversible, tagged with "Phase D" comments where relevant.