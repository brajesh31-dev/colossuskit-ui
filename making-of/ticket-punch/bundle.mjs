import {readFileSync,writeFileSync} from 'node:fs';
const get=(f)=>readFileSync(new URL(f,import.meta.url));
const data=(f)=>'data:image/webp;base64,'+get(f).toString('base64');
const payload=get('runtime.js').toString('utf8')
 .replace('__TICKET_ASSETS__',JSON.stringify({booth:data('booth.webp'),handle:data('handle.webp')}))
 .replace('__TICKET_POINTS__',JSON.stringify(JSON.parse(get('projection.json'))));
const out=new URL('../../ticket-punch/ticket-punch.js',import.meta.url);
if(process.argv.includes('--check')){
 if(readFileSync(out,'utf8')!==payload)throw Error('Ticket Punch bundle is stale');
}else writeFileSync(out,payload);
