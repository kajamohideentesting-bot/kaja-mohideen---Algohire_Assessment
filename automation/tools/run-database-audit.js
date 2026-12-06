const { chromium }=require('playwright');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
(async()=>{
 await require('../framework/window')();
 const b=await chromium.launch();
 try{
  const page=await b.newPage({viewport:{width:1440,height:900}});
  page.setDefaultTimeout(12000);
  await page.goto('https://www.db-fiddle.com/',{waitUntil:'domcontentloaded'});
  await page.getByText(/Database: MySQL/).first().click();
  console.log('Engines:',(await page.locator('body').innerText()).slice(0,1800));
  const pg=page.getByText('PostgreSQL',{exact:true}).first();
  await pg.hover();
  const group=pg.locator('..');
  console.log('PostgreSQL choices:',await group.innerText());
  const link=group.getByText('16',{exact:true});
  await link.click();
  const seed=await fs.readFile(path.join(root,'sql/seed.sql'),'utf8');
  const queries=await fs.readFile(path.join(root,'sql/queries.sql'),'utf8');
  await page.locator('.CodeMirror').nth(0).evaluate((e,v)=>e.CodeMirror.setValue(v),seed);
  await page.locator('.CodeMirror').nth(1).evaluate((e,v)=>e.CodeMirror.setValue(v),queries);
  await page.getByText('Run',{exact:true}).first().click();
  await page.getByText('A09 confirmed room overlap',{exact:true}).first().waitFor({timeout:60000}).catch(async e=>{console.log((await page.locator('body').innerText()).slice(-1800));throw e});
  const tables=await page.locator('table').evaluateAll(tables=>tables.map(t=>Array.from(t.rows,row=>Array.from(row.cells,c=>c.innerText))));
  const out=path.join(root,'evidence/SQL-01');await fs.mkdir(out,{recursive:true});
  await fs.writeFile(path.join(out,'results.json'),JSON.stringify({timestamp:new Date().toISOString(),host:page.url(),browser:b.version(),os:os.release(),device:'Desktop 1440x900',tables},null,2));
  console.log('Saved',tables.length,'result tables');
 }finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
