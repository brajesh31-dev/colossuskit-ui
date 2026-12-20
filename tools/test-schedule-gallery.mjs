import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdirSync} from 'node:fs';
const {chromium}=process.env.PLAYWRIGHT_CORE?await import(pathToFileURL(process.env.PLAYWRIGHT_CORE).href):await import('playwright-core');
const base='http://127.0.0.1:8799',root=fileURLToPath(new URL('../',import.meta.url));
const server=spawn('python3',['-m','http.server','8799','--bind','127.0.0.1','--directory',root],{stdio:'ignore'});
const shots=process.env.SHOTS;if(shots)mkdirSync(shots,{recursive:true});let b;
try{
 for(let i=0;i<55;i++){try{if((await fetch(base)).ok)break}catch{}await new Promise(r=>setTimeout(r,95));}
 b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const touch of [false,true]){
  const ctx=await b.newContext(touch?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}:{viewport:{width:1180,height:920}});
  await ctx.grantPermissions(['clipboard-write'],{origin:base});
  const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(18000);
  await p.goto(base+'/gallery/#billboard-calendar',{waitUntil:'domcontentloaded',timeout:45000});assert.ok(await p.locator('.piece').count()>=28);
  const ready=async id=>{
   const c=p.locator('#'+id);await c.evaluate(e=>e.scrollIntoView({block:'center'}));
   await p.waitForFunction(x=>!!customElements.get('kaiju-'+x),id,{timeout:16000});
   assert.equal(await c.evaluate(e=>getComputedStyle(e).gridColumn),'1 / -1');
   const el=c.locator('kaiju-'+id);assert.ok(await el.evaluate(x=>x.clientWidth)>=(touch?340:745));return el;
  };
  const tap=async(l)=>{
   await l.evaluate(e=>e.scrollIntoView({block:'center'}));const b=await l.boundingBox();assert.ok(b&&b.width>=42&&b.height>=41);
   if(touch)await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);else await p.mouse.click(b.x+b.width/2,b.y+b.height/2);
  };
  const date=await ready('billboard-calendar');await tap(date.getByRole('button',{name:'Friday, December 25, 2026',exact:true}));
  assert.equal(await date.evaluate(e=>e.value),'2026-12-25');
  assert.equal(await date.evaluate(e=>new FormData(e.closest('form')).get('screening-date')),'2026-12-25');
  if(shots)await date.screenshot({path:shots+'/calendar-'+(touch?'phone':'desktop')+'.png'});
  const rack=await ready('poster-rack');await rack.evaluate(x=>{window.posterCommits=[];x.addEventListener('change',e=>window.posterCommits.push(e.detail.value));});
  await tap(rack.getByRole('button',{name:'Next poster',exact:true}));
  await p.waitForFunction(()=>document.querySelector('kaiju-poster-rack').value==='lamp');
  assert.deepEqual(await p.evaluate(()=>window.posterCommits),['lamp']);
  assert.equal(await rack.evaluate(e=>new FormData(e.closest('form')).get('poster')),'lamp');
  if(shots)await rack.screenshot({path:shots+'/poster-'+(touch?'phone':'desktop')+'.png'});
  const lab=await ready('reel-label-press');await lab.evaluate(x=>{window.copyProof=[];x.addEventListener('copy-success',e=>window.copyProof.push(e.detail.value));});
  await tap(lab.getByRole('button',{name:'Copy reel label',exact:true}));
  await p.waitForFunction(()=>document.querySelector('kaiju-reel-label-press').getAttribute('data-state')==='copied'||window.copyProof.length===1);
  assert.deepEqual(await p.evaluate(()=>window.copyProof),['REEL 06-A']);assert.equal(await lab.evaluate(e=>new FormData(e.closest('form')).size??Array.from(new FormData(e.closest('form')).keys()).length),0);
  if(shots)await lab.screenshot({path:shots+'/label-'+(touch?'phone':'desktop')+'.png'});
  if(touch)assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.deepEqual(errors,[]);await ctx.close();
 }
 console.log('Schedule gallery: date, roller knob, and permission-checked label press respond on actual desktop and phone surfaces.');
}finally{await b?.close();server.kill();}
