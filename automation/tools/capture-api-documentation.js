const {chromium}=require('playwright');
const fs=require('node:fs/promises');
const path=require('node:path');
(async()=>{await require('../framework/window')();const b=await chromium.launch();
try{const p=await b.newPage();await p.goto('https://restful-booker.herokuapp.com/apidoc/index.html',{waitUntil:'domcontentloaded'});
await p.locator('article').first().waitFor();
const excerpts=await p.locator('article').evaluateAll(articles=>articles.map(a=>({
 endpoint:a.id,success:a.innerText.match(/Success \d{3}/)?.[0],example:a.innerText.match(/HTTP\/1\.1 \d{3} [A-Za-z ]+/)?.[0],
 checkout:a.innerText.match(/Return bookings that have a checkout date[^.]+[.]/)?.[0]
})));
await fs.writeFile(path.resolve(__dirname,'../../evidence/API-01/documentation.json'),JSON.stringify({url:p.url(),timestamp:new Date().toISOString(),browser:b.version(),excerpts},null,2));
console.log(excerpts.map(x=>x.endpoint));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
