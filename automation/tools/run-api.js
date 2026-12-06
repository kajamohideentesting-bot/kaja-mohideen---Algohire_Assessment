const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const {chromium}=require('playwright');
const newman=require('newman');
const root=path.resolve(__dirname,'../..');
(async()=>{
 await require('../framework/window')();
 const dataProbe=process.argv.includes('--data-probe');
 const negativeProbe=process.argv.includes('--negative-probe');
 const dir=path.join(root,negativeProbe?'evidence/API-03':dataProbe?'evidence/API-02':'evidence/API-01');await fs.mkdir(dir,{recursive:true});
 const env=JSON.parse(await fs.readFile(path.join(root,'api/environment.json')));
 let username=process.env.BOOKER_USERNAME,password=process.env.BOOKER_PASSWORD;
 // The shared service publishes its demo login. Obtain defaults only in memory.
 const browser=await chromium.launch();
 try {
 const page=await browser.newPage();await page.goto('https://restful-booker.herokuapp.com/apidoc/index.html',{waitUntil:'domcontentloaded'});
 const docs=await page.locator('article').first().innerText();
 username ||= docs.match(/"username"\s*:\s*"([^"]+)"/)?.[1];
 password ||= docs.match(/"password"\s*:\s*"([^"]+)"/)?.[1];
 }finally{await browser.close()}
 if(!username||!password)throw Error('Demo login unavailable. Set BOOKER_USERNAME and BOOKER_PASSWORD.');
 env.values.find(v=>v.key==='username').value=username;env.values.find(v=>v.key==='password').value=password;
 const collection=JSON.parse(await fs.readFile(path.join(root,'api/collection.json')));
 collection.item=collection.item.slice(0,3);
 if(negativeProbe){
   const [login,create,,, ,remove]=collection.item[0].item;
   const probes=[['missing checkout',{bookingdates:{checkin:'2027-03-12'}}],['null price',{totalprice:null}],['negative price',{totalprice:-8}],['string price',{totalprice:'test'}],['whitespace family name',{lastname:'   '}]];
   const requests=[login];
   for(const [label,change] of probes){
     const probe=structuredClone(create);
     probe.name=label;
     probe.request.body.raw=JSON.stringify({...JSON.parse(probe.request.body.raw),...change});
     probe.event.find(e=>e.listen==='test').script.exec=[
       "pm.test('Client receives a validation response',()=>pm.expect(pm.response.code).to.be.within(400,499));",
       "if(pm.response.code===200){const d=pm.response.json();if(d.booking?.firstname===pm.environment.get('tag')&&Number.isInteger(d.bookingid))pm.environment.set('bookingId',d.bookingid);}"
     ];
     const cleanup=structuredClone(remove);
     cleanup.name='Cleanup '+label;
     requests.push(probe,cleanup);
   }
   collection.item=[{name:'Negative validation on owned synthetic input',item:requests}];
 }
 if(dataProbe){
   const [login,create,read,,,remove,confirm]=collection.item[0].item;
   const payload=JSON.parse(create.request.body.raw);
   payload.totalprice=0;
   create.request.body.raw=JSON.stringify(payload);
   create.name='Create a zero-total positive-length booking';
   read.name='Read back zero-total booking';
   read.event.find(e=>e.listen==='test').script.exec=[
     "pm.test('Owned booking with zero total persists',()=>{pm.response.to.have.status(200);const b=pm.response.json();pm.expect(b.firstname).to.equal(pm.environment.get('tag'));pm.expect(b.totalprice).to.equal(0);pm.expect(b.bookingdates.checkout>b.bookingdates.checkin).to.equal(true);});"
   ];
   collection.item=[{name:'SQL A02 monetary boundary',item:[login,create,read,remove,confirm]}];
 }
 const started=new Date().toISOString();
 const summary=await new Promise((resolve,reject)=>newman.run({collection,environment:env,timeoutRequest:15000,delayRequest:150,iterationCount:1,ignoreRedirects:true},(e,s)=>e?reject(e):resolve(s)));
 let lastOwnId;
 const records=summary.run.executions.map(x=>{
 const url=x.request.url.toString(), login=url.endsWith('/auth');
 const raw=x.response?.stream?.toString()||'';
 let response=raw;try {response=JSON.parse(raw);if(response.token)response.token='[redacted]';}catch{}
 if(response?.bookingid)lastOwnId=response.bookingid;
 if(Array.isArray(response))response={count:response.length,ownId:lastOwnId,ownIdPresent:response.some(r=>r.bookingid===lastOwnId)};
 return {name:x.item.name,method:x.request.method,url,requestBody:login?'[login fields redacted]':x.request.body?.raw,credential:x.request.headers.has('Authorization')?'Basic (redacted)':x.request.headers.has('Cookie')?'Cookie (redacted)':'none',status:x.response?.code,contentType:x.response?.headers.get('Content-Type'),elapsedMs:x.response?.responseTime,response,assertions:(x.assertions||[]).map(a=>({name:a.assertion,passed:!a.error})),error:x.requestError?.code};
 });
 const result={started,finished:new Date().toISOString(),client:'Newman '+require('newman/package.json').version,os:os.release(),device:'Windows desktop',records,failures:summary.run.failures.map(f=>({source:f.source?.name,name:f.error?.name}))};
 await fs.writeFile(path.join(dir,'run.json'),JSON.stringify(result,null,2));console.log(records.map(r=>[r.name,r.status,r.error]));console.log('Failures:',result.failures);
})().catch(e=>{console.error(e.message);process.exitCode=1});
