/**
 * Site-specific tests for the "example" site.
 * These run in addition to all shared suites.
 */
const { test, expect } = require('../../fixtures/base');

test.describe('Example — custom tests', () => {
  test('shows the example domain heading', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Example is a creative Digital Production')).toBeVisible();
  });

  test('has a "Download Credentials" link', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: /download credentials/i })).toBeVisible();
  });
});
