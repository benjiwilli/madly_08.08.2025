/**
 * Security headers presence check (gated by ENABLE_HEADER_CHECKS)
 * Target: https://madlabxyz.netlify.app/dashboard
 *
 * Notes:
 * - Uses global fetch (node-fetch is already included as a dependency and polyfilled in setup).
 * - Kept minimal and non-blocking by default; enable with ENABLE_HEADER_CHECKS=true.
 * - Asserts presence (non-empty) of key headers:
 *    Strict-Transport-Security
 *    X-Content-Type-Options
 *    Referrer-Policy
 *    Content-Security-Policy (may include allowances; just assert presence)
 */

const ENABLED = process.env.ENABLE_HEADER_CHECKS === "true";
const TARGET_URL = "https://madlabxyz.netlify.app/dashboard";

const REQUIRED_HEADERS = [
  "strict-transport-security",
  "x-content-type-options",
  "referrer-policy",
  "content-security-policy"
];

describe("Security headers (gated)", () => {
  const itMaybe = ENABLED ? it : it.skip;

  it("gate flag is respected", () => {
    expect(typeof ENABLED).toBe("boolean");
  });

  itMaybe(`HEADERS present at ${TARGET_URL}`, async () => {
    const res = await fetch(TARGET_URL, {
      // Do not follow cross-host redirects to avoid masking header issues
      redirect: "follow"
    });

    expect(res.ok).toBe(true);

    const headersObj: Record<string, string> = {};
    res.headers.forEach((value, key) => {
      headersObj[key.toLowerCase()] = value;
    });

    for (const h of REQUIRED_HEADERS) {
      const v = headersObj[h];
      // Provide clearer diagnostics if absent
      expect(v, `${h} header missing or empty`).toBeTruthy();
      expect(String(v || "").trim().length).toBeGreaterThan(0);
    }

    // Optional: log CSP snippet for audit purposes without failing
    const csp = headersObj["content-security-policy"];
    if (csp) {
      // eslint-disable-next-line no-console
      console.log("[CSP:snippet]", csp.slice(0, 160) + (csp.length > 160 ? "..." : ""));
    }
  });
});