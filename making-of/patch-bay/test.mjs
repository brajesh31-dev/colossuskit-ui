import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
const {chromium}=createRequire(import.meta.url)(process.env.RELIC_PLAYWRIGHT||'playwright-core');
const root=new URL('../../',import.meta.url);
const fixture=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<style>*{box-sizing:border-box}body{background:#f5f1e7;color:#1b1815;margin:0;font:15px system-ui}main{width:min(100%,800px);margin:auto;padding:20px 10px}article{padding:9px;border:1px solid #8e8070;background:#f1ebdf}form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem}.prop,h2{grid-column:1/-1;margin:0}.prop{display:grid;justify-items:center;min-width:0}.prop>fieldset{width:100%;min-width:0;border:0;padding:0;margin:0}</style>
<main><article><form><h2>Gallery · Projection Booth</h2>
<div class="prop"><fieldset><kaiju-patch-bay name="routing"></kaiju-patch-bay></fieldset></div>
<label>Booth note <input value=Matinee style="max-width:6em"></label><button type=reset>Reset patch</button></form></article></main>
<script src="/patch-bay/patch-bay.js"></script>`;
const server=createServer(async(req,res)=>{
 const p=req.url.split('?')[0];
 if(p==='/fixture'){res.setHeader('content-type','text/html; charset=utf-8');res.end(fixture);return;}
 if(!['/patch-bay/','/patch-bay/patch-bay.js'].includes(p)){res.statusCode=404;res.end();return;}
 res.setHeader('content-type',p.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8');
 try{res.end(await readFile(new URL('.'+p+(p.endsWith('/')?'index.html':''),root)));}
 catch{res.statusCode=500;res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
let browser;
const ids=['dialogue','music','effects','monitor','record','house'];
async function init(page,path='/fixture'){
 const errs=[];page.on('pageerror',error=>errs.push(error.message));
 await page.addInitScript(()=>{
   window.events=[];window.notes=0;
   window.addEventListener('change',e=>{if(e.target.localName==='kaiju-patch-bay')window.events.push(e.detail);});
   if(globalThis.OscillatorNode){
     const start=OscillatorNode.prototype.start;
     OscillatorNode.prototype.start=function(...args){window.notes++;return start.apply(this,args);};
   }
 });
 await page.goto(url+path);
 const host=page.locator('kaiju-patch-bay'),stage=host.locator('.stage'),board=host.locator('.body');
 const socket=id=>host.locator(`button[data-socket="${id}"]`);
 await host.evaluate(el=>Promise.all([...el.shadowRoot.querySelectorAll('img[src]')].map(img=>img.decode())));
 const point=async id=>{const b=await socket(id).boundingBox();return{x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};};
 const hit=async id=>{
   const p=await point(id);return page.evaluate(({x,y})=>document.querySelector('kaiju-patch-bay').shadowRoot.elementFromPoint(x,y)?.dataset?.socket,p);
 };
 const click=async id=>{const p=await point(id);await page.mouse.click(p.x,p.y);};
 const data=()=>page.locator('form').evaluate(f=>new FormData(f).get('routing'));
 const shot=async key=>{
  if(!process.env.RELIC_SHOTS)return;
  await mkdir(process.env.RELIC_SHOTS,{recursive:true});
  await page.screenshot({path:`${process.env.RELIC_SHOTS}/patch-${page.viewportSize().width}-${key}.png`});
 };
 const cables=()=>host.locator('.cable-red').count();
 return {host,stage,board,socket,point,hit,click,data,shot,cables,value:()=>host.evaluate(el=>el.value),changes:()=>page.evaluate(()=>window.events),errs};
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:950,height:820}});
 const t=await init(page);await t.shot('gallery-idle');
 assert.equal(Math.round((await t.stage.boundingBox()).width),760);
 for(const id of ids)assert.equal(await t.hit(id),id);
 assert.deepEqual(await t.value(),{});assert.equal(await t.data(),'{}');
 const base=await t.board.boundingBox();
 await t.click('monitor');assert.deepEqual(await t.value(),{});
 await t.click('dialogue');assert.equal(await t.socket('dialogue').getAttribute('aria-pressed'),'true');
 assert.equal(await t.host.locator('.pending').count(),1);assert.equal(await t.cables(),0);assert.equal(await t.data(),'{}');
 await t.shot('gallery-armed');
 await page.keyboard.press('Escape');assert.equal(await t.host.locator('.pending').count(),0);
 assert.equal((await t.changes()).length,0);
 await t.click('dialogue');await t.click('monitor');
 assert.deepEqual(await t.value(),{dialogue:'monitor'});assert.equal(await t.data(),'{"dialogue":"monitor"}');
 assert.deepEqual(await t.changes(),[{value:{dialogue:'monitor'},previous:{},action:'connect'}]);
 assert.equal(await t.cables(),1);assert.deepEqual(await t.board.boundingBox(),base);
 await t.click('dialogue');await t.click('monitor');assert.equal((await t.changes()).length,1);
 await t.socket('music').focus();await page.keyboard.press('Space');
 await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');
 assert.deepEqual(await t.value(),{dialogue:'monitor',music:'record'});
 assert.equal(await t.data(),'{"dialogue":"monitor","music":"record"}');
 await t.click('effects');await t.click('house');await page.waitForFunction(()=>[...document.querySelector('kaiju-patch-bay').shadowRoot.querySelectorAll('.fresh')].every(el=>el.getAnimations().every(a=>a.playState==='finished')));await t.shot('gallery-connected');
 assert.equal(await t.cables(),3);
 await t.click('music');await t.click('monitor');
 assert.deepEqual(await t.value(),{music:'monitor',effects:'house'});
 assert.equal((await t.changes()).length,4,'Reassignment displaces the other input atomically.');
 await t.click('music');await page.getByRole('button',{name:'Disconnect'}).click();
 assert.deepEqual(await t.value(),{effects:'house'});assert.equal((await t.changes()).at(-1).action,'disconnect');
 await page.getByRole('button',{name:'Undo'}).click();
 assert.deepEqual(await t.value(),{music:'monitor',effects:'house'});assert.equal((await t.changes()).at(-1).action,'undo');
 assert.equal(await page.getByRole('button',{name:'Undo'}).isDisabled(),true);
 await page.getByRole('button',{name:'Reset patch'}).click();
 assert.deepEqual(await t.value(),{});assert.equal((await t.changes()).length,6);
 await t.host.evaluate(el=>{el.value={effects:'house',music:'monitor',dialogue:'monitor'};el.closest('fieldset').disabled=true;});
 assert.deepEqual(await t.value(),{dialogue:'monitor',effects:'house'});
 assert.equal(await t.socket('record').isDisabled(),true);assert.equal(await t.data(),null);
 assert.deepEqual(t.errs,[]);await page.close();
 const standalone=await browser.newPage({viewport:{width:800,height:850}});
 const demo=await init(standalone,'/patch-bay/');
 await standalone.getByRole('button',{name:'Sound off'}).click();
 await demo.click('effects');await demo.click('monitor');
 assert.deepEqual(await demo.value(),{effects:'monitor'});await standalone.waitForFunction(()=>window.notes===3);
 await demo.shot('standalone');assert.deepEqual(demo.errs,[]);await standalone.close();
 for(const width of [320,390]){
   const phone=await browser.newPage({viewport:{width,height:700},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
   const t=await init(phone);
   for(const id of ids){
    const socket=await t.socket(id).boundingBox();assert.ok(socket.width>=44&&socket.height>=44);
    assert.equal(await t.hit(id),id);
   }
   const tap=async id=>{const p=await t.point(id);await phone.touchscreen.tap(p.x,p.y);};
   await tap('dialogue');assert.equal((await t.changes()).length,0);await tap('dialogue');
   assert.equal(await t.host.locator('.pending').count(),0);assert.equal(await t.data(),'{}');
   await tap('music');await tap('record');
   assert.deepEqual(await t.value(),{music:'record'});assert.equal(await t.data(),'{"music":"record"}');
   await tap('effects');await tap('house');
   assert.deepEqual(await t.value(),{music:'record',effects:'house'});
   assert.equal((await t.changes()).length,2);assert.equal(await t.cables(),2);
   assert.equal(await t.host.locator('.cable-red').first().evaluate(el=>getComputedStyle(el).animationName),'none');
   assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
   await t.shot('mobile-connected');assert.deepEqual(t.errs,[]);await phone.close();
 }
 console.log('Patch Bay: six physical 760px sockets, source arming/Escape, three deterministic routes, atomic reassignment and JSON, explicit remove/undo, keyboard, 320/390 touch, reduced motion, sound passed.');
} finally {await browser?.close();server.close();}
