import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const root='http://localhost:8000/site/';
const pages=['index','work','case-studies','case-study-detail','services','pricing','about','process','contact','privacy','404'];
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 for(const name of pages){
 const errors=[];const external=[];const onRequest=req=>{if(!req.url().startsWith(root))external.push(req.url())};page.on('request',onRequest);const onError=r=>{if(r.status()>=400)errors.push(r.url())};page.on('response',onError);
 const response=await page.goto(root+name+'.html');assert(response.ok(),name);
 assert.equal(await page.locator('main').count(),1);
 assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex,nofollow');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,name);
 if(['index','work','case-studies'].includes(name)){const images=page.locator('img[src$="preview.jpg"]');assert.equal(await images.count(),3,name);for(const img of await images.all()){await img.scrollIntoViewIfNeeded();assert(await img.evaluate(async el=>{try{await el.decode();return el.naturalWidth===1200&&el.naturalHeight===750}catch{return false}}),name);}}
 const links=await page.locator('a[href]').evaluateAll(a=>a.map(x=>x.href).filter(x=>x.startsWith(location.origin+'/site/')&&!x.includes('#')));
 for(const link of new Set(links))assert((await page.request.get(link)).ok(),link);
 assert.deepEqual(errors,[],name);assert.deepEqual(external,[],name+' must be self-contained');page.off('response',onError);page.off('request',onRequest);
 }
 await page.goto(root+'contact.html');
 await page.getByRole('button',{name:'Prepare message'}).click();
 assert.equal(await page.locator('#draft-panel').isVisible(),false);
 await page.locator('#name').fill('Example visitor');
 await page.locator('#email').fill('visitor@example.com');
 await page.locator('#project').fill('A small business website');
 await page.getByRole('button',{name:'Prepare message'}).click();
 assert.equal(await page.locator('#draft-panel').isVisible(),true);
 assert.match(await page.locator('#draft').inputValue(),/A small business website/);
 assert.match(await page.locator('#inquiry-status').innerText(),/Nothing has been sent/);
 await page.locator('#project').fill('Updated project');
 assert.equal(await page.locator('#draft-panel').isVisible(),false);
 for(const slug of ["fern-hour","still-current","kiln-letter"]){
 for(const width of [320,768,1440]){
 await page.setViewportSize({width,height:900});
 assert((await page.goto(root+'projects/'+slug+'/index.html')).ok());
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,slug);
 assert.equal(await page.getByRole('link',{name:'Designed by One Studio'}).getAttribute('href'),'../../index.html');
 assert.equal(await page.locator('form#demo').getAttribute('aria-describedby'),'inquiry-disclosure');
 assert.match(await page.locator('#inquiry-disclosure').innerText(),/simulated inquiry/);
 assert(await page.locator('svg[role=img]').getAttribute('aria-label'));
 await page.keyboard.press('Tab');
 assert(await page.evaluate(()=>document.activeElement?.matches('a[href="#main"]')),slug+' skip link');
 await page.keyboard.press('Enter');
 assert(await page.evaluate(()=>document.activeElement?.id==='main'),slug+' skip destination focus');
 const service=page.locator('[data-choice]').first();
 const selected=await service.getAttribute('data-choice');
 await service.focus();await page.keyboard.press('Enter');
 assert.equal(await page.locator('#choice').inputValue(),selected);
 await page.locator('#time').selectOption({index:1});
 await page.getByRole('button',{name:'Preview inquiry'}).click();assert.match(await page.locator('#result').innerText(),/Nothing was booked or sent/);
 await page.goto(root+'projects/'+slug+'/index.html');await page.screenshot({path:'test-results/'+engine.name()+'-'+slug+'-'+width+'.png',fullPage:true});
 }
 }
 for(const route of ['index.html','work.html','case-studies.html','contact.html','projects/fern-hour/index.html','projects/still-current/index.html','projects/kiln-letter/index.html']){
 await page.setViewportSize({width:320,height:900});await page.goto(root+route);
 assert.equal(await page.locator('h1').count(),1,route);
 await page.keyboard.press('Tab');assert(await page.evaluate(()=>document.activeElement?.matches('a[href="#main"]')),route+' skip focus');
 await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>location.hash),'#main',route);
 const enlarge=await page.addStyleTag({content:'html{font-size:200%!important}'});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,route+' text enlargement');
 await enlarge.evaluate(e=>e.remove());
 await page.setViewportSize({width:1440,height:900});await page.goto(root+route);
 if(!route.startsWith('projects/'))await page.screenshot({path:'test-results/production-'+engine.name()+'-'+route.replace('.html','')+'.png',fullPage:true});
 }
 console.log(engine.name()+': flagship and three showcase routes verified');
 }finally{await browser.close()}
}
