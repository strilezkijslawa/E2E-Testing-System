/**
 * Site-specific tests for the "lestro" site.
 * These run in addition to all shared suites.
 */
const { test, expect } = require('../../fixtures/base');

test.describe('Lestro — custom tests', () => {
  test('shows the example domain heading', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Lestro is a creative Digital Production')).toBeVisible();
  });

  test('has a "Download Creadentials" link', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: /download credentials/i })).toBeVisible();
  });
});
