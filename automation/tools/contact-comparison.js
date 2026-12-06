const {chromium}=require('playwright');
const newman=require('newman');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const root=path.resolve(__dirname,'../..');
(async()=>{
 await require('../framework/window')();
 const b=await chromium.launch();
 try {
 const p=await b.newPage({viewport:{width:1280,height:800}});
 const cdp=await p.context().newCDPSession(p);await cdp.send('Network.enable');
 const events=[];cdp.on('Network.requestWillBeSent',e=>{if(e.request.method==='POST'&&new URL(e.request.url).origin==='https://automationintesting.online')events.push({method:e.request.method,url:e.request.url,body:e.request.postData});});
 await p.goto('https://automationintesting.online/',{waitUntil:'domcontentloaded'});
 const tag='QA'+Date.now();
 const fields={name:'QA Sample',email:'qa@example.invalid',phone:'00000000000',subject:tag,description:'Synthetic QA enquiry for assessment comparison.'};
 for(const [id,value] of Object.entries(fields))await p.locator('#'+id).fill(value);
 const resPromise=p.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).origin==='https://automationintesting.online');
 await p.getByRole('button',{name:'Submit',exact:true}).click();const res=await resPromise;
 const confirmation=p.getByText(/thanks for getting in touch/i).first();await confirmation.waitFor();
 const dir=path.join(root,'evidence/WEB-02');await fs.mkdir(dir,{recursive:true});
 await confirmation.scrollIntoViewIfNeeded();await p.screenshot({path:path.join(dir,'confirmation.png')});
 const captured=events.find(e=>e.url===res.url());if(!captured)throw Error('Missing DevTools event');
 const parsed=JSON.parse(captured.body);const fieldsSent=Array.isArray(parsed)?parsed[0]:parsed;
 if(!fieldsSent || fieldsSent.email!==fields.email)throw Error('Unexpected contact payload');
 fieldsSent.email='qa.example.invalid';const body=parsed;
 const request={name:'20 Replay own website contact request with malformed email',request:{method:'POST',url:res.url().replace('https://automationintesting.online','{{webBaseUrl}}'),header:[{key:'Content-Type',value:'application/json'}],body:{mode:'raw',raw:JSON.stringify(body,null,2)}},event:[{listen:'test',script:{exec:["pm.test('Invalid email refused',()=>pm.expect(pm.response.code).to.be.within(400,499));"]}}]};
 const sent=res.request().headers();
 request.request.header[0].value=sent['content-type']||'application/json';
 for(const key of ['next-action','accept','origin'])if(sent[key])request.request.header.push({key,value:sent[key]});
 const file=path.join(root,'api/collection.json');const collection=JSON.parse(await fs.readFile(file));collection.item[3].item=[request];await fs.writeFile(file,JSON.stringify(collection,null,2));
 const environment=JSON.parse(await fs.readFile(path.join(root,'api/environment.json')));
 const summary=await new Promise((resolve,reject)=>newman.run({collection:{...collection,item:[request]},environment,timeoutRequest:15000},(e,s)=>e?reject(e):resolve(s)));
 const x=summary.run.executions[0];const out={timestamp:new Date().toISOString(),browser:b.version(),os:os.release(),device:'Windows desktop 1280x800',captured,uiText:await confirmation.innerText(),status:res.status(),response:await res.text(),variation:{body,status:x.response?.code,response:x.response?.stream.toString(),assertionFailures:summary.run.failures.length}};
 await fs.writeFile(path.join(dir,'comparison.json'),JSON.stringify(out,null,2));console.log(out);
 }finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
