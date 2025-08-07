/**
 * Dashboard Accessibility and Visual Regression Spec
 *
 * Scope:
 * - Navigates to /dashboard (adjust if your app uses a different route; see TODO).
 * - Verifies heading structure (1x H1 with expected text; presence of key H2s; some H3s).
 * - Runs axe-core and fails on any violations (strict mode).
 * - Verifies icon-only controls by aria-label exist, are visible, and are focusable.
 * - Captures screenshots at mobile/tablet/desktop sizes with stable waits.
 *
 * Assumptions:
 * - Playwright is configured (playwright.config.*) and a baseURL is set or the app runs via dev server in CI.
 * - If @axe-core/playwright is absent, this test injects axe from CDN.
 *
 * TODO:
 * - If your Dashboard route differs (e.g., '/pages/dashboard' or '/'), update DASHBOARD_PATH below.
 * - If authentication is required, wire up a login helper or stub; this test currently assumes public access.
 */

import { test, expect } from '@playwright/test';

// Attempt to use @axe-core/playwright if available; otherwise fallback to CDN injection.
// We avoid static import errors by dynamic requires wrapped in try/catch.
let axePlaywright: any | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  axePlaywright = require('@axe-core/playwright');
} catch {
  axePlaywright = null;
}

// Constants
const DASHBOARD_PATH = '/dashboard';
const MOBILE = { width: 375, height: 812 };    // iPhone-ish portrait
const TABLET = { width: 768, height: 1024 };   // iPad portrait
const DESKTOP = { width: 1280, height: 800 };  // typical laptop
const AXE_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.9.1/axe.min.js';

// Helper: inject axe from CDN if package not present
async function ensureAxe(page: import('@playwright/test').Page) {
  if (axePlaywright) {
    // @axe-core/playwright will inject internally on call, nothing to do here.
    return;
  }
  // If window.axe already exists, skip
  const hasAxe = await page.evaluate(() => typeof (window as any).axe !== 'undefined');
  if (!hasAxe) {
    await page.addScriptTag({ url: AXE_CDN });
    await page.waitForFunction(() => typeof (window as any).axe !== 'undefined', null, { timeout: 10_000 });
  }
}

// Helper: run axe scan and return violations
async function runAxe(page: import('@playwright/test').Page) {
  if (axePlaywright) {
    const { AxeBuilder } = axePlaywright;
    const builder = new AxeBuilder({ page });
    return await builder.analyze();
  }
  // Fallback: use global axe injected from CDN
  return await page.evaluate(async () => {
    // @ts-ignore
    const results = await (window as any).axe.run(document, {
      // Adjust if you need to exclude regions or rules
    });
    return results;
  });
}

// Helper: soft assertion existence (logs but doesn't fail the test)
async function softExpectLocatorToBeVisible(locator: import('@playwright/test').Locator, label: string) {
  try {
    await expect(locator, `Soft check for ${label}`).toBeVisible({ timeout: 2000 });
  } catch (e) {
    // Log the failure but continue
    // eslint-disable-next-line no-console
    console.warn(`[soft] ${label} not visible:`, (e as Error).message);
  }
}

// Navigate + wait until network idle and main content present for stability
async function gotoDashboard(page: import('@playwright/test').Page) {
  await page.goto(DASHBOARD_PATH, { waitUntil: 'networkidle' });
  // Stabilize on common selectors that likely exist in dashboard layouts
  const candidates = [
    'main',
    '[data-testid="dashboard-root"]',
    '#dashboard-root',
    '[role="main"]',
  ];
  for (const sel of candidates) {
    const el = page.locator(sel);
    if (await el.count()) {
      await el.first().waitFor({ state: 'visible', timeout: 5000 });
      break;
    }
  }
  // Additionally ensure no spinners are actively blocking
  const spinnerSelectors = [
    '[data-testid="loading"]',
    '.loading',
    '[aria-busy="true"]',
  ];
  for (const sel of spinnerSelectors) {
    const sp = page.locator(sel);
    if (await sp.count()) {
      await sp.first().waitFor({ state: 'hidden', timeout: 10000 }).catch(() => Promise.resolve());
    }
  }
}

