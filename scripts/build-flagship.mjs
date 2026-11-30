import {readFile,mkdir,writeFile,copyFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
const pages=['home','work','case-studies','case-study-detail','services','pricing','about','process','contact','privacy','404'];
const out=resolve('site');
await mkdir(out,{recursive:true});
for(const page of pages){
 let html=await readFile('studio/design/'+page+'.html','utf8');
 html=html.replaceAll('href="home.html"','href="index.html"').replaceAll('href="#main" aria-label="One Studio — Home"','href="index.html" aria-label="One Studio — Home"');
 html=html.replace(/(href|src)="\.\.\//g,'$1="../studio/').replace(/href="(home-design|internal-design)\.css"/g,'href="../studio/design/$1.css"');
 html=html.replace(/ — design preview(?=<\/title>)/g,'').replace(/Internal design preview[^<]*?(?= <button)/g,'Pre-release website · not yet accepting inquiries.');
 if(!html.includes('noindex,nofollow'))throw new Error('Pre-release indexing guard missing: '+page);
 const assets=[...html.matchAll(/(?:href|src)="\.\.\/studio\/([^"]+)"/g)].map(m=>m[1]);
 for(const asset of new Set(assets)){
  if(!/\.(css|js|svg|woff2|png|webp|jpg)$/.test(asset)||asset.includes('..'))throw new Error('Unexpected asset: '+asset);
  const dest=resolve(out,'assets',asset);
  await mkdir(dirname(dest),{recursive:true});
  await copyFile(resolve('studio',asset),dest);
 }
 html=html.replaceAll('../studio/','assets/');
 if(page==='home')html=html.replace('<p>Our new collection is in development.</p>',"<ul class=\"os-editorial-list\"><li><h3>Fern Hour</h3><p>Floral studio · Independent concept</p><p>A seasonal editorial identity and direct path from arrangement discovery to a simulated inquiry.</p><a class=\"os-link\" href=\"projects/fern-hour/index.html\">Explore Fern Hour</a></li><li><h3>Still Current</h3><p>Movement studio · Independent concept</p><p>A calm visual language and clear class selection for first-time visitors.</p><a class=\"os-link\" href=\"projects/still-current/index.html\">Explore Still Current</a></li><li><h3>Kiln &amp; Letter</h3><p>Ceramics workshop · Independent concept</p><p>Warm material-inspired illustration and an approachable workshop selection flow.</p><a class=\"os-link\" href=\"projects/kiln-letter/index.html\">Explore Kiln &amp; Letter</a></li></ul>");
 if(page==='work'||page==='case-studies')html=html.replace('<p>Our new collection is in development.</p><a class="os-link" href="case-study-detail.html">Inspect case study layout specimen</a>',"<ul class=\"os-editorial-list\"><li><h3>Fern Hour</h3><p>Floral studio · Independent concept</p><p>A seasonal editorial identity and direct path from arrangement discovery to a simulated inquiry.</p><a class=\"os-link\" href=\"projects/fern-hour/index.html\">Explore Fern Hour</a></li><li><h3>Still Current</h3><p>Movement studio · Independent concept</p><p>A calm visual language and clear class selection for first-time visitors.</p><a class=\"os-link\" href=\"projects/still-current/index.html\">Explore Still Current</a></li><li><h3>Kiln &amp; Letter</h3><p>Ceramics workshop · Independent concept</p><p>Warm material-inspired illustration and an approachable workshop selection flow.</p><a class=\"os-link\" href=\"projects/kiln-letter/index.html\">Explore Kiln &amp; Letter</a></li></ul>");
 await writeFile(resolve(out,page==='home'?'index.html':page+'.html'),html);
}
console.log('Generated '+pages.length+' pre-release flagship routes in site/');

for(const slug of ["fern-hour","still-current","kiln-letter"]){
 const dir=resolve(out,'projects',slug);await mkdir(dir,{recursive:true});
 for(const file of ['index.html','style.css','demo.js'])await copyFile(resolve('projects',slug,file),resolve(dir,file));
}
