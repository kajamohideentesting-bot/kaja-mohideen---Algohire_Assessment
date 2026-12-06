const {test, expect} = require('../../fixtures/test');

test('TC-10 Back restores the room list', async ({ page, home }) => {
  await home.open();
  const card = home.rooms.getByRole('link', {name: 'Book now'}).first();
  await card.click();
  await expect(page.getByRole('heading', {name: 'Price Summary'})).toBeVisible();
  await page.goBack();
  await expect(home.rooms.getByRole('heading', {name: 'Single', exact: true})).toBeVisible();
});

test('TC-05 mobile guest menu opens, navigates and closes', async ({ page, home }) => {
  await page.setViewportSize({width:390,height:844});
  await home.open();
  const navbar = page.getByRole('navigation').first();
  const toggle = navbar.getByRole('button');
  await toggle.click();
  const rooms = navbar.getByRole('link', {name:'Rooms',exact:true});
  await expect(rooms).toBeVisible();
  await rooms.click();
  await expect(page).toHaveURL(/#rooms$/);
  // The case specifies explicit dismissal. The menu may remain open after an anchor navigation.
  if (await rooms.isVisible()) await toggle.click();
  await expect(rooms).toBeHidden();
  await toggle.click();
  await expect(rooms).toBeVisible();
  await toggle.click();
  await expect(rooms).toBeHidden();
});

test('TC-34 cold guest availability readiness', async ({ home }, info) => {
  const start = performance.now();
  await home.open();
  await home.availability.click({trial:true});
  const elapsedMs = Math.round(performance.now()-start);
  await info.attach('readiness.json', {body:JSON.stringify({elapsedMs,diagnosticBudgetMs:5000}),contentType:'application/json'});
  expect(elapsedMs, 'provisional guest readiness budget').toBeLessThanOrEqual(5000);
});
