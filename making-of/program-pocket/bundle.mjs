import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('./',import.meta.url), art={};
for(const n of ['lobby','program']) art[n]='data:image/webp;base64,'+(await readFile(new URL('assets/'+n+'.webp',root))).toString('base64');
const source=await readFile(new URL('component.js',root),'utf8');
await writeFile(new URL('../../program-pocket/program-pocket.js',root),source.replace('/* ARTWORK */ null',JSON.stringify(art)));
