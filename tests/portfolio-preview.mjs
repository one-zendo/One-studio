import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const root='http://localhost:8000/portfolio-preview/';
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
 const page=await browser.newPage();
 for(const width of [320,390,768,1024,1440]){
 await page.setViewportSize({width,height:900});
 assert((await page.goto(root)).ok());
 assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex,nofollow');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
 assert.equal(await page.locator('a[href^="projects/"],img[src^="projects/"]').count(),0);
 for(const id of ['work','pricing','process','inquiry'])assert.equal(await page.locator('#'+id).count(),1);
 await page.locator('.hero').evaluate(async el=>{await Promise.all(el.getAnimations().map(a=>a.finished.catch(()=>{})));});
 assert.equal(await page.locator('.hero').evaluate(el=>getComputedStyle(el).opacity),'1');
 await page.screenshot({animations:'disabled',path:'test-results/consolidated-'+engine.name()+'-'+width+'.png',fullPage:true});
 }
 await page.locator('#name').fill('Test visitor');await page.locator('#details').fill('Test website');
 await page.getByRole('button',{name:'Prepare project brief'}).click();
 assert.match(await page.locator('#output').inputValue(),/Test website/);
 assert.match(await page.locator('#status').innerText(),/Nothing has been sent/);
 await page.locator('#details').fill('Changed');assert.equal(await page.locator('#result').isVisible(),false);
 console.log(engine.name()+': consolidated portfolio checks passed');
 }finally{await browser.close()}
}
