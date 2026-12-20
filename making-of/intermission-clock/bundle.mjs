import {readFileSync,writeFileSync} from 'node:fs';
const get=f=>readFileSync(new URL(f,import.meta.url));
const bin=JSON.stringify('data:image/webp;base64,'+get('clock.webp').toString('base64'));
const src=get('runtime.js').toString().replace('__INTERMISSION_IMAGE__',bin).replace('__INTERMISSION_POINTS__',JSON.stringify(JSON.parse(get('projection.json'))));
const f=new URL('../../intermission-clock/intermission-clock.js',import.meta.url);
if(process.argv.includes('--check')){if(readFileSync(f,'utf8')!==src)throw Error('stale Intermission Clock bundle')}else writeFileSync(f,src);
