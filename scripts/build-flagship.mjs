import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const pages=['home','work','case-studies','case-study-detail','services','pricing','about','process','contact','privacy','404'];
const out=resolve('site');
await mkdir(out,{recursive:true});
for(const page of pages){
 let html=await readFile('studio/design/'+page+'.html','utf8');
 html=html.replaceAll('href="home.html"','href="index.html"').replaceAll('href="#main" aria-label="One Studio — Home"','href="index.html" aria-label="One Studio — Home"');
 html=html.replace(/(href|src)="\.\.\//g,'$1="../studio/').replace(/href="(home-design|internal-design)\.css"/g,'href="../studio/design/$1.css"');
 html=html.replace(/ — design preview(?=<\/title>)/g,'').replace(/Internal design preview[^<]*?(?= <button)/g,'Pre-release website · not yet accepting inquiries.');
 if(!html.includes('noindex,nofollow'))throw new Error('Pre-release indexing guard missing: '+page);
 await writeFile(resolve(out,page==='home'?'index.html':page+'.html'),html);
}
console.log('Generated '+pages.length+' pre-release flagship routes in site/');
