import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
const {chromium}=createRequire(import.meta.url)(process.env.RELIC_PLAYWRIGHT||'playwright-core');
const root=new URL('../../',import.meta.url);
const fixture=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<style>*{box-sizing:border-box}body{background:#f5f1e7;color:#1b1815;margin:0;font:15px system-ui}main{width:min(100%,800px);margin:auto;padding:20px 10px}article{padding:9px;border:1px solid #8e8070;background:#f1ebdf}form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem}.prop,h2{grid-column:1/-1;margin:0}.prop{display:grid;justify-items:center;min-width:0}.prop>fieldset{width:100%;min-width:0;border:0;padding:0;margin:0}</style>
<main><article><form><h2>Gallery · Cinema Lobby</h2>
<div class="prop"><fieldset><kaiju-poster-rack name="poster"></kaiju-poster-rack></fieldset></div>
<label>Lobby note <input value=Early style="max-width:5em"></label><button type=reset>Reset poster</button></form></article></main>
<script src="/poster-rack/poster-rack.js"></script>`;
const server=createServer(async(req,res)=>{
 const p=req.url.split('?')[0];
 if(p==='/fixture'){res.setHeader('content-type','text/html; charset=utf-8');res.end(fixture);return;}
 if(!['/poster-rack/','/poster-rack/poster-rack.js'].includes(p)){res.statusCode=404;res.end();return;}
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
   window.addEventListener('change',e=>{if(e.target.localName==='kaiju-poster-rack')window.events.push(e.detail);});
   if(globalThis.OscillatorNode){
     const start=OscillatorNode.prototype.start;
     OscillatorNode.prototype.start=function(...args){window.notes++;return start.apply(this,args);};
   }
 });
 await page.goto(url+path);
 const host=page.locator('kaiju-poster-rack'),stage=host.locator('.stage'),win=host.locator('.window');
 const current=host.locator('.current'),arrival=host.locator('.arrival');
 const knob=side=>host.getByRole('button',{name:side==='next'?'Next poster':'Previous poster'});
 await host.evaluate(el=>Promise.all([...el.shadowRoot.querySelectorAll('img[src]')].map(img=>img.decode())));
 const point=async(locator,x=.5,y=.5)=>{const b=await locator.boundingBox();return{x:Math.round(b.x+b.width*x),y:Math.round(b.y+b.height*y)};};
 const click=async locator=>{const p=await point(locator);await page.mouse.click(p.x,p.y);};
 const hit=async({x,y})=>page.evaluate(({x,y})=>document.querySelector('kaiju-poster-rack').shadowRoot.elementFromPoint(x,y)?.className,{x,y});
 const data=()=>page.locator('form').evaluate(form=>new FormData(form).get('poster'));
 const shot=async key=>{
  if(!process.env.RELIC_SHOTS)return;
  await mkdir(process.env.RELIC_SHOTS,{recursive:true});
  await page.screenshot({path:`${process.env.RELIC_SHOTS}/poster-${page.viewportSize().width}-${key}.png`});
 };
 const rest=async title=>{
   await page.waitForFunction(title=>{
    const r=document.querySelector('kaiju-poster-rack').shadowRoot;
    return r.querySelector('.arrival').hidden && r.querySelector('.current').alt.startsWith(title);
   },title);
 };
 return {host,stage,win,current,arrival,knob,point,click,hit,data,rest,shot,value:()=>host.evaluate(el=>el.value),changes:()=>page.evaluate(()=>window.events),errs};
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:950,height:800}});
 const t=await init(page);await t.shot('gallery-ferry');
 assert.equal(Math.round((await t.stage.boundingBox()).width),760);
 assert.equal(await t.value(),'ferry');assert.equal(await t.data(),'ferry');
 const rack=t.host.locator('.rack'),position=await rack.boundingBox();
 const starting=await t.point(t.win,.76),finishing=await t.point(t.win,.30);
 assert.equal(await t.hit(starting),'window');
 await page.mouse.move(starting.x,starting.y);await page.mouse.down();await page.mouse.move(finishing.x,finishing.y,{steps:13});
 assert.equal(await t.value(),'ferry');assert.equal(await t.data(),'ferry');assert.equal((await t.changes()).length,0);
 assert.notEqual(await t.current.evaluate(el=>getComputedStyle(el).transform),'none');
 assert.equal(await t.arrival.isVisible(),true);
 await t.shot('gallery-swipe');
 await page.mouse.up();
 assert.equal(await t.value(),'lamp');assert.equal(await t.data(),'lamp');
 assert.deepEqual(await t.changes(),[{value:'lamp',previous:'ferry',index:1}]);
 await t.rest('The Silent Lamp');
 assert.deepEqual(await rack.boundingBox(),position);
 await t.shot('gallery-lamp');
 // A short gesture returns the same poster.
 await page.mouse.move(starting.x,starting.y);await page.mouse.down();
 await page.mouse.move(starting.x-19,starting.y,{steps:5});await page.mouse.up();await t.rest('The Silent Lamp');
 assert.equal((await t.changes()).length,1);
 // A long provisional swipe can still be cancelled with Escape.
 await page.mouse.move(starting.x,starting.y);await page.mouse.down();await page.mouse.move(finishing.x,finishing.y,{steps:8});
 await page.keyboard.press('Escape');await page.mouse.up();await t.rest('The Silent Lamp');
 assert.equal(await t.value(),'lamp');assert.equal((await t.changes()).length,1);
 assert.equal(await t.hit(await t.point(t.knob('next'))),'knob next');
 assert.equal(await t.hit(await t.point(t.knob('prev'))),'knob prev');
 await t.click(t.knob('next'));await t.rest('Last Orbit');
 assert.equal(await t.value(),'orbit');await t.shot('gallery-orbit');
 await t.knob('next').focus();await page.keyboard.press('Space');await t.rest('Night Ferry');
 assert.equal(await t.value(),'ferry');
 await t.win.focus();await page.keyboard.press('ArrowLeft');await t.rest('Last Orbit');
 assert.equal(await t.value(),'orbit');
 await page.keyboard.press('Home');await t.rest('Night Ferry');
 assert.equal(await t.value(),'ferry');
 await page.getByRole('button',{name:'Reset poster'}).click();
 assert.equal((await t.changes()).length,5);
 await t.host.evaluate(e=>{e.value='lamp';e.closest('fieldset').disabled=true;});
 assert.equal(await t.value(),'lamp');assert.equal(await t.knob('next').isDisabled(),true);assert.equal(await t.data(),null);
 assert.deepEqual(t.errs,[]);await page.close();
 const standalone=await browser.newPage({viewport:{width:800,height:850}});
 const demo=await init(standalone,'/poster-rack/');
 await standalone.getByRole('button',{name:'Sound off'}).click();
 await demo.click(demo.knob('next'));await demo.rest('The Silent Lamp');
 assert.equal(await demo.value(),'lamp');await standalone.waitForFunction(()=>window.notes===3);
 await demo.shot('standalone');assert.deepEqual(demo.errs,[]);await standalone.close();
 for(const width of [320,390]){
  const phone=await browser.newPage({viewport:{width,height:680},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const t=await init(phone),from=await t.point(t.win,.76),to=await t.point(t.win,.28);
  for(const k of ['next','prev']){const b=await t.knob(k).boundingBox();assert.ok(b.width>=44&&b.height>=44);}
  assert.equal(await t.hit(from),'window');assert.equal(await t.hit(await t.point(t.knob('next'))),'knob next');
  const client=await phone.context().newCDPSession(phone);
  const touch=(type,p)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:p?[p]:[]});
  await touch('touchStart',from);
  for(let i=1;i<=8;i++)await touch('touchMove',{x:Math.round(from.x+(to.x-from.x)*i/8),y:from.y});
  assert.equal(await t.value(),'ferry');
  await touch('touchEnd',null);assert.equal(await t.value(),'lamp');
  assert.equal(await t.current.evaluate(e=>e.getAnimations().length),0);
  await touch('touchStart',from);await touch('touchMove',to);await touch('touchCancel',null);
  assert.equal(await t.value(),'lamp');assert.equal((await t.changes()).length,1);
  const tap=await t.point(t.knob('next'));
  await phone.touchscreen.tap(tap.x,tap.y);assert.equal(await t.value(),'orbit');assert.equal(await t.data(),'orbit');
  assert.equal((await t.changes()).length,2);await t.shot('mobile-orbit');
  assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  assert.deepEqual(t.errs,[]);await phone.close();
 }
 console.log('Poster Rack: real 760px poster and roller knobs, visual swipe preview, native keys, thresholds/Escape/touch cancel, 320/390px touch, forms, reduced motion and audio passed.');
} finally {await browser?.close();server.close();}
