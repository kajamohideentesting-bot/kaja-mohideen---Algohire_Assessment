const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { chromium } = require('playwright');
const { GuestHome } = require('../pages/guest-home');

async function inspect() {
  await require('../framework/window')();
  const dir = path.resolve(__dirname, '../../evidence/exploratory/guest-inspection', String(Date.now()));
  await fs.mkdir(dir, { recursive: true });
  const browser = await chromium.launch({channel: 'msedge', headless: false});
  const context = await browser.newContext({baseURL: 'https://automationintesting.online/', timezoneId:'Asia/Kolkata'});
  const page = await context.newPage();
  const home = new GuestHome(page);
  const clock = () => new Date(Date.now()+19800000).toISOString().replace('Z','+05:30');
  const record = data => fs.appendFile(path.join(dir,'observations.jsonl'), JSON.stringify({time:clock(), ...data})+'\n');
  await record({event:'start',actor:'AI',browser:browser.version(),os:os.release(),charter:'Guest navigation, field labels and recovery from an interrupted enquiry'});
  await context.tracing.start({ screenshots: true, snapshots:false, sources:false });
  try {
    await home.open();
    const inspectLabels = () => page.locator('label').evaluateAll(labels => labels.map(l=>({label:l.innerText,for:l.htmlFor,control:l.control?.id||null})));
    await record({case:'Contact field associations',labels:await inspectLabels(), inputs:await page.locator('input,textarea').evaluateAll(es=>es.map(e=>({id:e.id,type:e.type,accessibleLabel:e.getAttribute('aria-label')})))});
    for (const name of ['Rooms','Contact']) {
      const link = page.getByRole('contentinfo').getByRole('link',{name,exact:true});
      await link.scrollIntoViewIfNeeded();
      const href = await link.getAttribute('href');
      await link.click();
      await record({case:'Footer '+name,href,after:page.url(),scroll:await page.evaluate(()=>scrollY),targetOffset:await page.locator(name==='Rooms'?'#rooms':'#contact').evaluate(e=>e.getBoundingClientRect().top)});
    }
    await page.reload();
    await home.email.waitFor();
    await record({case:'Verify label associations after reload',labels:await inspectLabels()});
    for(const [id,value] of Object.entries({name:'QA Guest',email:'guest@example.invalid',phone:'00000000000',subject:'QA interrupted enquiry',description:'Synthetic message for local browser interruption.'})) {
      await page.locator('#'+id).fill(value);
    }
    await page.route('**/ui-api/message', route=>route.abort('internetdisconnected'));
    const failure=page.waitForEvent('requestfailed', {predicate:r=>r.url().includes('/ui-api/message')});
    await home.submit.click();
    const failed=await failure;
    await record({case:'Locally interrupted send',transport:failed.failure(),draft:await page.locator('#description').inputValue(),alerts:await page.locator('.alert,[role=alert]').allInnerTexts()});
    await page.locator('#description').scrollIntoViewIfNeeded();
    await page.screenshot({path:path.join(dir,'interrupted.png')});
  } finally {
    await context.tracing.stop({path:path.join(dir,'trace.zip')});
    await record({event:'end'});
    await browser.close();
  }
}
inspect().catch(e=>{console.error(e.message);process.exitCode=1});
