import {mkdir,copyFile,rm} from 'node:fs/promises';
await rm('portfolio-preview',{recursive:true,force:true});
await mkdir('portfolio-preview',{recursive:true});
for(const file of ['index.html','style.css','app.js'])await copyFile(file,'portfolio-preview/'+file);

// Include the tested independent concept in the noncommercial preview package.
await mkdir('portfolio-preview/projects/the-good-cut',{recursive:true});
for(const file of ['index.html','style.css','app.js','mark.svg','studio.svg','tools.svg'])await copyFile('projects/the-good-cut/'+file,'portfolio-preview/projects/the-good-cut/'+file);
