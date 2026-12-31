import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const require=createRequire(import.meta.url);
const { chromium }=require(process.env.TAWOD_PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,executablePath:process.env.TAWOD_CHROMIUM||undefined,args:['--no-sandbox']});
const origin='http://127.0.0.1:4173';
const target=process.env.TAWOD_QA_OUTPUT;
if(target)await mkdir(target,{recursive:true});
const errors=[],sent=[];
let saved;
const fixture={id:'test',kind:'careers',name:'طلب اختبار',city:'الرياض',phone:'966500000000',years:3,specialty:'مهندس مدني',reference:'TW-ABC0012300000000',details:{availability:'الآن',notes:'=1+2'},status:'new',version:1,rating:0,internal_notes:'',files:['example.pdf'],created_at:'2026-12-30T12:45:00Z'};
try {
 const page=await browser.newPage({reducedMotion:'reduce'});
 page.setDefaultTimeout(12000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',res=>{if(res.url().startsWith(origin)&&res.status()>=400)errors.push(res.url());});
 await page.route('**/*',r=>{
   const url=new URL(r.request().url());
   if((url.origin===origin&&!url.pathname.endsWith('/tawod-opportunities'))||url.protocol==='blob:')return r.continue();
   const reply=json=>r.fulfill({json,headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'Content-Type'}});
   if(url.pathname.endsWith('/tawod-analytics'))return reply({partial:true,view:'applications',adminProfile:{username:'admin'},periodDays:30});
   if(!url.pathname.endsWith('/tawod-opportunities'))return r.abort();
   if(r.request().method()==='OPTIONS')return reply({});
   if(r.request().headers()['content-type'].startsWith('multipart')){
     sent.push(r.request().postDataBuffer().toString());return reply({reference:fixture.reference});
   }
   const body=r.request().postDataJSON();
   if(body.action==='track')return reply({status:'review',updated:'2026-12-31'});
   if(body.action==='badge')return reply({count:1});
   if(body.action==='detail')return reply(fixture);
   if(body.action==='export')return reply({rows:[{kind:'careers',city:fixture.city,specialty:fixture.specialty,status:fixture.status}]});
   if(body.action==='list')return reply({rows:[fixture],total:1,totals:[{kind:'careers',fresh:1,total:1},{kind:'suppliers',fresh:0,total:0},{kind:'subcontractors',fresh:0,total:0}]});
   if(body.action==='update'){saved=body;Object.assign(fixture,{status:body.status,rating:body.rating,internal_notes:body.notes});return reply({saved:true});}
   return r.abort();
 });
 const image=async name=>{if(target)await page.screenshot({path:target+'/'+name+'.png'});};
 const fit=async label=>{await page.evaluate(()=>document.fonts.ready);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,label);};
 for(const path of ['/','/en/','/contact.html','/en/contact/']){
   const response=await page.goto(origin+path);
   assert.equal(response.status(),200,path);
   for(const width of [320,390,768,1102,1440]){
     await page.setViewportSize({width,height:850});
     await fit(path+width);
     assert.equal(await page.locator('.tw-entries a').count(),4);
     const good=await page.locator('.tw-entries a').evaluateAll(links=>links.every(link=>{
       const r=link.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
       return r.top>=0&&r.bottom<innerHeight&&link.contains(hit)&&r.height>=36&&r.width>=65;
     }));
     assert.ok(good,path+' visible links at '+width);
     assert.ok(await page.locator('a[href^="tel:"]').count());
     assert.ok(await page.locator('a[href*="wa.me"]').count());
     if([320,390,1440].includes(width))await image((path==='/'?'home':path.replaceAll('/','-'))+width);
   }
 }
 for(const slug of ['careers','suppliers','subcontractors','track']){
   for(const lang of ['','en/']){
     await page.setViewportSize({width:390,height:844});
     await page.goto(origin+'/'+lang+'opportunities/'+slug+'/');
     await fit(slug+lang);
     assert.equal(await page.locator('a[href^="tel:"],a[href*="wa.me"],script[src*="analytics"],script[src*="first-party"],script[src*="googletag"]').count(),0);
     await image(lang.replace('/','')+slug);
     const data={name:'طلب تجريبي',city:'الرياض',phone:'٠٥٠٠٠٠٠٠٠٠',years:'٣',specialty:'مهندس مدني',contact:'اختبار',credit:'yes',availability:'جاهز',team:'5',coverage:'الرياض',reference:fixture.reference};
     for(const [key,value] of Object.entries(data)){
       const node=page.locator('form [name="'+key+'"]');if(!await node.count())continue;
       if(key==='credit')await node.selectOption(value);else await node.fill(value);
     }
     if(slug!=='track'){
       if(slug==='subcontractors')await page.locator('input[type=file]').setInputFiles('images/logo/tawod-logo-180.webp');
       await page.locator('[name=consent]').check();
     }
     await page.locator('button[type=submit]').click();
     await page.locator('#result h2').waitFor();
     assert.ok((await page.locator('#result').innerText()).includes(slug==='track'?lang?'Under review':'قيد المراجعة':fixture.reference));
   }
 }
 assert.equal(sent.length,6);
 for(const body of sent)assert.ok(body.includes('0500000000')&&body.includes('requestId'));
 await page.addInitScript(()=>{sessionStorage.setItem('tawodAdminToken','local-fixture');sessionStorage.setItem('opportunityStaffSession','local-individual-fixture')});
 await page.goto(origin+'/admin.html#applications');
 await page.locator('.application-row').first().waitFor();
 await fit('review');
 await image('admin');
 await page.locator('.application-row').first().click();
 await page.locator('dialog[open] #applicationReview').waitFor();
 await image('review');
 await page.locator('#applicationReview select[name=status]').selectOption('shortlisted');
 await page.locator('#applicationReview select[name=rating]').selectOption('4');
 await page.locator('#applicationReview textarea').fill('ملاحظة داخلية للاختبار');
 await page.locator('#applicationReview button').click();
 await page.locator('#applicationDialog').waitFor({state:'hidden'});
 assert.equal(saved.status,'shortlisted');assert.equal(saved.rating,'4');assert.equal(saved.version,1);
 await page.locator('#applicationExport').click();
 await page.locator('#applicationList p').waitFor();
 assert.doesNotMatch(await page.locator('#applicationList').innerText(),/TW-|9665|اختبار/);
 assert.deepEqual(errors,[]);
 console.log('Passed 20 entry layouts, 8 application and tracking flows, dashboard review and restricted working view. Synthetic data only.');
}finally{await browser.close();}
