# Universal E2E Testing System — Claude Rules

## What this project is

A universal Playwright end-to-end testing system. Multiple websites ("sites") share a common test infrastructure. Each site has three environment tiers (test / stage / live). Shared test suites run against every site; site-specific suites live alongside them.

## Project structure

```
config/
  environments.js          — environment constants
  sites/
    index.js               — auto-loads all site configs (ignore template.js)
    template.js            — reference template, never loaded as a real site
    <site-id>.js           — one file per site

tests/
  fixtures/
    base.js                — exports { test, expect } with siteConfig + authedPage fixtures
  shared/
    homepage.spec.js       — runs for every site
    auth.spec.js           — runs for every site (skips if loginPath is null)
    navigation.spec.js     — runs for every site
  sites/
    <site-id>/
      *.spec.js            — site-specific tests

playwright.config.js       — generates one Playwright project per {site}×{env} pair
```

## Key concepts

### Site config (`config/sites/<id>.js`)
Each site exports an object with:
- `id` — kebab-case, matches folder name under `tests/sites/`
- `name` — human label
- `environments.{test|stage|live}.baseURL` — the URL for that tier
- `environments.{test|stage|live}.auth` — credentials (use `process.env.*` for stage/live)
- `environments.{test|stage|live}.expectedTitle` — substring checked by homepage suite
- `loginPath` — route like `"/login"`, or `null` to skip all auth tests
- `selectors` — CSS selectors overrides for shared test interactions

### `siteConfig` fixture (available in every test)
Gives the test the full merged config for its current project.
```js
const { test, expect } = require('../../fixtures/base');
test('example', async ({ page, siteConfig }) => {
  // siteConfig.baseURL, .auth, .selectors, .loginPath, .env, etc.
});
```

### `authedPage` fixture
Drop-in replacement for `page` that logs in automatically before the test body runs.
```js
test('behind login', async ({ authedPage, siteConfig }) => {
  await authedPage.goto('/dashboard');
});
```

### Shared test skip pattern
Shared tests that don't apply to all sites use `test.skip()`:
```js
test.beforeEach(async ({ siteConfig }, testInfo) => {
  if (!siteConfig.loginPath) testInfo.skip(true, 'No auth configured');
});
```

## CLI commands

Run all sites on the default environment (test):
```
npx playwright test
```

Run one site, one environment:
```
SITE=my-site ENV=stage npx playwright test
```

Run one site across all environments:
```
SITE=my-site ENV=all npx playwright test
```

Run only shared tests for a site:
```
SITE=my-site npx playwright test tests/shared/
```

Run only site-specific tests:
```
SITE=my-site npx playwright test tests/sites/my-site/
```

Run a single spec file:
```
SITE=my-site npx playwright test tests/shared/homepage.spec.js
```

Run headed (see the browser):
```
SITE=my-site npx playwright test --headed
```

Open Playwright UI mode:
```
SITE=my-site npx playwright test --ui
```

Open last HTML report:
```
npx playwright show-report
```

## How to add a new site

1. Copy `config/sites/template.js` → `config/sites/<new-id>.js`
2. Fill in all environment URLs, credentials, selectors, and loginPath
3. Create `tests/sites/<new-id>/` directory
4. Add at least one test file: `tests/sites/<new-id>/custom.spec.js`
5. Run `SITE=<new-id> npx playwright test` to verify

## How to write site-specific tests

```js
// tests/sites/my-site/feature.spec.js
const { test, expect } = require('../../fixtures/base');

test.describe('My Site — Feature', () => {
  test('does something specific', async ({ page, siteConfig }) => {
    await page.goto('/some-page');
    await expect(page.getByRole('heading')).toContainText('Expected');
  });
});
```

Always import from `../../fixtures/base` (not `@playwright/test`) so `siteConfig` and `authedPage` are available.

## How to extend the shared test suites

Add a new file to `tests/shared/`. Use `test.skip()` if the test isn't applicable to all sites. Use `siteConfig.selectors.*` for any selector that may differ across sites, and add the selector key to `config/sites/template.js`.

## Playwright MCP server

The `.claude/settings.json` registers `@playwright/mcp` as an MCP server. This lets Claude control a real browser interactively. Use it to:
- Explore a site before writing tests
- Generate selectors by clicking elements
- Debug failing tests by reproducing them step-by-step

The MCP server starts automatically when Claude Code opens this project.

## Environment variables

| Variable | Purpose |
|---|---|
| `SITE` | Limit run to one site ID |
| `ENV` | Target environment: `test` (default), `stage`, `live`, or `all` |
| `CI` | Set in CI — enables retries, single worker, forbids `.only` |
| `<SITE_ID>_<ENV>_EMAIL` | Credential for site/env (see each site config) |
| `<SITE_ID>_<ENV>_PASSWORD` | Credential for site/env |

Sensitive credentials for stage/live should live in a `.env` file (not committed) or your CI secret store.

## Rules for Claude when working in this project

- Never hardcode URLs or credentials in test files — always use `siteConfig.*` from the fixture
- Never import `@playwright/test` directly in tests — import from `tests/fixtures/base.js`
- Site IDs must be kebab-case and match the folder name under `tests/sites/`
- Shared tests must remain site-agnostic — use `siteConfig` selectors for any markup interaction
- Use `test.skip()` instead of deleting or commenting out inapplicable tests
- When adding a new selector used by shared tests, add it to both `template.js` and `config/sites/index.js` default selectors in `base.js`
- Do not add `test.only()` — it is forbidden in CI
- Keep site credentials out of test logic; use `siteConfig.auth.email` / `.password`
