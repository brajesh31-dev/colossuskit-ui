import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdirSync} from 'node:fs';
const {chromium}=process.env.PLAYWRIGHT_CORE?await import(pathToFileURL(process.env.PLAYWRIGHT_CORE).href):await import('playwright-core');
const root=fileURLToPath(new URL('../',import.meta.url)),base='http://127.0.0.1:8800';
const server=spawn('python3',['-m','http.server','8800','--bind','127.0.0.1','--directory',root],{stdio:'ignore'});let browser;
const shots=process.env.SHOTS;if(shots)mkdirSync(shots,{recursive:true});
try{
 for(let i=0;i<55;i++){try{if((await fetch(base)).ok)break}catch{}await new Promise(r=>setTimeout(r,90));}
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const touch of [false,true]){
  const ctx=await browser.newContext(touch?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}:{viewport:{width:1180,height:920}});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(17000);
  await p.goto(base+'/gallery/#cue-points',{waitUntil:'domcontentloaded',timeout:45000});
  assert.equal(await p.locator('.piece').count(),31);
  const ready=async(id)=>{
   const card=p.locator('#'+id);await card.evaluate(e=>e.scrollIntoView({block:'center'}));
   await p.waitForFunction(n=>!!customElements.get('kaiju-'+n),id,{timeout:16000});
   assert.equal(await card.evaluate(c=>getComputedStyle(c).gridColumn),'1 / -1');
   const e=card.locator('kaiju-'+id);assert.ok(await e.evaluate(x=>x.clientWidth)>=(touch?340:745));return e;
  };
  const point=async (l,x=.5,y=.5)=>{await l.evaluate(e=>e.scrollIntoView({block:'center'}));const r=await l.boundingBox();assert.ok(r&&r.width>=42&&r.height>=41);
   if(touch)await p.touchscreen.tap(r.x+r.width*x,r.y+r.height*y);else await p.mouse.click(r.x+r.width*x,r.y+r.height*y);};
  const cue=await ready('cue-points');
  await point(cue.getByRole('slider',{name:'Cue playhead',exact:true}),.5);
  const sec=await cue.evaluate(e=>e.playhead);assert.ok(sec>=13&&sec<=17);
  assert.equal(await cue.evaluate(e=>e.value),'9,21');
  await cue.evaluate(e=>{window.cues=[];e.addEventListener('change',v=>window.cues.push(v.detail.value));});
  await point(cue.getByRole('button',{name:'Mark cue',exact:true}));
  await p.waitForFunction(n=>document.querySelector('kaiju-cue-points').value===n,'9,'+sec+',21');
  assert.deepEqual(await p.evaluate(()=>window.cues),['9,'+sec+',21']);
  assert.equal(await cue.evaluate(e=>new FormData(e.closest('form')).get('cues')),'9,'+sec+',21');
  if(shots)await cue.screenshot({path:shots+'/cue-'+(touch?'phone':'desktop')+'.png'});
  const patch=await ready('patch-bay');
  await patch.evaluate(e=>{window.routes=[];e.addEventListener('change',v=>window.routes.push(v.detail.value));});
  await point(patch.locator('.socket[data-socket="dialogue"]'));
  assert.deepEqual(await patch.evaluate(x=>x.value),{});
  await point(patch.locator('.socket[data-socket="monitor"]'));
  await p.waitForFunction(()=>document.querySelector('kaiju-patch-bay').value.dialogue==='monitor');
  assert.deepEqual(await p.evaluate(()=>window.routes),[{dialogue:'monitor'}]);
  assert.deepEqual(await patch.evaluate(x=>JSON.parse(new FormData(x.closest('form')).get('routing'))),{dialogue:'monitor'});
  if(shots)await patch.screenshot({path:shots+'/patch-'+(touch?'phone':'desktop')+'.png'});
  const loupe=await ready('lens-loupe'),glass=loupe.getByRole('button',{name:'Move lens',exact:true});
  await loupe.evaluate(e=>{window.lens=[];e.addEventListener('change',v=>window.lens.push(v.detail.value));});
  await glass.evaluate(e=>e.scrollIntoView({block:'center'}));const r=await glass.boundingBox();
  assert.ok(r&&r.width>=44&&r.height>=44);
  const x=r.x+r.width*.5,y=r.y+r.height*.5,dx=touch?55:95,dy=touch?-23:-37;
  if(touch){
   const s=await ctx.newCDPSession(p);
   await s.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:3}]});
   for(let k=1;k<=5;k++)await s.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*k/5,y:y+dy*k/5,id:3}]});
   await s.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:5});await p.mouse.up();
  }
  await p.waitForFunction(()=>document.querySelector('kaiju-lens-loupe').value.x>50);
  const value=await loupe.evaluate(e=>e.value);
  assert.ok(value.y<50&&value.zoom===2);
  assert.deepEqual(await p.evaluate(()=>window.lens),[value]);
  assert.equal(await loupe.evaluate(e=>new FormData(e.closest('form')).get('inspection')),`${value.x},${value.y},${value.zoom}`);
  if(shots)await loupe.screenshot({path:shots+'/loupe-'+(touch?'phone':'desktop')+'.png'});
  if(touch)assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.deepEqual(errors,[]);await ctx.close();
 }
 console.log('Final gallery: 31 controls, physical cue rail, patch sockets and loupe verified at desktop and phone width.');
}finally{await browser?.close();server.kill();}
