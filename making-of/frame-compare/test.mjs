import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
const {chromium}=createRequire(import.meta.url)(process.env.RELIC_PLAYWRIGHT||'playwright-core');
const root=new URL('../../',import.meta.url);
const fixture=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<style>*{box-sizing:border-box}body{background:#f5f1e7;color:#1b1815;margin:0;font:15px system-ui}main{width:min(100%,800px);margin:auto;padding:20px 10px}article{padding:9px;border:1px solid #8e8070;background:#f1ebdf}form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem}.prop,h2{grid-column:1/-1;margin:0}.prop{display:grid;justify-items:center;min-width:0}.prop>fieldset{width:100%;min-width:0;border:0;padding:0;margin:0}</style>
<main><article><form><h2>Gallery · Archive Register</h2>
<div class="prop"><fieldset><kaiju-frame-compare name="nitrate"></kaiju-frame-compare></fieldset></div>
<label>Archive note <input value=35mm style="max-width:5em"></label><button type=reset>Reset split</button></form></article></main>
<script src="/frame-compare/frame-compare.js"></script>`;
const server=createServer(async(req,res)=>{
 const p=req.url.split('?')[0];
 if(p==='/fixture'){res.setHeader('content-type','text/html; charset=utf-8');res.end(fixture);return;}
 if(!['/frame-compare/','/frame-compare/frame-compare.js'].includes(p)){res.statusCode=404;res.end();return;}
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
   window.addEventListener('change',e=>{if(e.target.localName==='kaiju-frame-compare')window.events.push(e.detail);});
   if(globalThis.OscillatorNode){
     const start=OscillatorNode.prototype.start;
     OscillatorNode.prototype.start=function(...args){window.notes++;return start.apply(this,args);};
   }
 });
 await page.goto(url+path);
 const host=page.locator('kaiju-frame-compare'), stage=host.locator('.stage'), screen=host.locator('.screen'), slider=host.getByRole('slider');
 await host.evaluate(el=>Promise.all([...el.shadowRoot.querySelectorAll('img')].map(img=>img.decode())));
 const point=async(value,mode='rail')=>{
  const b=await screen.boundingBox(),r=await slider.boundingBox();
  return {x:Math.round(b.x+b.width*value/100),y:Math.round(mode==='screen'?b.y+b.height*.46:r.y+r.height/2)};
 };
 const hit=async(point)=>page.evaluate(({x,y})=>document.querySelector('kaiju-frame-compare').shadowRoot.elementFromPoint(x,y)?.className||'RANGE',point);
 const data=()=>page.locator('form').evaluate(f=>new FormData(f).get('nitrate'));
 const shot=async key=>{
  if(!process.env.RELIC_SHOTS)return;
  await mkdir(process.env.RELIC_SHOTS,{recursive:true});
  await page.screenshot({path:`${process.env.RELIC_SHOTS}/frame-${page.viewportSize().width}-${key}.png`});
 };
 return {host,stage,screen,slider,point,hit,data,shot,value:()=>host.evaluate(el=>el.value),change:()=>page.evaluate(()=>window.events),errs};
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:950,height:810}});
 const t=await init(page);await t.shot('gallery-half');
 assert.equal(Math.round((await t.stage.boundingBox()).width),760);
 assert.equal(await t.value(),50);
 const frame=t.host.locator('.plate'),retake=t.host.locator('.retake'), b0=await frame.boundingBox();
 assert.deepEqual(await retake.boundingBox(),b0,'The original and retake must occupy the same fixed aperture');
 assert.notEqual(await frame.getAttribute('src'),await retake.getAttribute('src'),'They are independent registered renders');
 const from=await t.point(50), to=await t.point(93);
 assert.equal(await t.hit(from),'RANGE','The actual scarlet knob over the brass track is a native control');
 await page.mouse.move(from.x,from.y);await page.mouse.down();await page.mouse.move(to.x,to.y,{steps:14});
 assert.equal(await t.slider.getAttribute('aria-valuetext'),'Nitrate plate 93 percent, clean retake 7 percent');
 assert.equal(await t.value(),50);assert.equal(await t.data(),'50');assert.equal((await t.change()).length,0);
 assert.match(await frame.evaluate(e=>getComputedStyle(e).clipPath),/7%/);
 await page.mouse.up();
 assert.equal(await t.value(),93);assert.equal(await t.data(),'93');
 assert.deepEqual(await t.change(),[{value:93,previous:50,plate:93,retake:7}]);
 assert.deepEqual(await frame.boundingBox(),b0,'Slide must only reveal the plate; never move it');
 await t.shot('gallery-plate');
 const revealed=await t.point(26,'screen');
 assert.equal(await t.hit(revealed),'screen');
 await page.mouse.click(revealed.x,revealed.y);
 assert.equal(await t.value(),26);
 await page.mouse.move(revealed.x,revealed.y);await page.mouse.down();await page.mouse.move(to.x,to.y,{steps:9});
 await page.keyboard.press('Escape');await page.mouse.up();
 assert.equal(await t.value(),26);assert.equal((await t.change()).length,2);
 await t.slider.focus();await page.keyboard.press('Home');assert.equal(await t.value(),0);
 await t.shot('gallery-retake');
 await page.keyboard.press('ArrowRight');assert.equal(await t.value(),1);
 await page.keyboard.press('End');assert.equal(await t.value(),100);
 await page.getByRole('button',{name:'Reset split'}).click();
 assert.equal(await t.value(),50);assert.equal((await t.change()).length,5);
 await t.host.evaluate(el=>{el.value=42;el.closest('fieldset').disabled=true;});
 assert.equal(await t.value(),42);assert.equal(await t.slider.isDisabled(),true);assert.equal(await t.data(),null);
 assert.deepEqual(t.errs,[]);await page.close();
 const standalone=await browser.newPage({viewport:{width:800,height:850}});
 const demo=await init(standalone,'/frame-compare/');
 await standalone.getByRole('button',{name:'Sound off'}).click();
 const p=await demo.point(68,'screen');await standalone.mouse.click(p.x,p.y);
 assert.equal(await demo.value(),68);await standalone.waitForFunction(()=>window.notes===3);
 await demo.shot('standalone');assert.deepEqual(demo.errs,[]);await standalone.close();
 for(const width of [320,390]){
   const phone=await browser.newPage({viewport:{width,height:670},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
   const t=await init(phone), from=await t.point(50), to=await t.point(75);
   assert.ok((await t.slider.boundingBox()).height>=44);
   assert.equal(await t.hit(from),'RANGE');
   const client=await phone.context().newCDPSession(phone);
   const touch=(type,p)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:p?[p]:[]});
   await touch('touchStart',from);
   for(let i=1;i<=8;i++)await touch('touchMove',{x:Math.round(from.x+(to.x-from.x)*i/8),y:from.y});
   assert.equal(await t.value(),50);
   await touch('touchEnd',null);assert.equal(await t.value(),75);
   assert.equal(await t.slider.evaluate(e=>e.getAnimations().length),0);
   await touch('touchStart',to);await touch('touchMove',from);await touch('touchCancel',null);
   assert.equal(await t.value(),75);
   const film=await t.point(22,'screen');await phone.touchscreen.tap(film.x,film.y);
   assert.equal(await t.value(),22);assert.equal((await t.change()).length,2);
   await t.shot('mobile-retake');assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
   assert.deepEqual(t.errs,[]);await phone.close();
 }
 console.log('Frame Compare: real 760px vintage carriage and aperture, matched frames and exact clip, form/keyboard/escape, 320/390px touch, reduced motion, audio passed.');
} finally {await browser?.close();server.close();}
