module.exports = {
  testDir: "./tests",
  testMatch: "**/*.spec.cjs",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "list",
  timeout: 60000,
  use: {
    baseURL: process.env.QA_BASE_URL || "http://127.0.0.1:4173",
    browserName: "chromium",
    headless: true,
    viewport: { width: 1440, height: 1000 },
    actionTimeout: 10000,
    navigationTimeout: 30000,
    screenshot: "only-on-failure",
    trace: "retain-on-failure"
  },
  outputDir: "test-results"
};
