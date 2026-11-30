import {chromium} from 'playwright';
import {resolve} from 'node:path';
const browser=await chromium.launch();
try{const page=await browser.newPage({viewport:{width:1200,height:750},deviceScaleFactor:1,reducedMotion:'reduce'});for(const slug of ['fern-hour','still-current','kiln-letter']){const response=await page.goto('http://localhost:8000/site/projects/'+slug+'/index.html');if(!response?.ok())throw Error(slug);await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:resolve('site/projects',slug,'preview.jpg'),type:'jpeg',quality:85});}}finally{await browser.close();}
