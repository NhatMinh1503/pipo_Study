import { defineConfig, devices } from "@playwright/test";

// E2E runs against the local stack: `supabase start` must be running (seeded).
// It uses its own server on port 3100 with a deterministic fake AI grader, so tests never
// depend on Gemini and never touch the dev server on port 3000.
const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  // The dev server compiles each route on its first hit, and CI always starts cold:
  // long flows (sign-up + email + lesson + review) need more than the 30 s default
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npx next dev --port ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      AI_PROVIDER: "fake",
      // No Shiba mascot in E2E: in the corner it sits over bottom-right buttons, and in the
      // garden it adds draw work to software WebGL that is already near its limit on CI
      NEXT_PUBLIC_MASCOT: "off",
      // CI runners draw WebGL in software: a full-quality garden holds the main thread for
      // seconds at a time, so selects and buttons on the garden page stop responding
      NEXT_PUBLIC_GARDEN_LITE: "1",
      NEXT_DIST_DIR: ".next-e2e",
      NEXT_PUBLIC_SITE_URL: BASE_URL,
    },
  },
});
