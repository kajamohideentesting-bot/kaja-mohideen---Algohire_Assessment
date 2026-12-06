const { randomUUID } = require('node:crypto');
const { test: base, expect } = require('@playwright/test');
const { GuestHome } = require('../pages/guest-home');

const test = base.extend({
  home: async ({ page }, use) => {
    await use(new GuestHome(page));
  },
  recordTag: async ({}, use) => {
    await use('QA-' + randomUUID());
  },
  attachScreenshot: async ({ page }, use, testInfo) => {
    await use(async name => {
      const body = await page.screenshot();
      await testInfo.attach(name, { body, contentType: 'image/png' });
    });
  }
});

module.exports = { test, expect };
