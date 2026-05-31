const { test, expect } = require('../fixtures/base');

test.describe('Authentication', () => {
  test.beforeEach(async ({ siteConfig }, testInfo) => {
    if (!siteConfig.loginPath) {
      testInfo.skip(true, `${siteConfig.name} has no loginPath configured — auth tests skipped`);
    }
  });

  test('login page loads', async ({ page, siteConfig }) => {
    await page.goto(siteConfig.loginPath);
    await expect(page.locator(siteConfig.selectors.loginForm)).toBeVisible();
  });

  test('valid credentials redirect away from login', async ({ page, siteConfig }) => {
    const s = siteConfig.selectors;
    await page.goto(siteConfig.loginPath);
    await page.fill(s.emailInput, siteConfig.auth.email);
    await page.fill(s.passwordInput, siteConfig.auth.password);
    await page.click(s.submitButton);
    await expect(page).not.toHaveURL(new RegExp(siteConfig.loginPath));
  });

  test('invalid credentials stay on login page', async ({ page, siteConfig }) => {
    const s = siteConfig.selectors;
    await page.goto(siteConfig.loginPath);
    await page.fill(s.emailInput, 'nobody@invalid.test');
    await page.fill(s.passwordInput, 'wrong-password-xyz');
    await page.click(s.submitButton);
    await expect(page).toHaveURL(new RegExp(siteConfig.loginPath));
  });
});
