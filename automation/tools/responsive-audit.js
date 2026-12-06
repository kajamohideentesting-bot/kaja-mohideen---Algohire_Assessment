const { chromium, firefox, webkit } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

async function run() {
  await require('../framework/window')();
  const dir = path.resolve(__dirname, '../../evidence/exploratory', 'responsive-' + Date.now());
  await fs.mkdir(dir, { recursive: true });
  console.log(dir);
  for (const [engine, launcher] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await launcher.launch();
    try {
      for (const [size, width, height] of [['phone', 390, 844], ['tablet', 768, 1024], ['desktop', 1440, 900]]) {
        const page = await browser.newPage({ viewport: { width, height } });
        const id = engine + '-' + size;
        const result = { id, width, height, version: browser.version(), time: new Date().toISOString(), crashes: 0, errors: [], checks: [] };
        page.on('crash', () => result.crashes++);
        page.on('pageerror', e => result.errors.push(e.name + ': ' + e.message.slice(0, 200)));
        try {
          const response = await page.goto('https://automationintesting.online/', { waitUntil: 'domcontentloaded' });
          result.http = response.status();
          await page.locator('#rooms .card img').first().waitFor();
          const nav = page.getByRole('navigation').first();
          const rooms = nav.getByRole('link', { name: 'Rooms', exact: true });
          if (!await rooms.isVisible()) await nav.getByRole('button').click();
          await rooms.click();
          result.roomsNavigation = new URL(page.url()).hash === '#rooms';
          for (const selector of ['nav', '#rooms .card', '#contact', '#description']) {
            const boxes = await page.locator(selector).evaluateAll(nodes => nodes.map(n => {
              const b = n.getBoundingClientRect();
              return { left: b.left, right: b.right, height: b.height };
            }));
            result.checks.push({ selector, count: boxes.length, fits: boxes.length > 0 && boxes.every(b => b.height > 0 && b.left >= -1 && b.right <= width + 1) });
          }
          result.overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          await page.screenshot({ path: path.join(dir, id + '.png'), fullPage: true });
        } catch (e) { result.executionError = e.message.slice(0, 350); }
        await fs.writeFile(path.join(dir, id + '.json'), JSON.stringify(result, null, 2));
        console.log(id, result.http, result.overflow, result.checks.filter(c => !c.fits), result.crashes, result.errors.length, result.executionError || '');
        await page.close();
      }
    } finally { await browser.close(); }
  }
}
run().catch(e => { console.error(e.message); process.exitCode = 1; });
