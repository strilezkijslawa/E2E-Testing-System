const { test, expect } = require('../fixtures/base');

test.describe('Homepage', () => {
  test('responds with HTTP 200', async ({ page }) => {
    const response = await page.goto('/');
    expect(response.status()).toBe(200);
  });

  test('page title matches expected', async ({ page, siteConfig }) => {
    test.skip(!siteConfig.expectedTitle, 'No expectedTitle configured for this site');
    await page.goto('/');
    await expect(page).toHaveTitle(new RegExp(siteConfig.expectedTitle, 'i'));
  });

  test('primary heading is visible', async ({ page, siteConfig }) => {
    await page.goto('/');
    await expect(page.locator(siteConfig.selectors.pageHeading).first()).toBeVisible();
  });
});
