import {readFileSync,writeFileSync} from 'node:fs';
const get=f=>readFileSync(new URL(f,import.meta.url));
const src=get('runtime.js').toString().replace('__CUE_ART__',JSON.stringify('data:image/webp;base64,'+get('bench.webp').toString('base64'))).replace('__CUE_ANCHORS__',JSON.stringify(JSON.parse(get('projection.json'))));
const target=new URL('../../cue-points/cue-points.js',import.meta.url);
if(process.argv.includes('--check')){if(readFileSync(target,'utf8')!==src)throw Error('stale Cue Points bundle');}else writeFileSync(target,src);
