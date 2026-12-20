import {readFile,writeFile} from 'node:fs/promises';
const at=p=>new URL(p,import.meta.url);
const image=async name=>'data:image/webp;base64,'+(await readFile(at('assets/'+name+'.webp'))).toString('base64');
const geometry=JSON.parse(await readFile(at('assets/geometry.json'),'utf8'));
const art={geometry,case:await image('case'),tins:await Promise.all([0,1,2].map(i=>image('tin-'+i)))};
const marker='/* @ASSETS@ */ null';
const source=await readFile(at('runtime.js'),'utf8');
if(source.split(marker).length!==2)throw Error('Expected asset marker exactly once');
const bundle=at('../../splice-tray/splice-tray.js'), code=source.replace(marker,()=>JSON.stringify(art));
if(process.argv.includes('--check')){if(await readFile(bundle,'utf8')!==code)throw Error('Generated bundle is stale');}
else await writeFile(bundle,code);
