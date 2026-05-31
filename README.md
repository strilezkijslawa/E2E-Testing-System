# Universal E2E Testing System

Playwright-based end-to-end testing infrastructure that supports multiple websites across multiple environments (test / stage / live), shared test suites, and AI-assisted test authoring via the Claude + Playwright MCP server.

---

## Quick start

```bash
npm install
npm run install:browsers

# Run all sites against the test environment
npx playwright test

# Run one site
SITE=example npx playwright test

# Run one site on stage
SITE=example ENV=stage npx playwright test

# Open interactive UI
SITE=example npx playwright test --ui
```

---

## Project structure

```
config/
  environments.js          — environment names and default
  sites/
    index.js               — auto-loads site files
    template.js            — copy this to add a new site
    example.js             — example site (example.com)

tests/
  fixtures/
    base.js                — base test with siteConfig + authedPage fixtures
  shared/                  — suites that run against every site
    homepage.spec.js
    auth.spec.js
    forms.spec.js
    navigation.spec.js
  sites/
    example/               — site-specific tests for "example"
      custom.spec.js

playwright.config.js       — generates projects from sites × environments
CLAUDE.md                  — rules and context for Claude Code
.claude/settings.json      — MCP server config (Playwright browser control)
```

---

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `SITE` | *(all sites)* | Limit run to one site ID, e.g. `example` |
| `ENV` | `test` | Target environment: `test`, `stage`, `live`, or `all` |
| `CI` | — | Set in CI pipelines — enables retries and strict mode |

Per-site credential variables (see each site config for exact names):

```
EXAMPLE_STAGE_EMAIL=...
EXAMPLE_STAGE_PASSWORD=...
EXAMPLE_LIVE_EMAIL=...
EXAMPLE_LIVE_PASSWORD=...
```

Store these in a `.env` file locally or in your CI secret store. Never commit credentials.

---

## Commands reference

| Command | What it does |
|---|---|
| `npx playwright test` | All sites, test env |
| `SITE=x npx playwright test` | One site, test env |
| `SITE=x ENV=stage npx playwright test` | One site, stage env |
| `SITE=x ENV=all npx playwright test` | One site, all envs |
| `ENV=all npx playwright test` | All sites, all envs |
| `SITE=x npx playwright test tests/shared/` | Shared tests only |
| `SITE=x npx playwright test tests/sites/x/` | Site-specific only |
| `npx playwright test --headed` | Show browser window |
| `npx playwright test --ui` | Interactive UI mode |
| `npx playwright test --debug` | Step-by-step debugger |
| `npx playwright show-report` | Open last HTML report |

---

## Adding a new site

1. **Create the config**

   ```bash
   cp config/sites/template.js config/sites/my-site.js
   ```

   Edit `config/sites/my-site.js` — fill in `id`, `name`, environment URLs, credentials, `loginPath`, and selectors.

2. **Create the test folder**

   ```bash
   mkdir -p tests/sites/my-site
   ```

3. **Add a spec file**

   ```js
   // tests/sites/my-site/custom.spec.js
   const { test, expect } = require('../../fixtures/base');

   test.describe('My Site — custom', () => {
     test('homepage has brand name', async ({ page }) => {
       await page.goto('/');
       await expect(page.getByText('My Brand')).toBeVisible();
     });
   });
   ```

4. **Run**

   ```bash
   SITE=my-site npx playwright test
   ```

The shared suites (homepage, auth, navigation) run automatically. Auth tests are skipped if `loginPath` is `null`.

---

## Writing tests

### Always use the base fixture

```js
// Correct — siteConfig and authedPage are available
const { test, expect } = require('../../fixtures/base');

// Wrong — never import directly from @playwright/test in test files
const { test, expect } = require('@playwright/test');
```

### `siteConfig` fixture

Available in every test. Contains the full config for the current site + environment:

```js
test('example', async ({ page, siteConfig }) => {
  console.log(siteConfig.env);        // 'test' | 'stage' | 'live'
  console.log(siteConfig.baseURL);    // resolved URL
  console.log(siteConfig.auth.email); // credential
  console.log(siteConfig.selectors.navMenu); // CSS selector
});
```

### `authedPage` fixture

Replaces `page` and performs the login flow before your test body runs:

```js
test('protected page', async ({ authedPage }) => {
  await authedPage.goto('/dashboard');
  await expect(authedPage.getByRole('heading')).toBeVisible();
});
```

### Skipping tests that don't apply

```js
test.beforeEach(async ({ siteConfig }, testInfo) => {
  if (!siteConfig.loginPath) {
    testInfo.skip(true, 'No auth configured for this site');
  }
});
```

---

## Shared test suites

| File | Skipped when |
|---|---|
| `homepage.spec.js` | Never (always runs) |
| `auth.spec.js` | Site `loginPath` is `null` |
| `navigation.spec.js` | Never (always runs) |

To add a new shared suite, create a file in `tests/shared/`. Use `siteConfig.selectors.*` for any markup interaction so the suite stays site-agnostic.

---

## Playwright MCP server (AI browser control)

The `.claude/settings.json` file registers `@playwright/mcp` so Claude Code can control a real browser. Useful for:

- Exploring a site to find the right selectors before writing tests
- Debugging a failing test step by step
- Generating new test scaffolding by recording interactions

The server starts automatically when Claude Code opens this project. No manual setup needed.

---

## CI integration

Set `CI=true` in your pipeline. This enables:
- 2 retries on failure
- Single worker (no parallelism)
- Error on `test.only()` (prevents accidentally shipping focused tests)

Example GitHub Actions step:

```yaml
- name: Run E2E tests
  env:
    CI: true
    SITE: my-site
    ENV: stage
    MY_SITE_STAGE_EMAIL: ${{ secrets.STAGE_EMAIL }}
    MY_SITE_STAGE_PASSWORD: ${{ secrets.STAGE_PASSWORD }}
  run: npx playwright test
```

---

## Troubleshooting

**"Site X not found"** — Check that `config/sites/x.js` exists and its `id` field matches.

**"No projects generated"** — Verify `SITE` and `ENV` values. Run without `SITE` to test all sites.

**Auth tests skipped unexpectedly** — Set `loginPath` in the site config (e.g. `loginPath: '/login'`).

**Test uses wrong selectors** — Override `selectors` in the site config. The base fixture merges your overrides on top of the defaults.

**Credentials missing for live/stage** — Set the environment variables (see `.env.example`) or your CI secrets.
