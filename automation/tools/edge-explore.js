const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');
const os = require('node:os');

async function main() {
  await require('../framework/window')();
  const started = Date.now();
  const ist = () => new Date(Date.now()+19800000).toISOString().replace('Z','+05:30');
  const dir = path.resolve(__dirname,'../../evidence',process.argv[2] || 'EDGE-GUEST',String(started));
  fs.mkdirSync(dir,{recursive:true});
  const log = (file,data) => fs.appendFileSync(path.join(dir,file+'.jsonl'), JSON.stringify({time:ist(),...data})+'\n');
  const browser = await chromium.launch({channel:'msedge',headless:false});
  const context = await browser.newContext({viewport:{width:1280,height:850},timezoneId:'Asia/Kolkata'});
  const p = await context.newPage();
  p.setDefaultTimeout(8000);
  p.on('console',m=>{if(m.type()==='error')log('console',{type:'error',text:m.text().replace(/https?:\/\/\S+/g,'[resource]').slice(0,180)})});
  p.on('pageerror',e=>log('console',{type:'pageerror',name:e.name}));
  p.on('response',r=>{const u=new URL(r.url());if(u.origin==='https://automationintesting.online' && !u.pathname.startsWith('/_next/static'))log('network',{method:r.request().method(),path:u.pathname,status:r.status()})});
  const snap=async id=>p.screenshot({path:path.join(dir,id+'.png')});
  const note=(id,steps,expected,actual,status)=>log('observations',{actor:'AI',id,steps,expected,actual,status});
  const dom=()=>p.locator('body').ariaSnapshot();
  log('session',{actor:'AI',event:'start',browser:browser.version(),os:os.release(),device:'Windows desktop 1280x850'});
  fs.writeFileSync(path.join(dir,'console.jsonl'),'');
  await context.tracing.start({screenshots:false,snapshots:false,sources:false});
  await p.goto('https://automationintesting.online/',{waitUntil:'domcontentloaded'});
  await p.getByRole('link',{name:/book now/i}).first().waitFor();
  console.log('READY',dir,await dom());
  // Commands are typed by the local test operator. Page content is never evaluated as a command.
  const input=readline.createInterface({input:process.stdin,terminal:false});
  for await(const line of input) {
    if(line.trim()==='END')break;
    try{console.log('RESULT',await eval('(async()=>{'+line+'})()'))}catch(e){console.log('ERROR',e.message)}
  }
  await context.tracing.stop({path:path.join(dir,'trace.zip')});
  log('session',{event:'end',elapsedSeconds:Math.round((Date.now()-started)/1000)});
  await browser.close();
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
