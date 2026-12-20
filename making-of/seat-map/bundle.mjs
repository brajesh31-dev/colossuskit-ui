import {readFileSync,writeFileSync} from 'node:fs';
const get=(p)=>readFileSync(new URL(p,import.meta.url));
const img=JSON.stringify('data:image/webp;base64,'+get('auditorium.webp').toString('base64'));
const code=get('runtime.js').toString().replace('__SEAT_ART__',img).replace('__SEAT_PROJECTION__',JSON.stringify(JSON.parse(get('seats.json'))));
const to=new URL('../../seat-map/seat-map.js',import.meta.url);
if(process.argv.includes('--check')){if(readFileSync(to,'utf8')!==code)throw new Error('stale Seat Map bundle')}else writeFileSync(to,code);
