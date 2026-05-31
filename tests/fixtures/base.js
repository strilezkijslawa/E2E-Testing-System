const { test: base, expect } = require('@playwright/test');
const { get: getSite } = require('../../config/sites');

/**
 * Extended test with two extra fixtures:
 *
 *   siteConfig  — merged site + environment data for the current project
 *   authedPage  — a page that has already completed the login flow (skips if
 *                 the site has no loginPath)
 */
const test = base.extend({
  siteConfig: async ({}, use, testInfo) => {
    const [siteId, env] = testInfo.project.name.split(':');
    const site = getSite(siteId);
    const envConfig = site.environments[env];
    await use({
      id: site.id,
      name: site.name,
      env,
      baseURL: envConfig.baseURL,
      auth: envConfig.auth || {},
      expectedTitle: envConfig.expectedTitle || null,
      loginPath: site.loginPath || null,
      forms: site.forms || null,
      selectors: {
        navMenu: 'nav',
        pageHeading: 'h1',
        loginForm: 'form',
        emailInput: 'input[type="email"]',
        passwordInput: 'input[type="password"]',
        submitButton: 'button[type="submit"]',
        ...(site.selectors || {}),
      },
    });
  },

  authedPage: async ({ page, siteConfig }, use) => {
    if (siteConfig.loginPath) {
      const s = siteConfig.selectors;
      await page.goto(siteConfig.loginPath);
      await page.fill(s.emailInput, siteConfig.auth.email);
      await page.fill(s.passwordInput, siteConfig.auth.password);
      await page.click(s.submitButton);
      await page.waitForURL((url) => !url.pathname.includes('login'));
    }
    await use(page);
  },
});

module.exports = { test, expect };
