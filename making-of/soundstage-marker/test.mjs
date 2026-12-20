import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
const {chromium}=createRequire(import.meta.url)(process.env.RELIC_PLAYWRIGHT||'playwright-core');
const root=new URL('../../',import.meta.url);
const fixture=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<style>*{box-sizing:border-box}body{background:#f5f1e7;color:#1b1815;margin:0;font:15px system-ui}main{width:min(100%,800px);margin:auto;padding:20px 10px}article{padding:9px;border:1px solid #8e8070;background:#f1ebdf}form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem}.prop,h2{grid-column:1/-1;margin:0}.prop{display:grid;justify-items:center;min-width:0}.prop>fieldset{width:100%;min-width:0;border:0;padding:0;margin:0}</style>
<main><article><form><h2>Gallery · Studio Rehearsal Floor</h2>
<div class="prop"><fieldset><kaiju-soundstage-marker name="floor-mark"></kaiju-soundstage-marker></fieldset></div>
<label>Prop note <input value=Late style="max-width:5em"></label><button type=reset>Reset floor mark</button></form></article></main>
<script src="/soundstage-marker/soundstage-marker.js"></script>`;
const server=createServer(async(req,res)=>{
 const p=req.url.split('?')[0];
 if(p==='/fixture'){res.setHeader('content-type','text/html; charset=utf-8');res.end(fixture);return;}
 if(!['/soundstage-marker/','/soundstage-marker/soundstage-marker.js'].includes(p)){res.statusCode=404;res.end();return;}
 res.setHeader('content-type',p.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8');
 try{res.end(await readFile(new URL('.'+p+(p.endsWith('/')?'index.html':''),root)));}
 catch{res.statusCode=500;res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
let browser;
async function init(page,path='/fixture'){
 const errs=[];page.on('pageerror',error=>errs.push(error.message));
 await page.addInitScript(()=>{
   window.events=[];window.notes=0;
   window.addEventListener('change',e=>{if(e.target.localName==='kaiju-soundstage-marker')window.events.push(e.detail);});
   if(globalThis.AudioBufferSourceNode){
     const start=AudioBufferSourceNode.prototype.start;
     AudioBufferSourceNode.prototype.start=function(...args){window.notes++;return start.apply(this,args);};
   }
 });
 await page.goto(url+path);
 const host=page.locator('kaiju-soundstage-marker'), stage=host.locator('.stage'), grid=host.locator('.grid'), puck=host.getByRole('button',{name:/Rehearsal marker/});
 const xInput=host.getByRole('spinbutton',{name:'Stage X (left to right)'}),yInput=host.getByRole('spinbutton',{name:'Stage Y (back to front)'});
 await host.evaluate(el=>Promise.all([...el.shadowRoot.querySelectorAll('img')].map(img=>img.decode())));
 const point=async(x,y)=>{const b=await grid.boundingBox();return{x:Math.round(b.x+b.width*x/100),y:Math.round(b.y+b.height*y/100)};};
 const center=async()=>{const b=await puck.boundingBox();return{x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};};
 const hit=async({x,y})=>page.evaluate(({x,y})=>document.querySelector('kaiju-soundstage-marker').shadowRoot.elementFromPoint(x,y)?.className,{x,y});
 const data=()=>page.locator('form').evaluate(f=>new FormData(f).get('floor-mark'));
 const shot=async key=>{
  if(!process.env.RELIC_SHOTS)return;
  await mkdir(process.env.RELIC_SHOTS,{recursive:true});
  await page.screenshot({path:`${process.env.RELIC_SHOTS}/marker-${page.viewportSize().width}-${key}.png`});
 };
 return {host,stage,grid,puck,xInput,yInput,point,center,hit,data,shot,value:()=>host.evaluate(el=>el.value),change:()=>page.evaluate(()=>window.events),errs};
}
const near=(a,b)=>assert.ok(Math.abs(a.x-b.x)<=1&&Math.abs(a.y-b.y)<=2,`${JSON.stringify(a)} near ${JSON.stringify(b)}`);
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:950,height:810}});
 const t=await init(page);await t.shot('gallery-neutral');
 assert.equal(Math.round((await t.stage.boundingBox()).width),760);
 assert.deepEqual(await t.value(),{x:50,y:50});
 assert.equal(await t.data(),'50,50');
 const base=t.host.locator('.base'),b0=await base.boundingBox(),p0=await t.center(),to=await t.point(82,76);
 assert.equal(await t.hit(p0),'puck','The pointer starts on the visible physical marker');
 await page.mouse.move(p0.x,p0.y);await page.mouse.down();await page.mouse.move(to.x,to.y,{steps:14});
 const draft={x:Number(await t.xInput.inputValue()),y:Number(await t.yInput.inputValue())};
 near(draft,{x:82,y:76});
 assert.deepEqual(await t.value(),{x:50,y:50});assert.equal(await t.data(),'50,50');assert.equal((await t.change()).length,0);
 await page.mouse.up();
 assert.deepEqual(await t.value(),draft);assert.deepEqual(await t.change(),[draft]);assert.equal(await t.data(),draft.x+','+draft.y);
 assert.deepEqual(await base.boundingBox(),b0);assert.notDeepEqual(await t.center(),p0);
 await t.shot('gallery-placed');
 const floor=await t.point(18,24);assert.equal(await t.hit(floor),'grid');
 await page.mouse.click(floor.x,floor.y);
 const tap=await t.value();near(tap,{x:18,y:24});assert.equal((await t.change()).length,2);
 const here=await t.center();
 await page.mouse.move(here.x,here.y);await page.mouse.down();await page.mouse.move(to.x,to.y,{steps:9});
 await page.keyboard.press('Escape');await page.mouse.up();
 assert.deepEqual(await t.value(),tap);assert.equal((await t.change()).length,2);
 await t.puck.focus();await page.keyboard.press('Shift+ArrowRight');await page.keyboard.press('ArrowUp');
 assert.deepEqual(await t.value(),{x:tap.x+10,y:tap.y-1});
 await t.xInput.fill('63');await t.xInput.press('Enter');
 await t.yInput.fill('17');await t.yInput.press('Tab');
 assert.deepEqual(await t.value(),{x:63,y:17});assert.equal(await t.data(),'63,17');
 assert.equal((await t.change()).length,6);
 await t.yInput.fill('98');await t.yInput.press('Escape');await t.yInput.press('Tab');
 assert.deepEqual(await t.value(),{x:63,y:17});
 await page.getByRole('button',{name:'Reset floor mark'}).click();
 assert.deepEqual(await t.value(),{x:50,y:50});assert.equal((await t.change()).length,6);
 await t.host.evaluate(el=>{el.value={x:114,y:22};el.closest('fieldset').disabled=true;});
 assert.deepEqual(await t.value(),{x:100,y:22});assert.equal(await t.puck.isDisabled(),true);assert.equal(await t.xInput.isDisabled(),true);assert.equal(await t.data(),null);
 assert.deepEqual(t.errs,[]);await page.close();
 const standalone=await browser.newPage({viewport:{width:800,height:850}});
 const demo=await init(standalone,'/soundstage-marker/');
 await standalone.getByRole('button',{name:'Sound off'}).click();
 const p=await demo.point(36,83);await standalone.mouse.click(p.x,p.y);
 near(await demo.value(),{x:36,y:83});await standalone.waitForFunction(()=>window.notes===1);
 await demo.shot('standalone');assert.deepEqual(demo.errs,[]);await standalone.close();
 for(const width of [320,390]){
  const phone=await browser.newPage({viewport:{width,height:680},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const t=await init(phone),from=await t.center(),to=await t.point(76,73);
  const puck=await t.puck.boundingBox();assert.ok(puck.width>=44&&puck.height>=44);
  assert.ok((await t.grid.boundingBox()).height>=44);
  assert.equal(await t.hit(from),'puck');
  const client=await phone.context().newCDPSession(phone);
  const touch=(type,p)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:p?[p]:[]});
  await touch('touchStart',from);
  for(let i=1;i<=8;i++)await touch('touchMove',{x:Math.round(from.x+(to.x-from.x)*i/8),y:Math.round(from.y+(to.y-from.y)*i/8)});
  assert.deepEqual(await t.value(),{x:50,y:50});
  await touch('touchEnd',null);const placed=await t.value();near(placed,{x:76,y:73});assert.equal((await t.change()).length,1);
  assert.equal(await t.puck.locator('img').evaluate(e=>e.getAnimations().length),0);
  const second=await t.center();await touch('touchStart',second);await touch('touchMove',from);await touch('touchCancel',null);
  assert.deepEqual(await t.value(),placed);assert.equal((await t.change()).length,1);
  const tap=await t.point(20,24);assert.equal(await t.hit(tap),'grid');await phone.touchscreen.tap(tap.x,tap.y);
  near(await t.value(),{x:20,y:24});assert.equal((await t.change()).length,2);
  await t.shot('mobile-placed');assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  assert.deepEqual(t.errs,[]);await phone.close();
 }
 console.log('Soundstage Marker: physical 760px puck/grid and stationary stage, 320/390px touch, precise two-axis keyboard fields, cancellation, atomic form value and change, reduced motion, audio passed.');
} finally {await browser?.close();server.close();}
