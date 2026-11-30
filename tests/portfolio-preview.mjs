import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
const root='http://localhost:8000/portfolio-preview/';
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
 const page=await browser.newPage();
 for(const width of [320,390,768,1440]){
 await page.setViewportSize({width,height:900});
 assert((await page.goto(root)).ok());
 assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex,nofollow');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
 const images=page.locator('.showcase-preview');assert.equal(await images.count(),3);
 for(const img of await images.all()){await img.scrollIntoViewIfNeeded();assert(await img.evaluate(async e=>{await e.decode();return e.naturalWidth===1200&&e.naturalHeight===750}));}
 for(const slug of ['fern-hour','still-current','kiln-letter'])assert((await page.request.get(root+'projects/'+slug+'/index.html')).ok());
 await page.screenshot({path:'test-results/consolidated-'+engine.name()+'-'+width+'.png',fullPage:true});
 }
 await page.locator('#name').fill('Test visitor');await page.locator('#details').fill('Test website');
 await page.getByRole('button',{name:'Prepare project brief'}).click();
 assert.match(await page.locator('#output').inputValue(),/Test website/);
 assert.match(await page.locator('#status').innerText(),/Nothing has been sent/);
 await page.locator('#details').fill('Changed');assert.equal(await page.locator('#result').isVisible(),false);
 console.log(engine.name()+': consolidated portfolio checks passed');
 }finally{await browser.close()}
}
