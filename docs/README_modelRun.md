# Model Runs and Reproducibility

This module enables deterministic, testable model executions with canonicalized inputs/outputs, stable hashing, diffs, and import/export of runs.

Locations:
- Engine utilities: src/utils/valuation/modelRun.js
- Orchestrator: src/utils/advancedValuationModels.js
- UI integration: src/pages/deal-valuation-workbench/components/RunHistoryPanel.jsx
- Unit tests: 
  - src/utils/__tests__/modelRun_units.test.js
  - src/pages/deal-valuation-workbench/__tests__/runHistory_ui.test.jsx

## Concepts

- Engine units vs UI units:
  - Engine uses decimals for rates (e.g. 0.075 = 7.5%).
  - UI uses percentages (e.g. 7.5).
  - Conversions centralized in src/utils/valuation/units.js:
    - toEnginePercent(uiPct) -> decimal
    - toUiPercent(decimal) -> percentage

- Determinism:
  - Engines must be pure. Given identical inputs and seed, outputs must be bitwise invariant.
  - stableHash() computes a SHA-256 over canonicalized JSON + seed + engine/ui/lib versions.

- Canonicalization:
  - JSON with stable key ordering and normalization (e.g., -0 normalized).
  - Prevents ordering changes from changing the hash.

- Diffs:
  - Deep structural diffs for inputs and outputs.
  - Numeric epsilon tolerance (default 1e-9).
  - Arrays: reports length changes and element-wise diffs.
  - Objects: reports added/removed/changed.

- Schema validation:
  - Lightweight recursive validator (type, required, enum, min/max, items, shape, nullable).
  - validateRunPayload(payload, inputSchema, outputSchema).

## API

From src/utils/valuation/modelRun.js

- async captureRun({ inputs, engineName, engineVersion, seed, outputs, metadata, versions })
  - Returns run object: { id, timestamp, hash, version, seed, inputs, outputs, metadata }
  - id === hash

- async stableHash(value, { seed, engineName, engineVersion, uiVersion, libVersion })
  - Returns hex digest string.
  - Re-ordering of object keys does not change hash.

- diffRuns(runA, runB, { epsilon })
  - Returns { inputs: Diff[], outputs: Diff[] }.

- validateAgainstSchema(value, schema, path)
- validateRunPayload(payload, inputSchema, outputSchema)

- exportRun(run) -> string (pretty JSON with stable key order)
- importRun(json) -> run object

## Orchestration

src/utils/advancedValuationModels.js

- runValuation({ engine, params, options })
  - Async, returns { outputs, run } by default with capture=true.
  - Options: { seed, metadata, uiVersion, libVersion, capture=true }
- runLBOEngine(params, options) -> calls runValuation with engine='lbo'

Note: engineVersion is currently '1.0.0' placeholder; export a version from each engine and wire it through.

## UI Integration

src/pages/deal-valuation-workbench/components/RunHistoryPanel.jsx

- Shows list of runs with timestamp, engineName@engineVersion, seed, hash prefix.
- Export run JSON and import run JSON.
- Diff viewer for inputs and outputs with epsilon tolerance.
- Re-run button invokes onReRun with identical seed and inputs.

src/pages/deal-valuation-workbench/components/ValuationWorkspace.jsx

- Wires RunHistoryPanel next to LBO panel.
- run helper calls runLBOEngine with capture=true, appending runs to local history.

## Testing

- Hash stability and reproducibility:
  - src/utils/__tests__/modelRun_units.test.js ensures stableHash is invariant across key order and reacts to seed/version changes.
  - captureRun id == hash and timestamp ISO string.

- Diff correctness:
  - Added/removed/changed keys; arrays length and element diffs; numeric epsilon behavior.

- UI smoke tests:
  - src/pages/deal-valuation-workbench/__tests__/runHistory_ui.test.jsx covers list rendering, selection, diffs presence, and re-run callback arguments.

## Developer Notes

- Always convert UI percent inputs to engine decimals before calling engines.
- Enforce conversions at module boundaries (UI -> engine input; engine output -> UI display).
- For Monte Carlo or stochastic engines, thread `seed` through params and use a deterministic RNG.
- Keep engines pure; no I/O, no implicit globals.

## Supabase (optional)

Suggested schema:

```sql
create table if not exists runs (
  id text primary key,
  hash text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  user_id uuid references auth.users(id)
);
```

Persist `exportRun(run)` as payload. On load, `importRun(json)` then optionally validate with `validateRunPayload`.

## Versioning

- engineVersion should be incremented when engine logic changes, invalidating hashes appropriately.
- uiVersion/libVersion allow differentiating UI-side changes from core engine logic.

## Example

```js
import { runValuation } from '../../utils/advancedValuationModels';

const { outputs, run } = await runValuation({
  engine: 'lbo',
  params: { entryEV: 1000, years: 5, exitMultiple: 8, taxRate: 0.25, sweep: true },
  options: {
    seed: 1234,
    metadata: { scenario: 'Base' },
    uiVersion: '2025.08.01',
    libVersion: '0.1.0',
    capture: true,
  }
});

// Save or display run.hash; reproduce by calling with same params and seed.
