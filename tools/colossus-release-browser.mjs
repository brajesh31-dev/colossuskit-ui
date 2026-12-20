import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync,spawn} from 'node:child_process';
import {createHash} from 'node:crypto';

const out=resolve(process.argv[2]),version='1.0.0',source=join(out,'colossuskit-ui-v'+version);
const {chromium}=process.env.PLAYWRIGHT_CORE?await import(pathToFileURL(process.env.PLAYWRIGHT_CORE).href):await import('playwright-core');
const items=JSON.parse(readFileSync(join(source,'registry.json'),'utf8')).items;
const ids=items.map(x=>x.name),records=JSON.parse(readFileSync(join(out,'pack-manifest.json'),'utf8')),sandbox=join(out,'smoke');
assert.equal(ids.length,31);assert.equal(records.length,32);
for(const p of records){
 assert.equal('sha512-'+createHash('sha512').update(readFileSync(join(out,p.filename))).digest('base64'),p.integrity);
}
mkdirSync(sandbox,{recursive:true});
execFileSync('npm',['install','--offline','--ignore-scripts','--no-audit','--no-fund','--prefix',sandbox,...records.map(x=>join(out,x.filename))],{stdio:'inherit'});
const map=Object.fromEntries(ids.map(id=>['@brajesh31-dev/colossus-'+id,'./node_modules/@brajesh31-dev/colossus-'+id+'/'+id+'.js']));
writeFileSync(join(sandbox,'index.html'),`<!doctype html><meta charset="utf-8"><script type="importmap">${JSON.stringify({imports:map})}</script><script type="module">import './node_modules/@brajesh31-dev/colossuskit-ui/index.mjs';window.ready=true;</script>`);
const audio=new Map();
for(const id of ids){
 const f=readFileSync(join(source,id,id+'.js'),'utf8');
 const cues=[...f.matchAll(/makeScore\((\{[^\n]+\}),\s*"([A-Za-z0-9+/=]+)"\)/g)];
 for(const m of cues){const marks=JSON.parse(m[1]),required=Math.max(...Object.values(marks).map(([s,t])=>s+t));audio.set(m[2],required);}
 for(const m of f.matchAll(/data:audio\/mpeg;base64,([A-Za-z0-9+/=]+)/g))audio.set(m[1],0);
}
assert.equal(audio.size,18);
const server=spawn('python3',['-m','http.server','8806','--bind','127.0.0.1','--directory',out],{stdio:'ignore'}),base='http://127.0.0.1:8806';
let browser;
try{
 for(let i=0;i<80;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,75));}
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:850,height:800},reducedMotion:'reduce'});
 const errors=[],net=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',x=>{if(/^https?:/.test(x.url())&&!x.url().startsWith(base+'/'))net.push(x.url());});
 for(const id of ids){
  const r=await p.goto(base+'/colossuskit-ui-v'+version+'/'+id+'/',{waitUntil:'domcontentloaded',timeout:45000});
  assert.equal(r?.status(),200,id);
  await p.waitForFunction(n=>!!customElements.get('kaiju-'+n)&&!!document.querySelector('kaiju-'+n),id,{timeout:10000});
 }
 await p.goto(base+'/smoke/',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.ready===true,undefined,{timeout:15000});
 assert.ok(await p.evaluate(ids=>ids.every(id=>!!customElements.get('kaiju-'+id)),ids));
 const tracks=await p.evaluate(async entries=>{
  const ctx=new AudioContext(),lengths=[];
  try{for(const [b,min] of entries){const bytes=Uint8Array.from(atob(b),c=>c.charCodeAt(0));const a=await ctx.decodeAudioData(bytes.buffer);if(a.duration<min)throw Error('cue bank too short');lengths.push(a.duration);}}
  finally{await ctx.close();}
  return lengths;
 },[...audio]);
 assert.equal(tracks.length,18);assert.ok(tracks.every(x=>x>.14&&x<14.5));assert.ok(tracks.some(x=>x>=14.2));
 assert.deepEqual(net,[]);assert.deepEqual(errors,[]);
 console.log('31 downloaded standalones and one installed umbrella; all 18 synthesized replacement assets decode at full cue length, no external requests.');
}finally{await browser?.close();server.kill();}
