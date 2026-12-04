import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  forbidOnly: !!process.env.CI,
  use: { baseURL: "http://localhost:6006", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run storybook -- --ci --no-open",
    url: "http://localhost:6006/index.json",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
