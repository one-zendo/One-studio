import {mkdir,copyFile,rm} from 'node:fs/promises';
await rm('portfolio-preview',{recursive:true,force:true});
await mkdir('portfolio-preview',{recursive:true});
for(const file of ['index.html','style.css','app.js'])await copyFile(file,'portfolio-preview/'+file);
