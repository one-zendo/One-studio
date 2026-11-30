import { chromium, webkit } from 'playwright';
const pages=['home','work','case-studies','case-study-detail','services','pricing','about','process','contact','privacy','404'];
import { mkdir } from 'node:fs/promises';
await mkdir('test-results',{recursive:true});
let failures=0, observations=0;
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 for(const width of [320,375,390,466,678,768,1024,1440]){
 for(const height of [900,466]){
 const page=await browser.newPage({viewport:{width,height}});
 for(const name of pages){
 await page.goto('http://localhost:8000/studio/design/'+name+'.html');
 for(const theme of ['light','dark']){
 await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
 const result=await page.evaluate(()=>{const h=document.querySelector('.os-header');window.scrollTo(0,500);return {overflow:document.documentElement.scrollWidth>innerWidth+1,sticky:Math.abs(h.getBoundingClientRect().top)<2};});
 observations++;
 if([320,768,1440].includes(width)&&height===900) { await page.evaluate(()=>window.scrollTo(0,0)); await page.screenshot({path:`test-results/${engine.name()}-${width}-${name}-${theme}.png`,fullPage:true}); }
 if(result.overflow||!result.sticky){failures++;console.error(engine.name(),width,height,name,theme,result);}
 }
 if(width===320||width===768){
 const spacing=await page.addStyleTag({content:'* { line-height:1.5 !important; letter-spacing:.12em !important; word-spacing:.16em !important; } p { margin-block-end:2em !important; }'});
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)){failures++;console.error('Text spacing overflow',engine.name(),width,name);}
 await spacing.evaluate(el=>el.remove());
 const zoom=await page.addStyleTag({content:'html { font-size:200% !important; }'});
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)){failures++;console.error('Text resize overflow',engine.name(),width,name,await page.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,12).map(e=>({tag:e.tagName,cls:e.className,right:e.getBoundingClientRect().right}))));}
 await zoom.evaluate(el=>el.remove());
 }
 if(width<1024){const menu=page.locator('.os-menu');await menu.focus();await page.keyboard.press('Enter');if(await menu.getAttribute('aria-expanded')!=='true')failures++;await page.keyboard.press('Escape');if(await menu.getAttribute('aria-expanded')!=='false'||!await menu.evaluate(e=>e===document.activeElement)){failures++;console.error('Keyboard focus restoration',engine.name(),width,name);}}
 }
 await page.close();
 }}
 const resetPage=await browser.newPage();
 for(const folder of ['design','wireframes']){
  for(const name of ['home','work','case-studies','case-study-detail']){
   const response=await resetPage.goto('http://localhost:8000/studio/'+folder+'/'+name+'.html');
   const main=await resetPage.locator('main').innerText();
   const expected=name==='case-study-detail'?(folder==='design'?'Inside the concepts.':'Verified project evidence required.'):'Our new collection is in development.';
   if(!response?.ok()||!main.includes(expected)||/\b(SORA|GOODPAW|NORTHLINE)\b/i.test(main)){failures++;console.error('Showcase reset regression',engine.name(),folder,name);}
   else console.log('Showcase reset verified',engine.name(),folder,name);
  }
 }
 await resetPage.close();
 await browser.close();
}
if(failures)process.exitCode=1;
console.log('Responsive observations:',observations,'failures:',failures);
