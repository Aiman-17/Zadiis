import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  retries: 1,
  workers: 1,
  reporter: 'html',

  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    { name: 'setup', testMatch: '**/global.setup.ts' },
    {
      // Anchor to tests/store — the repo folder is also named "store", so a
      // bare '**/store/**' pattern matches EVERY spec path (including admin)
      name: 'store',
      testMatch: '**/tests/store/**/*.spec.ts',
      dependencies: [],
    },
    {
      name: 'admin',
      testMatch: '**/tests/admin/**/*.spec.ts',
      dependencies: ['setup'],
      use: {
        storageState: 'tests/.auth/admin.json',
      },
    },
  ],

  webServer: {
    // `next dev` (Turbopack) hangs on this machine — always test against a
    // production build. NODE_ENV=test makes Next.js load .env.test instead
    // of .env.local, so this always points at the local Supabase instance
    // (`supabase start`), never production. If a server is already running
    // on :3000 (started manually per store/CLAUDE.md workflow), Playwright
    // reuses it instead of spawning this (see .claude/skills/e2e-run).
    command: 'npm run build:test && npm run start:test',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
    timeout: 180_000,
  },
})
