import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  use: {
    baseURL: "http://127.0.0.1:3105",
    viewport: { width: 1440, height: 900 },
    acceptDownloads: true,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm.cmd run start -- -p 3105 -H 127.0.0.1",
    url: "http://127.0.0.1:3105",
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      SQLITE_DB_PATH: "data/e2e-sitecraft.db",
    },
  },
});
