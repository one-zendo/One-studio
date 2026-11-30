import {mkdir,copyFile,rm} from 'node:fs/promises';
await rm('portfolio-preview',{recursive:true,force:true});
await mkdir('portfolio-preview',{recursive:true});
for(const file of ['index.html','style.css','app.js'])await copyFile(file,'portfolio-preview/'+file);
for(const slug of ['fern-hour','still-current','kiln-letter']){
 const dest='portfolio-preview/projects/'+slug;await mkdir(dest,{recursive:true});
 for(const file of ['index.html','style.css','demo.js','preview.jpg'])await copyFile('site/projects/'+slug+'/'+file,dest+'/'+file);
}
console.log('Consolidated portfolio preview packaged');
