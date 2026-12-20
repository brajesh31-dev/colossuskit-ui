import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
const {chromium}=createRequire(import.meta.url)(process.env.RELIC_PLAYWRIGHT||'playwright-core');
const root=new URL('../../',import.meta.url);
const fixture=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<style>
*{box-sizing:border-box}body{background:#f5f1e7;color:#1b1815;margin:0;font:15px system-ui}
main{width:min(100%,800px);margin:auto;padding:20px 10px}
article{padding:9px;border:1px solid #8e8070;background:#f1ebdf}
form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem}
.prop,h2{grid-column:1/-1;margin:0}.prop{display:grid;justify-items:center;min-width:0}
</style><main><article><form><h2>Gallery · Cinema Editing Bench</h2>
<div class="prop"><kaiju-splice-tray name="reels"></kaiju-splice-tray></div>
<label>Frame stock <input type=text value=35mm style="max-width:5em"></label>
<button type=reset>Reset reels</button></form></article></main>
<script src="/splice-tray/splice-tray.js"></script>`;
const server=createServer(async(req,res)=>{
 const p=req.url.split('?')[0];
 if(p==='/fixture'){res.setHeader('content-type','text/html; charset=utf-8');res.end(fixture);return;}
 if(!['/splice-tray/','/splice-tray/splice-tray.js'].includes(p)){res.statusCode=404;res.end();return;}
 res.setHeader('content-type',p.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8');
 try{res.end(await readFile(new URL('.'+p+(p.endsWith('/')?'index.html':''),root)));}
 catch{res.statusCode=500;res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
let browser;
const init=async(page,path='/fixture')=>{
 const errs=[];page.on('pageerror',error=>errs.push(error.message));
 await page.addInitScript(()=>{
   window.changes=[];window.notes=0;
   window.addEventListener('change',event=>{if(event.target.localName==='kaiju-splice-tray')window.changes.push(event.detail);});
   if(globalThis.OscillatorNode){
     const start=OscillatorNode.prototype.start;
     OscillatorNode.prototype.start=function(...args){window.notes++;return start.apply(this,args);};
   }
 });
 await page.goto(url+path);
 const host=page.locator('kaiju-splice-tray'), stage=host.locator('.stage'),tin=id=>host.locator('button[data-reel="'+id+'"]');
 await host.evaluate(e=>Promise.all([...e.shadowRoot.querySelectorAll('img')].map(img=>img.decode())));
 const center=async id=>{
   const b=await tin(id).boundingBox();
   // Visible label is above the underlying contact plane in the orthographic image.
   return {x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height*.43)};
 };
 const hit=async id=>{
   const p=await center(id);
   return page.evaluate(({x,y})=>document.querySelector('kaiju-splice-tray').shadowRoot.elementFromPoint(x,y)?.dataset.reel,p);
 };
 const drag=async(from,to,release=true)=>{
   const a=await center(from),b=typeof to==='string'?await center(to):to;
   await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y,{steps:16});
   if(release)await page.mouse.up();
 };
 const waitSlot=async(id,at)=>{
   await page.waitForFunction(({id,at})=>{
     const sr=document.querySelector('kaiju-splice-tray').shadowRoot,b=sr.querySelector('[data-reel='+id+']').getBoundingClientRect(),
     w=sr.querySelectorAll('.well')[at].getBoundingClientRect();
     return Math.abs((b.x+b.width/2)-(w.x+w.width/2))<2;
   },{id,at});
 };
 const shot=async key=>{
   if(!process.env.RELIC_SHOTS)return;
   await mkdir(process.env.RELIC_SHOTS,{recursive:true});
   await page.screenshot({path:`${process.env.RELIC_SHOTS}/splice-${page.viewportSize().width}-${key}.png`});
 };
 return {host,stage,tin,center,hit,drag,waitSlot,shot,value:()=>host.evaluate(el=>el.value),changes:()=>page.evaluate(()=>window.changes),errs};
};
try {
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:950,height:790}});
 const t=await init(page);await t.shot('grid-initial');
 assert.equal(Math.round((await t.stage.boundingBox()).width),760);
 assert.deepEqual(await Promise.all(['a','b','c'].map(t.hit)),['a','b','c']);
 const base=await t.host.locator('.case').boundingBox();
 await t.drag('a','c',false);
 assert.equal(await t.value(),'a,b,c','Preview must not write a form value');
 assert.equal((await t.changes()).length,0);
 assert.equal(await t.host.locator('.well[data-drop]').count(),1);
 await t.waitSlot('b',0);await t.shot('grid-lift');
 await page.mouse.up();await t.waitSlot('a',2);
 assert.equal(await t.value(),'b,c,a');
 assert.deepEqual(await t.changes(),[{value:'b,c,a',previous:'a,b,c',order:['b','c','a']}]);
 assert.deepEqual(await t.host.locator('.case').boundingBox(),base,'Case and puppet are fixed');
 assert.equal(await page.locator('form').evaluate(f=>new FormData(f).get('reels')),'b,c,a');
 assert.deepEqual(await t.host.getByRole('button').evaluateAll(els=>els.map(e=>e.dataset.reel)),['b','c','a']);
 await t.drag('b',{x:18,y:730});
 assert.equal(await t.value(),'b,c,a');assert.equal((await t.changes()).length,1);
 await t.tin('b').focus();
 await page.keyboard.press('Space');await page.keyboard.press('End');
 assert.equal(await t.value(),'b,c,a');await page.keyboard.press('Escape');
 assert.equal(await t.tin('b').getAttribute('aria-pressed'),'false');
 await page.keyboard.press('Enter');await page.keyboard.press('End');await page.keyboard.press('Enter');
 assert.equal(await t.value(),'c,a,b');
 assert.equal(await t.host.evaluate(e=>e.shadowRoot.activeElement.dataset.reel),'b');
 assert.equal((await t.changes()).length,2);
 await page.getByRole('button',{name:'Reset reels'}).click();
 assert.equal(await t.value(),'a,b,c');
 await t.host.evaluate(el=>{el.value='c,b,a';el.disabled=true;});
 assert.equal(await t.value(),'c,b,a');assert.equal(await t.tin('c').isDisabled(),true);
 assert.equal((await t.changes()).length,2);assert.deepEqual(t.errs,[]);await page.close();
 const standalone=await browser.newPage({viewport:{width:800,height:850}});
 const demo=await init(standalone,'/splice-tray/');
 await standalone.getByRole('button',{name:'Sound off'}).click();
 const c=await demo.center('c'),a=await demo.center('a');
 await standalone.mouse.click(c.x,c.y);await standalone.mouse.click(a.x,a.y);await demo.waitSlot('c',0);
 assert.equal(await demo.value(),'c,a,b');
 await standalone.waitForFunction(()=>window.notes===3);
 await demo.shot('standalone');assert.deepEqual(demo.errs,[]);await standalone.close();
 for(const width of [320,390]){
   const phone=await browser.newPage({viewport:{width,height:690},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
   const t=await init(phone);
   assert.equal(await t.hit('a'),'a');
   for(const id of ['a','b','c']){
     const b=await t.tin(id).boundingBox();assert.ok(b.width>=44&&b.height>=44);
   }
   const start=await t.center('a'),end=await t.center('b');
   const client=await phone.context().newCDPSession(phone);
   const touch=(type,coords)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:coords?[coords]:[]});
   await touch('touchStart',start);
   for(let i=1;i<=7;i++)await touch('touchMove',{x:Math.round(start.x+(end.x-start.x)*i/7),y:start.y});
   assert.equal(await t.value(),'a,b,c');await touch('touchEnd',null);
   assert.equal(await t.value(),'b,a,c');assert.equal((await t.changes()).length,1);
   const reset=await t.center('b'),dusk=await t.center('c');
   await touch('touchStart',reset);await touch('touchMove',{x:reset.x+45,y:reset.y});await touch('touchCancel',null);
   assert.equal(await t.value(),'b,a,c');
   await phone.touchscreen.tap(reset.x,reset.y);await phone.touchscreen.tap(dusk.x,dusk.y);
   assert.equal(await t.value(),'a,c,b');assert.equal((await t.changes()).length,2);
   assert.equal(await t.tin('b').evaluate(e=>getComputedStyle(e).animationName),'none');
   assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
   await t.shot('mobile-order');assert.deepEqual(t.errs,[]);await phone.close();
 }
 console.log('Splice Tray: real film-lid hits, 760px gallery, live insert preview, 320/390px touch, cancellation, keyboard, form, sound, and reduced motion passed.');
} finally {await browser?.close();server.close();}
