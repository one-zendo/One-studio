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
 const links=await page.locator('a[href]').evaluateAll(a=>a.map(x=>x.href).filter(x=>x.startsWith(location.origin+'/site/')&&!x.includes('#')));
 for(const link of new Set(links))assert((await page.request.get(link)).ok(),link);
 assert.deepEqual(errors,[],name);assert.deepEqual(external,[],name+' must be self-contained');page.off('response',onError);page.off('request',onRequest);
 }
 console.log(engine.name()+': 11 production routes verified');
 }finally{await browser.close()}
}
