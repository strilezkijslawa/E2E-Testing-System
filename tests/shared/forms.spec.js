const { test, expect } = require('../fixtures/base');

test.describe('Forms', () => {
  test.beforeEach(async ({ siteConfig }, testInfo) => {
    if (!siteConfig.forms || siteConfig.forms.length === 0) {
      testInfo.skip(true, 'No forms configured for this site');
    }
  });

  test('all configured forms are visible with expected fields', async ({ page, siteConfig }) => {
    for (const form of siteConfig.forms) {
      await page.goto(form.route);

      const formLocator = page.locator(form.formId).first();
      await expect(formLocator).toBeVisible();

      for (const field of form.fields) {
        await expect(formLocator.locator(field).first()).toBeVisible();
      }
    }
  });

  test('forms show validation errors on invalid submit', async ({ page, siteConfig }, testInfo) => {
    const relevant = siteConfig.forms.filter((f) => f.errorCheck != null);
    testInfo.skip(relevant.length === 0, 'No forms have errorCheck configured');

    for (const form of relevant) {
      await page.goto(form.route);

      const formLocator = page.locator(form.formId).first();

      for (const [selector, value] of Object.entries(form.errorCheck.fill)) {
        await formLocator.locator(selector).first().fill(value);
      }

      await formLocator.locator(form.submit).first().click();

      await expect(page.locator(form.errorCheck.indicator).first()).toBeVisible();
    }
  });

  test('forms submit successfully with valid data', async ({ page, siteConfig }, testInfo) => {
    const relevant = siteConfig.forms.filter((f) => f.successCheck != null);
    testInfo.skip(relevant.length === 0, 'No forms have successCheck configured');

    for (const form of relevant) {
      await page.goto(form.route);

      const formLocator = page.locator(form.formId).first();

      for (const [selector, value] of Object.entries(form.successCheck.fill)) {
        await formLocator.locator(selector).first().fill(value);
      }

      await formLocator.locator(form.submit).first().click();

      if (form.successCheck.indicator) {
        await expect(page.locator(form.successCheck.indicator).first()).toBeVisible();
      }
      if (form.successCheck.urlPattern) {
        await expect(page).toHaveURL(new RegExp(form.successCheck.urlPattern));
      }
    }
  });
});
