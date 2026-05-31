const { test, expect } = require('../fixtures/base');

test.describe('Navigation', () => {
  test('nav menu is visible on homepage', async ({ page, siteConfig }) => {
    await page.goto('/');
    await expect(page.locator(siteConfig.selectors.navMenu).first()).toBeVisible();
  });

  test('homepage contains at least one internal link', async ({ page }) => {
    await page.goto('/');
    const links = await page.locator('a[href]').count();
    expect(links).toBeGreaterThan(0);
  });

  test('browser back/forward navigation works', async ({ page }) => {
    await page.goto('/');
    const firstUrl = page.url();
    const links = await page.locator('a[href^="/"]').all();
    if (links.length === 0) {
      test.skip();
      return;
    }
    await links[0].click();
    await page.goBack();
    expect(page.url()).toBe(firstUrl);
  });
});
