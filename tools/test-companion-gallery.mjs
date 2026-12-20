import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdirSync} from 'node:fs';
const {chromium}=process.env.PLAYWRIGHT_CORE?await import(pathToFileURL(process.env.PLAYWRIGHT_CORE).href):await import('playwright-core');
const root=fileURLToPath(new URL('../',import.meta.url)),base='http://127.0.0.1:8791';
const server=spawn('python3',['-m','http.server','8791','--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
const shots=process.env.SHOTS;if(shots)mkdirSync(shots,{recursive:true});
let browser;
try{
 for(let i=0;i<65;i++){try{if((await fetch(base)).ok)break}catch{}await new Promise(r=>setTimeout(r,80));}
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const touch of [false,true]){
  const p=await browser.newPage(touch?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}:{viewport:{width:1180,height:920}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(15000);
  await p.goto(base+'/gallery/#splice-tray',{waitUntil:'domcontentloaded',timeout:45000});
  assert.ok(await p.locator('.piece').count()>=19);
  const ready=async(id)=>{
   const card=p.locator('#'+id);await card.evaluate(e=>e.scrollIntoView({block:'center'}));
   await p.waitForFunction(t=>!!customElements.get(t),'kaiju-'+id,{timeout:15000});
   assert.equal(await card.evaluate(x=>getComputedStyle(x).gridColumn),'1 / -1');
   const el=card.locator('kaiju-'+id);assert.ok(await el.evaluate(e=>e.clientWidth)>=(touch?340:745));
   return el;
  };
  const hit=async(loc)=>{
   await loc.evaluate(e=>e.scrollIntoView({block:'center'}));const r=await loc.boundingBox();
   assert.ok(r&&r.width>=40&&r.height>=24,'visible target should be large enough');
   if(touch)await p.touchscreen.tap(r.x+r.width*.5,r.y+r.height*.51);else await p.mouse.click(r.x+r.width*.5,r.y+r.height*.51);
  };
  const tray=await ready('splice-tray');assert.equal(await tray.evaluate(e=>e.value),'a,b,c');
  await tray.evaluate(e=>{window.reorders=[];e.addEventListener('change',ev=>window.reorders.push(ev.detail.value));});
  await hit(tray.locator('button[data-reel="a"]'));assert.equal(await tray.evaluate(e=>e.value),'a,b,c');
  await hit(tray.locator('button[data-reel="c"]'));
  await p.waitForFunction(()=>document.querySelector('kaiju-splice-tray').value==='b,c,a');
  assert.deepEqual(await p.evaluate(()=>window.reorders),['b,c,a']);
  assert.equal(await tray.evaluate(e=>new FormData(e.closest('form')).get('reels')),'b,c,a');
  if(shots)await tray.screenshot({path:shots+'/splice-gallery-'+(touch?'phone':'desktop')+'.png'});
  const marquee=await ready('marquee-index');assert.equal(await marquee.evaluate(e=>e.value),'');
  await marquee.evaluate(e=>{window.screenings=[];e.addEventListener('change',ev=>window.screenings.push(ev.detail.value));});
  const field=marquee.getByRole('searchbox',{name:'Find a screening',exact:true});await hit(field);
  await p.keyboard.insertText('molt');assert.equal(await marquee.evaluate(e=>e.value),'');
  const result=marquee.getByRole('button',{name:'Midnight Molt',exact:true});await hit(result);
  await p.waitForFunction(()=>document.querySelector('kaiju-marquee-index').value==='midnight-molt');
  assert.deepEqual(await p.evaluate(()=>window.screenings),['midnight-molt']);
  assert.equal(await marquee.evaluate(e=>new FormData(e.closest('form')).get('screening')),'midnight-molt');
  if(shots)await marquee.screenshot({path:shots+'/marquee-gallery-'+(touch?'phone':'desktop')+'.png'});
  if(touch)assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.deepEqual(errors,[]);await p.close();
 }
 console.log('Actual gallery: two direct interactive surfaces on desktop and 390px touch, exact change and form values.');
}finally{await browser?.close();server.kill();}
