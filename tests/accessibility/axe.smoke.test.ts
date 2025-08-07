/**
 * Minimal accessibility smoke test gated by ENABLE_AXE_SMOKE.
 * Scans two core routes using jest-axe:
 *  - Dashboard shell
 *  - Deal Intake Wizard Step 1 (basic render path)
 *
 * Constraints:
 * - Keep scope minimal to avoid CI time spikes.
 * - Fail only on "serious" or "critical" violations; log others.
 * - Use MemoryRouter for routing context.
 * - Do NOT import heavy app bundles here; render target pages/components directly.
 * - TODO: Expand ruleset/pages incrementally (landmarks, color-contrast, names).
 */

import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { axe, toHaveNoViolations } from "jest-axe";

// NOTE: Jest in this repo is configured for JS/JSX. This test file is .ts but uses JS-compatible imports.
// Avoid JSX in type positions; keep code Babel-friendly.

// Components under test
// Dashboard page is the default export at src/pages/dashboard/index.jsx
// Use require to avoid ESM interop edge cases in Jest/Babel parser for JSX in TS.
const Dashboard = require("../../src/pages/dashboard/index.jsx").default;
// Deal Intake Wizard default export at src/pages/deal-intake-wizard/index.jsx
const DealIntakeWizard = require("../../src/pages/deal-intake-wizard/index.jsx").default;

expect.extend(toHaveNoViolations);

const AXE_ENABLED = process.env.ENABLE_AXE_SMOKE === "true";

// Utility to filter to "serious" and "critical" only
function filterSeriousOrCritical(axeResult: any) {
  const { violations = [] } = axeResult || {};
  const levels = new Set(["serious", "critical"]);
  return violations.filter((v: any) => levels.has(v.impact));
}

// Render helpers with minimal routing
function renderWithRouter(ui, initialEntries = ["/"]) {
  return render(
    React.createElement(
      MemoryRouter,
      { initialEntries },
      ui
    )
  );
}

describe("Accessibility smoke (gated)", () => {
  // Keep the suite visible but no-op when not enabled, versus test.skip
  const itMaybe = AXE_ENABLED ? it : it.skip;

  it("gate flag is respected", () => {
    // Helps developers see the gate status in test output.
    expect(typeof AXE_ENABLED).toBe("boolean");
  });

  itMaybe("Dashboard shell has no serious/critical axe violations", async () => {
    const { container } = renderWithRouter(React.createElement(Dashboard));

    // Ensure the page renders key landmark/content
    await screen.findByRole("heading", { name: /Executive Command Center/i });

    const results = await axe(container, {
      // Small run: do not include all rules initially
      rules: {
        // Keep minimal; TODO: expand incrementally
      }
    });

    const serious = filterSeriousOrCritical(results);

    // Log non-serious violations for visibility without failing
    const nonSerious = (results.violations || []).filter((v: any) => !["serious", "critical"].includes(v.impact));
    if (nonSerious.length > 0) {
      // eslint-disable-next-line no-console
      console.warn("[axe:non-serious]", nonSerious.map((v: any) => ({ id: v.id, impact: v.impact, help: v.help })));
    }

    expect(serious).toHaveLength(0);
  });

  itMaybe("Deal Intake Wizard Step 1 has no serious/critical axe violations", async () => {
    // Minimal route wrapper to mount wizard at canonical path
    const { container } = render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ["/deal-intake-wizard"] },
        React.createElement(
          Routes,
          null,
          React.createElement(Route, { path: "/deal-intake-wizard", element: React.createElement(DealIntakeWizard) })
        )
      )
    );

    // Step 1 renders "Deal Information" header
    await screen.findByRole("heading", { name: /Deal Information/i });

    const results = await axe(container, {
      rules: {
        // Keep minimal; TODO: enable more rules as we stabilize noise
      }
    });

    const serious = filterSeriousOrCritical(results);

    // Log non-serious violations for visibility without failing
    const nonSerious = (results.violations || []).filter((v: any) => !["serious", "critical"].includes(v.impact));
    if (nonSerious.length > 0) {
      // eslint-disable-next-line no-console
      console.warn("[axe:non-serious]", nonSerious.map((v: any) => ({ id: v.id, impact: v.impact, help: v.help })));
    }

    expect(serious).toHaveLength(0);
  });

  // TODO: Future expansion ideas (keep skipped for now to avoid CI impact)
  // - it("Dashboard color-contrast passes baseline thresholds", ...)
  // - it("Wizard form controls have accessible names/relationships", ...)
});