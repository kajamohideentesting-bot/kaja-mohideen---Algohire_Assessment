# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ui\guest-navigation.spec.js >> TC-05 mobile guest menu opens, navigates and closes
- Location: tests\ui\guest-navigation.spec.js:12:1

# Error details

```
Error: expect(locator).toBeHidden() failed

Locator:  getByRole('navigation').first().getByRole('link', { name: 'Rooms', exact: true })
Expected: hidden
Received: visible
Timeout:  5000ms

Call log:
  - Expect "toBeHidden" getByRole('navigation').first().getByRole('link', { name: 'Rooms', exact: true }) with timeout 5000ms
  - waiting for getByRole('navigation').first().getByRole('link', { name: 'Rooms', exact: true })
    13 × locator resolved to <a href="/#rooms" class="nav-link">Rooms</a>
       - unexpected value "visible"

```

```yaml
- link "Rooms":
  - /url: /#rooms
```

# Test source

```ts
  1  | const {test, expect} = require('../../framework/fixtures');
  2  | 
  3  | test('TC-10 Back restores the room list', async ({ page, home }) => {
  4  |   await home.open();
  5  |   const card = home.rooms.getByRole('link', {name: 'Book now'}).first();
  6  |   await card.click();
  7  |   await expect(page.getByRole('heading', {name: 'Price Summary'})).toBeVisible();
  8  |   await page.goBack();
  9  |   await expect(home.rooms.getByRole('heading', {name: 'Single', exact: true})).toBeVisible();
  10 | });
  11 | 
  12 | test('TC-05 mobile guest menu opens, navigates and closes', async ({ page, home }) => {
  13 |   await page.setViewportSize({width:390,height:844});
  14 |   await home.open();
  15 |   const navbar = page.getByRole('navigation').first();
  16 |   const toggle = navbar.getByRole('button');
  17 |   await toggle.click();
  18 |   const rooms = navbar.getByRole('link', {name:'Rooms',exact:true});
  19 |   await expect(rooms).toBeVisible();
  20 |   await rooms.click();
  21 |   await expect(page).toHaveURL(/#rooms$/);
> 22 |   await expect(rooms).toBeHidden();
     |                       ^ Error: expect(locator).toBeHidden() failed
  23 |   await toggle.click();
  24 |   await expect(rooms).toBeVisible();
  25 |   await toggle.click();
  26 |   await expect(rooms).toBeHidden();
  27 | });
  28 | 
  29 | test('TC-34 cold guest availability readiness', async ({ home }, info) => {
  30 |   const start = performance.now();
  31 |   await home.open();
  32 |   await home.availability.click({trial:true});
  33 |   const elapsedMs = Math.round(performance.now()-start);
  34 |   await info.attach('readiness.json', {body:JSON.stringify({elapsedMs,diagnosticBudgetMs:5000}),contentType:'application/json'});
  35 |   expect(elapsedMs, 'provisional guest readiness budget').toBeLessThanOrEqual(5000);
  36 | });
  37 | 
```