import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
await mkdir('test-results',{recursive:true});
for(const engine of [chromium,webkit]){
const browser=await engine.launch();
try{const page=await browser.newPage({reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
for(const width of [320,390,768,1024,1440]){
await page.setViewportSize({width,height:900});assert((await page.goto('http://localhost:8000/portfolio-preview/projects/the-good-cut/')).ok());assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex,nofollow');assert.equal(await page.locator('h1').count(),1);assert(await page.locator('.hero-book').isVisible());assert((await page.request.get('http://localhost:8000/portfolio-preview/index.html')).ok());assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
for(const img of await page.locator('main img').all())assert(await img.evaluate(async e=>{await e.decode();return e.naturalWidth>0}));
await page.screenshot({path:'test-results/good-cut-'+engine.name()+'-'+width+'.png',fullPage:true,animations:'disabled'});
await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Skip to content');await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>location.hash),'#main');
await page.locator('[data-service="combo"]').click();assert.equal(await page.locator('#service').inputValue(),'combo');await page.locator('#slot').selectOption({index:1});await page.getByRole('button',{name:'Preview appointment'}).click();assert.match(await page.locator('#summary').innerText(),/No appointment was booked/);await page.locator('#slot').selectOption({index:2});assert.equal(await page.locator('#summary').innerText(),'');
}assert.deepEqual(errors,[]);console.log(engine.name()+' Good Cut verified');
}finally{await browser.close()}}
