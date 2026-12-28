import { defineConfig, devices } from '@playwright/test';

// A dedicated loopback port so a browser check never collides with, or talks to, a running
// Fly Garden instance on the configured API port.
const port = Number(process.env.BROWSER_TEST_PORT ?? 8792);
export const baseURL = `http://127.0.0.1:${port}`;

/**
 * Accessibility verification against the production build served by the local server.
 * The default suite starts no simulation. The opt-in paired observer test explicitly advances
 * disposable fixtures on its own server. No request leaves the
 * loopback interface. `data/` is gitignored, so anatomical and runtime panels may legitimately
 * render their unavailable state; the specs assert that honest state instead of failing.
 *
 * By default the suite launches the pinned Chrome Headless Shell, which has no display and
 * rasterizes in software. Setting `FLY_GARDEN_CDP_ENDPOINT` to the DevTools Protocol endpoint of an
 * already running browser makes `tests/browser/cdp-browser.js` run the same specs there instead, on
 * a real GPU, in its own isolated browser context. Unset, behaviour is unchanged. CI has no GPU and
 * never sets it. Every spec prints the browser and renderer behind the figures it records.
 */
export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.js',
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: { baseURL, headless: true, trace: 'off' },
  projects: [
    {
      name: 'motion-default',
      testMatch: ['reduced-motion.spec.js', 'webgl-context-loss.spec.js', 'atlas-redraw.spec.js', 'atlas-interaction.spec.js', 'atlas-activity.spec.js'],
      use: { ...devices['Desktop Chrome'], reducedMotion: 'no-preference' },
    },
    { name: 'motion-reduce', testMatch: 'reduced-motion.spec.js', use: { ...devices['Desktop Chrome'], reducedMotion: 'reduce' } },
    { name: 'forced-colors', testMatch: 'forced-colors.spec.js', use: { ...devices['Desktop Chrome'], forcedColors: 'active' } },
    {
      // Renders every teleport-pod phase by overriding only the `visitor` block of the server's own
      // /api/state read. No host, credential, admission or individual is involved; see the spec
      // header. Run in both motion modes: the reduce pass asserts the phase tone still reaches the
      // pod rings while they never move, and the default pass asserts that only an acknowledged
      // `visiting` phase moves them.
      name: 'pod-phases',
      testMatch: 'teleport-pod-phases.spec.js',
      // Nine phases are each driven through the 500 ms state poll and then sampled, twice per spec,
      // so these walk well past the default per-test budget on a loaded machine.
      timeout: 120_000,
      use: { ...devices['Desktop Chrome'], reducedMotion: 'no-preference' },
    },
    {
      name: 'pod-phases-reduce',
      testMatch: 'teleport-pod-phases.spec.js',
      timeout: 120_000,
      use: { ...devices['Desktop Chrome'], reducedMotion: 'reduce' },
    },
    {
      name: 'panels',
      testMatch: 'panel-keyboard.spec.js',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // Issues one explicit load/unload pair; skips itself unless FLY_GARDEN_BROWSER_FIXTURE=1.
      name: 'resident-fixture',
      testMatch: 'resident-fixture.spec.js',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // Per-fly roster: keyboard selection, per-row controls and late-reply attribution, with every
      // visitor and language route fulfilled on loopback by the spec itself. No host, provider,
      // admission or individual is involved; see the spec header.
      name: 'fly-roster',
      testMatch: 'fly-roster.spec.js',
      timeout: 120_000,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'paired-observer',
      testMatch: 'paired-observer.spec.js',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'small-screen',
      testMatch: 'small-screen.spec.js',
      use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } },
    },
  ],
  webServer: {
    command: 'npm run build && node server/index.js',
    cwd: new URL('../../', import.meta.url).pathname,
    url: `${baseURL}/`,
    // Its own empty identity directory, so a browser check never takes the writer lock from, or
    // writes into, a Fly Garden instance the developer is already running. The suite creates no
    // individual, so this directory stays empty and the panels render their honest paused state.
    env: {
      PORT: String(port),
      NODE_ENV: 'production',
      FLY_GARDEN_DATA_DIR: process.env.FLY_GARDEN_DATA_DIR
        ?? new URL('./.identities/', import.meta.url).pathname,
    },
    reuseExistingServer: false,
    timeout: 120_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
});