test.describe('Dashboard - Accessibility and Visual Regression', () => {
  test('headings, axe, controls, and screenshots', async ({ page }) => {
    await gotoDashboard(page);

    // Headings checks
    // Expect exactly one H1 with text "Executive Command Center"
    const h1s = page.locator('h1');
    await expect(h1s).toHaveCount(1);
    await expect(h1s.first()).toContainText('Executive Command Center');

    // Expected H2s (soft check - warn if missing rather than fail the whole suite)
    const expectedH2Texts = [
      'Summary Metrics',
      'Analytics & Intelligence',
      'Institutional Workflows',
      'KPI Overview',
    ];

    for (const text of expectedH2Texts) {
      const h2 = page.locator('h2', { hasText: text });
      await softExpectLocatorToBeVisible(h2.first(), `H2 "${text}"`);
    }

    // Expect presence of some H3s (soft check in likely sections)
    const h3Candidates = [
      { label: 'H3 under KPI Overview', selector: 'section:has(h2:has-text("KPI Overview")) h3' },
      { label: 'H3 Recommended Widgets', selector: 'h3:has-text("Recommended Widgets")' },
    ];
    for (const { label, selector } of h3Candidates) {
      await softExpectLocatorToBeVisible(page.locator(selector).first(), label);
    }

    // Axe scan (strict: fail on any violation)
    await ensureAxe(page);
    const results = await runAxe(page);
    const violations = results.violations ?? [];
    if (violations.length) {
      // Provide a readable error with summarized violations
      const summary = violations
        .map((v: any) => {
          const nodes = (v.nodes || []).slice(0, 5).map((n: any) => n.target?.join(', ')).join(' | ');
          return `- [${v.id}] ${v.description} (impact=${v.impact}) on: ${nodes}`;
        })
        .join('\n');
      throw new Error(`axe-core found ${violations.length} violation(s):\n${summary}`);
    }

    // Icon-only controls checks: these should have aria-labels and be focusable
    // Common candidates - adjust labels if your UI differs.
    const iconControls = [
      { label: 'Remove widget', selector: '[aria-label="Remove widget"], button[title="Remove widget"]' },
      { label: 'Replace widget', selector: '[aria-label="Replace widget"], button[title="Replace widget"]' },
      { label: 'Explain', selector: '[aria-label="Explain"], button[title="Explain"]' },
    ];

    for (const ctrl of iconControls) {
      const el = page.locator(ctrl.selector).first();
      // Presence and visibility
      await softExpectLocatorToBeVisible(el, `Icon control "${ctrl.label}"`);

      // Focusability: ensure it can receive focus (tabindex not -1 and not aria-hidden)
      if (await el.count()) {
        const tabindex = await el.getAttribute('tabindex');
        const ariaHidden = await el.getAttribute('aria-hidden');
        // tabindex should not be -1 if the control is intended to be focusable
        expect(tabindex === null || tabindex !== '-1', `Control "${ctrl.label}" should be keyboard focusable`).toBeTruthy();
        expect(ariaHidden !== 'true', `Control "${ctrl.label}" should not be aria-hidden`).toBeTruthy();
        // Try programmatic focus to assert it doesn't throw and is focus-visible candidate
        await el.focus();
      }
    }

    // Visual snapshots: ensure stability, then take screenshots at three sizes
    // Wait for key layouts to settle
    await page.waitForLoadState('networkidle');
    // Heuristic: wait for a primary dashboard grid or main area to be stable if present
    const stableCandidates = [
      '[data-testid="dashboard-grid"]',
      '.dashboard-grid',
      'main',
      '[role="main"]',
    ];
    for (const sel of stableCandidates) {
      const loc = page.locator(sel);
      if (await loc.count()) {
        await loc.first().waitFor({ state: 'visible', timeout: 5000 });
        break;
      }
    }

    // Screenshots: name them deterministically to keep CI artifacts clean
    // expect(page).toHaveScreenshot saves under test-results per Playwright config by default
    // If your config differs, it will still store under Playwright's snapshot path.
    await page.setViewportSize(MOBILE);
    await expect(page).toHaveScreenshot('dashboard-mobile-375x812.png', {
      fullPage: false,
      animations: 'disabled',
      maxDiffPixelRatio: 0.02,
    });

    await page.setViewportSize(TABLET);
    await expect(page).toHaveScreenshot('dashboard-tablet-768x1024.png', {
      fullPage: false,
      animations: 'disabled',
      maxDiffPixelRatio: 0.02,
    });

    await page.setViewportSize(DESKTOP);
    await expect(page).toHaveScreenshot('dashboard-desktop-1280x800.png', {
      fullPage: false,
      animations: 'disabled',
      maxDiffPixelRatio: 0.02,
    });
  });
});

/**
 * Notes:
 * - If your repository uses "e2e-tests/" instead of "tests/", you can move or duplicate this file to:
 *   e2e-tests/dashboard.a11y.spec.ts
 * - Running locally:
 *   - With pnpm: pnpm playwright test tests/accessibility/dashboard.a11y.spec.ts
 *   - Or npm:   npx playwright test tests/accessibility/dashboard.a11y.spec.ts
 * - Ensure the app server is running or baseURL is configured in playwright.config.*
 */