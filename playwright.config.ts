import { defineConfig, devices } from "@playwright/test";

/**
 * Browser smoke suite. Runs against a production build served by `wrangler dev`
 * (the webServer below starts it; `npm run build` must have completed first —
 * the CI workflow orders these correctly).
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  // Cap workers: several simultaneous pages each spinning a three.js WebGL
  // context contend for GPU/CPU and can time out waiting to mount. Four keeps
  // the run fast without that contention; CI also retries transient failures.
  workers: process.env.CI ? 4 : 4,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3777",
    trace: "retain-on-failure",
    // The site's service worker answers fetches itself, so requests it makes
    // skip page/context routes: in WebKit the ad tags got past the blocklist in
    // fixtures.ts and laid a popunder over the page.
    serviceWorkers: "block",
  },
  projects: [
    // Chromium is the primary gate. WebKit guards the iOS/Safari half of the
    // audience — the site is touch-first, so Safari behaviour matters as much
    // as Chrome's.
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    // The pages play sounds. Headless Chromium is mute; WebKit has no such switch, so it
    // finds no sound service: it would play on your speakers, and freeze when the
    // service hangs (22 Dec 2026).
    { name: "webkit", use: { ...devices["Desktop Safari"], launchOptions: { env: { ...process.env, PULSE_SERVER: "none", PIPEWIRE_REMOTE: "none", ALSA_CONFIG_PATH: "/dev/null" } } } },
  ],
  webServer: {
    // The same file server Cloudflare runs, so redirects, headers and 404s are tested too.
    command: "npx wrangler dev --port 3777 --ip 127.0.0.1 --show-interactive-dev-session=false",
    env: { WRANGLER_SEND_METRICS: "false" },
    url: "http://127.0.0.1:3777/en",
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
