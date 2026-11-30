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
 if([320,768,1440].includes(width)&&height===900) await page.screenshot({path:`test-results/${engine.name()}-${width}-${name}-${theme}.png`,fullPage:true});
 if(result.overflow||!result.sticky){failures++;console.error(engine.name(),width,height,name,theme,result);}
 }
 if(width<1024){const menu=page.locator('.os-menu');await menu.click();if(await menu.getAttribute('aria-expanded')!=='true')failures++;await page.keyboard.press('Escape');if(await menu.getAttribute('aria-expanded')!=='false')failures++;}
 }
 await page.close();
 }}
 await browser.close();
}
if(failures)process.exitCode=1;
console.log('Responsive observations:',observations,'failures:',failures);
