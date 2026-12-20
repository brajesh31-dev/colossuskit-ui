import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const {chromium}=process.env.PLAYWRIGHT_CORE?await import(pathToFileURL(process.env.PLAYWRIGHT_CORE).href):await import('playwright-core');
const fixture='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#f5f1e7}form{max-width:760px;margin:auto}</style><form><kaiju-intermission-clock name="seconds" duration="6"></kaiju-intermission-clock></form><script src="/intermission-clock/intermission-clock.js"></script>';
const server=createServer(async(q,s)=>{
 const path=q.url.split('?')[0];
 if(path==='/fixture'){s.setHeader('Content-Type','text/html;charset=utf-8');return s.end(fixture);}
 if(path==='/intermission-clock/'||path==='/intermission-clock/intermission-clock.js'){
  s.setHeader('Content-Type',path.endsWith('.js')?'text/javascript;charset=utf-8':'text/html;charset=utf-8');
  return s.end(await readFile(new URL('../..'+path+(path.endsWith('/')?'index.html':''),import.meta.url)));
 }
 s.statusCode=404;s.end();
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;
let b;
try{
 b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
 const errors=[];const p=await b.newPage({viewport:{width:1020,height:800}});p.on('pageerror',e=>errors.push(e.message));
 await p.clock.install();
 await p.goto(base+'/fixture');const el=p.locator('kaiju-intermission-clock');
 const wait=(page,state)=>page.waitForFunction(s=>document.querySelector('kaiju-intermission-clock').status===s,state);
 const hit=async (page,label,touch=false)=>{const target=page.getByRole('button',{name:label,exact:true}),r=await target.boundingBox();assert.ok(r&&r.width>=44&&r.height>=44);if(touch)await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else await page.mouse.click(r.x+r.width/2,r.y+r.height/2);};
 assert.equal(await el.evaluate(e=>e.clientWidth),760);
 await el.evaluate(e=>{window.completed=0;window.actions=[];e.addEventListener('complete',()=>window.completed++);e.addEventListener('change',v=>window.actions.push(v.detail.action));});
 assert.equal(await el.evaluate(e=>e.value),6);
 if(process.env.DESKTOP_SHOT)await el.screenshot({path:process.env.DESKTOP_SHOT});
 await hit(p,'Start intermission');await wait(p,'running');await p.clock.fastForward(1650);
 const running=await el.evaluate(e=>e.value);assert.ok(running<=5&&running>=2);
 await hit(p,'Pause intermission');await wait(p,'paused');
 const paused=await el.evaluate(e=>e.value);await p.clock.fastForward(3800);
 assert.equal(await el.evaluate(e=>e.value),paused);
 await p.getByRole('button',{name:'Resume intermission'}).focus();await p.keyboard.press('Enter');await wait(p,'running');
 await p.clock.fastForward(11000);await wait(p,'done');
 assert.equal(await p.evaluate(()=>window.completed),1);
 assert.equal(await p.locator('form').evaluate(f=>new FormData(f).get('seconds')),'0');
 await p.clock.fastForward(5000);assert.equal(await p.evaluate(()=>window.completed),1);
 await hit(p,'Reset intermission');await wait(p,'idle');assert.equal(await el.evaluate(e=>e.value),6);
 assert.deepEqual(await p.evaluate(()=>window.actions),['start','pause','resume','reset']);
 await el.evaluate(e=>e.setAttribute('disabled',''));
 assert.ok(await p.getByRole('button',{name:'Start intermission'}).isDisabled());
 await p.close();
 for(const width of [390,320]){
  const phone=await b.newPage({viewport:{width,height:810},isMobile:true,hasTouch:true,reducedMotion:'reduce'});phone.on('pageerror',e=>errors.push(e.message));
  await phone.goto(base+'/fixture');await hit(phone,'Start intermission',true);await wait(phone,'running');
  await hit(phone,'Pause intermission',true);await wait(phone,'paused');
  if(width===390&&process.env.MOBILE_SHOT)await phone.locator('kaiju-intermission-clock').screenshot({path:process.env.MOBILE_SHOT});
  await hit(phone,'Reset intermission',true);await wait(phone,'idle');
  assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth),width);
  await phone.close();
 }
 assert.deepEqual(errors,[]);console.log('Intermission Clock: exact pause/resume, one completion, native keyboard and 760/390/320 physical interaction, reduced motion and FormData passed.');
}finally{await b?.close();server.close();}
