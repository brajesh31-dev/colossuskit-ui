import {readFileSync,writeFileSync} from 'node:fs';
const get=f=>readFileSync(new URL(f,import.meta.url));
const asset='data:image/webp;base64,'+get('calendar.webp').toString('base64');
const code=get('runtime.js').toString().replace('__CAL_ART__',JSON.stringify(asset)).replace('__CAL_POINTS__',JSON.stringify(JSON.parse(get('projection.json'))));
const out=new URL('../../billboard-calendar/billboard-calendar.js',import.meta.url);
if(process.argv.includes('--check')){if(readFileSync(out,'utf8')!==code)throw Error('stale Billboard Calendar bundle');}else writeFileSync(out,code);
