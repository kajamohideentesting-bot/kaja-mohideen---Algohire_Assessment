const { test, expect } = require('../../fixtures/test');

test('Double and Suite cards identify their room type to screen readers', async ({ home, attachScreenshot }) => {
  await home.open();
  const results = [];
  for (const type of ['Double', 'Suite']) {
    const heading = home.rooms.getByRole('heading', { name: type, exact: true });
    const card = heading.locator('xpath=ancestor::*[contains(concat(" ",normalize-space(@class)," ")," card ")][1]');
    const image = card.getByRole('img');
    results.push({ type, alternative: await image.getAttribute('alt') });
  }
  await home.rooms.scrollIntoViewIfNeeded();
  await attachScreenshot('guest-room-image-labels');
  for (const result of results) {
    expect.soft(result.alternative, result.type + ' room image').toMatch(new RegExp(result.type, 'i'));
  }
});
