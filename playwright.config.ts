import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    // Local override for a system Chrome; CI uses Playwright's bundled Chromium.
    launchOptions: process.env.PW_CHROME_PATH ? { executablePath: process.env.PW_CHROME_PATH } : {},
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] }, grepInvert: /@mobile/ },
    { name: "mobile", use: { ...devices["Pixel 7"] }, grep: /@mobile/ },
  ],
  // Runs the production build (run `pnpm build` first).
  webServer: {
    command: `pnpm start -p ${PORT}`,
    url: `http://localhost:${PORT}/demo`,
    reuseExistingServer: !process.env.CI,
    env: { AUTH_SECRET: "e2e-secret-e2e-secret-e2e-secret", AUTH_TRUST_HOST: "true" },
  },
});
