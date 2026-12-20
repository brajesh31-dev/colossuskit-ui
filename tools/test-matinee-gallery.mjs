import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdirSync} from 'node:fs';
const {chromium}=process.env.PLAYWRIGHT_CORE?await import(pathToFileURL(process.env.PLAYWRIGHT_CORE).href):await import('playwright-core');
const base='http://127.0.0.1:8794',root=fileURLToPath(new URL('../',import.meta.url));
const server=spawn('python3',['-m','http.server','8794','--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
const shots=process.env.SHOTS;if(shots)mkdirSync(shots,{recursive:true});let browser;
try{
 for(let i=0;i<55;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,95));}
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const touch of [false,true]){
  const p=await browser.newPage(touch?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}:{viewport:{width:1180,height:920}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(16000);
  await p.goto(base+'/gallery/#seat-map',{waitUntil:'domcontentloaded',timeout:45000});assert.ok(await p.locator('.piece').count()>=22);
  const ready=async(id)=>{
   const c=p.locator('#'+id);await c.evaluate(e=>e.scrollIntoView({block:'center'}));
   await p.waitForFunction(id=>!!customElements.get('kaiju-'+id),id,{timeout:16000});
   assert.equal(await c.evaluate(e=>getComputedStyle(e).gridColumn),'1 / -1');
   const e=c.locator('kaiju-'+id);assert.ok(await e.evaluate(x=>x.clientWidth)>=(touch?340:745));return e;
  };
  const tap=async(l,fx=.5,fy=.5)=>{
   await l.evaluate(e=>e.scrollIntoView({block:'center'}));const b=await l.boundingBox();assert.ok(b&&b.width>=42&&b.height>=37);
   if(touch)await p.touchscreen.tap(b.x+b.width*fx,b.y+b.height*fy);else await p.mouse.click(b.x+b.width*fx,b.y+b.height*fy);
  };
  const seat=await ready('seat-map'),slot=seat.getByRole('button',{name:'Seat B3',exact:true});
  await tap(slot);
  await p.waitForFunction(()=>document.querySelector('kaiju-seat-map').value==='B3');
  assert.equal(await seat.evaluate(e=>new FormData(e.closest('form')).get('seats')),'B3');
  if(shots)await seat.screenshot({path:shots+'/seat-map-'+(touch?'phone':'desktop')+'.png'});
  const frame=await ready('frame-compare');
  await frame.evaluate(x=>{window.frameCuts=[];x.addEventListener('change',e=>window.frameCuts.push(e.detail.value));});
  await tap(frame.getByRole('slider',{name:'Nitrate plate coverage'}),.93);
  await p.waitForFunction(()=>Number(document.querySelector('kaiju-frame-compare').value)>=85);
  assert.equal(await p.evaluate(()=>window.frameCuts.length),1);
  assert.equal(await frame.evaluate(e=>Number(new FormData(e.closest('form')).get('nitrate'))),await frame.evaluate(e=>e.value));
  if(shots)await frame.screenshot({path:shots+'/frame-compare-'+(touch?'phone':'desktop')+'.png'});
  const subtitle=await ready('subtitle-frame');
  await tap(subtitle.getByRole('textbox',{name:'Caption text',exact:true}),.32);
  const words='Quiet now.\nCut to black.';
  await p.keyboard.insertText(words);
  await p.waitForFunction(s=>document.querySelector('kaiju-subtitle-frame').value===s,words);
  assert.equal(await subtitle.evaluate(e=>new FormData(e.closest('form')).get('caption')),words);
  if(shots)await subtitle.screenshot({path:shots+'/subtitle-frame-'+(touch?'phone':'desktop')+'.png'});
  if(touch)assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.deepEqual(errs,[]);await p.close();
 }
 console.log('Matinee gallery: actual seats, modeled comparison carriage and visible caption slip verified at desktop and phone width.');
}finally{await browser?.close();server.kill();}
