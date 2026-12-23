import { defineConfig, devices } from "@playwright/test";

// End to end tests: a real browser clicks through the real website, API and database.
// They use their own database and ports, so they never touch your development data.
export const API_PORT = 4100;
export const WEB_PORT = 3200;
export const API_URL = `http://localhost:${API_PORT}`;
const DATABASE_URL =
  process.env.E2E_DATABASE_URL ?? "postgresql://app:app@localhost:5432/experiences_e2e?schema=public";

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false, // the tests share one database
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    trace: "retain-on-failure", // a recording of every failed test, to see what went wrong
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      // NODE_ENV=test switches the API to the fake payment provider and memory photo storage.
      command: "npm start",
      cwd: "../api",
      url: `${API_URL}/health`,
      env: {
        NODE_ENV: "test",
        PORT: String(API_PORT),
        DATABASE_URL,
        JWT_SECRET: "e2e-secret-e2e-secret-e2e-secret-e2e",
      },
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
    {
      // A production build, like on Vercel. API_URL is read at build time for the /api rewrite.
      command: `npm run build && npx next start -p ${WEB_PORT}`,
      url: `http://localhost:${WEB_PORT}`,
      env: { API_URL },
      reuseExistingServer: !process.env.CI,
      timeout: 240_000,
    },
  ],
});

export { DATABASE_URL };
