import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdirSync} from 'node:fs';
const {chromium}=process.env.PLAYWRIGHT_CORE?await import(pathToFileURL(process.env.PLAYWRIGHT_CORE).href):await import('playwright-core');
const api='http://127.0.0.1:8796',root=fileURLToPath(new URL('../',import.meta.url));
const server=spawn('python3',['-m','http.server','8796','--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
const shots=process.env.SHOTS;if(shots)mkdirSync(shots,{recursive:true});let browser;
try{
 for(let i=0;i<55;i++){try{if((await fetch(api)).ok)break}catch{}await new Promise(r=>setTimeout(r,95));}
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const touch of [false,true]){
  const p=await browser.newPage(touch?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}:{viewport:{width:1180,height:920}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(18000);
  await p.goto(api+'/gallery/#intermission-clock',{waitUntil:'domcontentloaded',timeout:45000});assert.ok(await p.locator('.piece').count()>=25);
  const ready=async id=>{
   const c=p.locator('#'+id);await c.evaluate(e=>e.scrollIntoView({block:'center'}));
   await p.waitForFunction(x=>!!customElements.get('kaiju-'+x),id,{timeout:16000});
   assert.equal(await c.evaluate(e=>getComputedStyle(e).gridColumn),'1 / -1');
   const el=c.locator('kaiju-'+id);assert.ok(await el.evaluate(x=>x.clientWidth)>=(touch?340:745));return el;
  };
  const point=async (l,fx=.5,fy=.5)=>{
   await l.evaluate(e=>e.scrollIntoView({block:'center'}));const b=await l.boundingBox();assert.ok(b&&b.width>=41&&b.height>=38);
   if(touch)await p.touchscreen.tap(b.x+b.width*fx,b.y+b.height*fy);else await p.mouse.click(b.x+b.width*fx,b.y+b.height*fy);
  };
  const clk=await ready('intermission-clock');assert.equal(await clk.evaluate(e=>e.value),45);
  await point(clk.getByRole('button',{name:'Start intermission',exact:true}));
  await p.waitForFunction(()=>document.querySelector('kaiju-intermission-clock').status==='running');
  await point(clk.getByRole('button',{name:'Pause intermission',exact:true}));
  await p.waitForFunction(()=>document.querySelector('kaiju-intermission-clock').status==='paused');
  const secs=await clk.evaluate(e=>e.value);assert.equal(await clk.evaluate(e=>new FormData(e.closest('form')).get('seconds')),String(secs));
  if(shots)await clk.screenshot({path:shots+'/intermission-'+(touch?'phone':'desktop')+'.png'});
  const marker=await ready('soundstage-marker');
  assert.deepEqual(await marker.evaluate(e=>e.value),{x:50,y:50});
  await marker.evaluate(e=>{window.mapChanges=[];e.addEventListener('change',x=>window.mapChanges.push(x.detail));});
  await point(marker.locator('.grid'),.75,.25);
  await p.waitForFunction(()=>{const k=document.querySelector('kaiju-soundstage-marker').value;return Math.abs(k.x-75)<=1&&Math.abs(k.y-25)<=1});
  const value=await marker.evaluate(e=>e.value);
  assert.deepEqual(await p.evaluate(()=>window.mapChanges),[value]);
  assert.equal(await marker.evaluate(e=>new FormData(e.closest('form')).get('floor-mark')),value.x+','+value.y);
  if(shots)await marker.screenshot({path:shots+'/soundstage-'+(touch?'phone':'desktop')+'.png'});
  const pocket=await ready('program-pocket');
  await point(pocket.getByRole('button',{name:'Program',exact:true}));
  await p.waitForFunction(()=>document.querySelector('kaiju-program-pocket').open===true);
  assert.equal(await pocket.evaluate(e=>e.shadowRoot.querySelector('[popover]').matches(':popover-open')),true);
  if(shots)await p.screenshot({path:shots+'/program-'+(touch?'phone':'desktop')+'.png'});
  if(touch)await point(pocket.getByRole('button',{name:'Close program',exact:true}));
  else await p.keyboard.press('Escape');
  await p.waitForFunction(()=>document.querySelector('kaiju-program-pocket').open===false);
  if(touch)assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.deepEqual(errors,[]);await p.close();
 }
 console.log('Lobby gallery: plunger, physical marked floor, and program tab work directly on desktop and phone.');
}finally{await browser?.close();server.kill();}
