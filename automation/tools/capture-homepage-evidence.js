const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
(async () => {
  await require('../framework/window')();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({viewport:{width:1280,height:800}});
    const dir = path.resolve(__dirname,'../../evidence/WEB-01');
    await fs.mkdir(dir,{recursive:true});
    const observed = { time:new Date().toISOString(), browser:browser.version(), os:os.release(), device:'Desktop 1280x800', requests:[] };
    page.on('response', r => {
      const u = new URL(r.url());
      if (u.origin === 'https://automationintesting.online' && u.pathname.startsWith('/api/')) observed.requests.push({method:r.request().method(), path:u.pathname,status:r.status()});
    });
    const response = await page.goto('https://automationintesting.online/',{waitUntil:'domcontentloaded', timeout:45000});
    observed.status = response.status();
    await page.getByRole('heading').first().waitFor({timeout:15000});
    observed.headings = await page.getByRole('heading').allTextContents();
    observed.controls = await page.locator('button,input,textarea').evaluateAll(els=>els.map(e=>({tag:e.tagName,id:e.id,name:e.name,text:e.tagName==='BUTTON'?e.innerText:undefined})));
    await page.screenshot({path:path.join(dir,'home.png')});
    await fs.writeFile(path.join(dir,'observation.json'),JSON.stringify(observed,null,2));
    console.log(JSON.stringify(observed));
  } finally { await browser.close(); }
})().catch(e=>{console.error(e.message);process.exitCode=1});
