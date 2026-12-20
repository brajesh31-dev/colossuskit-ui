import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('./',import.meta.url), images={};
for(const n of ['idle','fog-bay','midnight-molt','long-shadow']) images[n]='data:image/webp;base64,'+(await readFile(new URL('assets/'+n+'.webp',root))).toString('base64');
const src=await readFile(new URL('component.js',root),'utf8');
await writeFile(new URL('../../marquee-index/marquee-index.js',root),src.replace('/* ARTWORK */ null',JSON.stringify(images)));
