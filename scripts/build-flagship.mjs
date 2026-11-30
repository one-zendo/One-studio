import {readFile,mkdir,writeFile,copyFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
const projects=[['fern-hour','Fern Hour','Floral studio','A seasonal editorial identity and direct path from arrangement discovery to a simulated inquiry.'],['still-current','Still Current','Movement studio','A calm visual language and clear class selection for first-time visitors.'],['kiln-letter','Kiln &amp; Letter','Ceramics workshop','Warm material-inspired illustration and an approachable workshop selection flow.']];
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
 const listing='<ul class="os-editorial-list">'+projects.map(([slug,name,industry,description])=>'<li><h3>'+name+'</h3><p>'+industry+' · Independent concept</p><a href="projects/'+slug+'/index.html"><img src="projects/'+slug+'/preview.jpg" width="1200" height="750" style="display:block;width:100%;height:auto" alt="'+name+' website screenshot" loading="lazy"></a><p>'+description+'</p><a class="os-link" href="projects/'+slug+'/index.html">Explore '+name+'</a></li>').join('')+'</ul>';
 if(page==='home'||page==='work'||page==='case-studies')html=html.replace(/<p>Our new collection is in development\.<\/p>(?:<a[^>]*>Inspect case study layout specimen<\/a>)?/,listing);
 html=html.replace(/<p>Internal preview: screenshots and case study evidence pending\.<\/p>/g,'').replace(/<aside id="route-reservations"[^>]*>[\s\S]*?<\/aside>/g,'').replace(/<section class="os-editorial os-page-requirements">[\s\S]*?<\/section>/g,'');
 html=html.replace('Pre-release website · not yet accepting inquiries.','Portfolio preview · inquiries are not open yet.');

 await writeFile(resolve(out,page==='home'?'index.html':page+'.html'),html);
}
console.log('Generated '+pages.length+' pre-release flagship routes in site/');

for(const slug of ["fern-hour","still-current","kiln-letter"]){
 const dir=resolve(out,'projects',slug);await mkdir(dir,{recursive:true});
 for(const file of ['index.html','style.css','demo.js'])await copyFile(resolve('projects',slug,file),resolve(dir,file));
}
