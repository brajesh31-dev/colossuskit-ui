import {createServer} from 'node:http';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const {chromium}=process.env.PLAYWRIGHT_CORE?await import(pathToFileURL(process.env.PLAYWRIGHT_CORE).href):await import('playwright-core');
const fixture='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#f5f1e7}form{max-width:760px;margin:auto}</style><form><kaiju-cue-points name="cues" value="9,21" max="4"></kaiju-cue-points></form><script src="/cue-points/cue-points.js"></script>';
const server=createServer(async(q,s)=>{
 const p=q.url.split('?')[0];
 if(p==='/fixture'){s.setHeader('Content-Type','text/html;charset=utf-8');return s.end(fixture);}
 if(p==='/cue-points/'||p==='/cue-points/cue-points.js'){
  s.setHeader('Content-Type',p.endsWith('.js')?'text/javascript;charset=utf-8':'text/html;charset=utf-8');
  return s.end(await readFile(new URL('../..'+p+(p.endsWith('/')?'index.html':''),import.meta.url)));
 }
 s.statusCode=404;s.end();
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));const base='http://127.0.0.1:'+server.address().port;
let b;
try{
 b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
 const p=await b.newPage({viewport:{width:1000,height:780}}),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(base+'/fixture');
 const root=page=>page.locator('kaiju-cue-points'),el=root(p);
 const range=page=>page.getByRole('slider',{name:'Cue playhead',exact:true});
 const hit=async(page,l,touch=false,fx=.5)=>{const r=await l.boundingBox();assert.ok(r&&r.width>=44&&r.height>=42);if(touch)await page.touchscreen.tap(r.x+r.width*fx,r.y+r.height/2);else await page.mouse.click(r.x+r.width*fx,r.y+r.height/2);};
 const check=(page,v)=>page.waitForFunction(x=>document.querySelector('kaiju-cue-points').value===x,v);
 assert.equal(await el.evaluate(e=>e.clientWidth),760);await check(p,'9,21');
 await el.evaluate(e=>{window.changes=[];window.fields=0;e.addEventListener('change',v=>window.changes.push(v.detail));e.addEventListener('input',()=>window.fields++);});
 await range(p).focus();await p.keyboard.press('Home');for(let i=0;i<4;i++)await p.keyboard.press('ArrowRight');
 assert.equal(await el.evaluate(e=>e.playhead),4);assert.equal(await el.evaluate(e=>new FormData(e.closest('form')).get('cues')),'9,21');
 await el.evaluate(e=>{const add=e.shadowRoot.querySelector('.add');add.click();add.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));});
 await p.waitForTimeout(180);await check(p,'9,21');assert.equal(await p.evaluate(()=>window.fields),0);
 await hit(p,p.getByRole('button',{name:'Mark cue',exact:true}));await check(p,'4,9,21');
 await hit(p,p.getByRole('button',{name:'Remove cue at playhead',exact:true}));await check(p,'9,21');
 assert.deepEqual(await p.evaluate(()=>window.changes.map(x=>[x.value,x.seconds,x.operation])),[['4,9,21',4,'add'],['9,21',4,'remove']]);
 assert.equal(await p.evaluate(()=>window.fields),2);
 await p.getByRole('button',{name:'Jump to cue at 21 seconds',exact:true}).click();assert.equal(await el.evaluate(e=>e.playhead),21);
 await el.evaluate(e=>{e.value='7';e.closest('form').reset();});await check(p,'9,21');assert.equal(await el.evaluate(e=>e.playhead),0);assert.equal(await p.evaluate(()=>window.fields),2);
 if(process.env.DESKTOP_SHOT)await el.screenshot({path:process.env.DESKTOP_SHOT});await p.close();
 for(const width of [390,320]){
  const q=await b.newPage({viewport:{width,height:850},isMobile:true,hasTouch:true,reducedMotion:'reduce'});q.on('pageerror',e=>errs.push(e.message));await q.goto(base+'/fixture');
  await hit(q,range(q),true,.70);
  const v=await root(q).evaluate(e=>e.playhead);assert.ok(v>=19&&v<=23);
  // If a viewport rounds this tap to the initial 21 s cue, move to a new point.
  if(v===21)await hit(q,range(q),true,.54);
  const pos=await root(q).evaluate(e=>e.playhead);
  await hit(q,q.getByRole('button',{name:'Mark cue',exact:true}),true);
  const expected=[9,21,pos].sort((a,b)=>a-b).join(',');await check(q,expected);
  assert.equal(await q.locator('form').evaluate(f=>new FormData(f).get('cues')),expected);
  if(width===390&&process.env.MOBILE_SHOT)await root(q).screenshot({path:process.env.MOBILE_SHOT});
  assert.equal(await q.evaluate(()=>document.documentElement.scrollWidth),width);await q.close();
 }
 assert.deepEqual(errs,[]);console.log('Cue Points passed: real 760/390/320 rail and marked keys, pre-contact cancellation, keyboard, exact events/FormData, reset and reduced motion.');
}finally{await b?.close();server.close();}
