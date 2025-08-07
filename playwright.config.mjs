import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e-tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || "http://localhost:4173",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure"
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    // Mobile emulation projects (kept minimal and non-intrusive)
    { name: "iPhone 15", use: { ...devices["iPhone 15"] ?? devices["iPhone 14"] ?? devices["iPhone 13 Pro Max"] } },
    { name: "Pixel 7", use: { ...devices["Pixel 7"] ?? devices["Pixel 5"] } }
  ],
  webServer: process.env.PW_START_SERVER === "1" ? {
    command: "npm run preview -- --port 4173 --strictPort --host",
    port: 4173,
    timeout: 120000,
    reuseExistingServer: !process.env.CI
  } : undefined
});