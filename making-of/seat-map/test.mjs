import {createServer} from 'node:http';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const {chromium}=process.env.PLAYWRIGHT_CORE?await import(pathToFileURL(process.env.PLAYWRIGHT_CORE).href):await import('playwright-core');
const fixture='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#f5f1e7}form{max-width:760px;margin:auto}</style><form><kaiju-seat-map name="seats" unavailable="A4,C1" max="2"></kaiju-seat-map></form><script src="/seat-map/seat-map.js"></script>';
const server=createServer(async(req,res)=>{
 if(req.url==='/fixture'){res.setHeader('Content-Type','text/html');return res.end(fixture);}
 const n=req.url.split('?')[0];
 if(n==='/seat-map/'||n==='/seat-map/seat-map.js'){
  res.setHeader('Content-Type',n.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8');return res.end(await readFile(new URL('../..'+n+(n.endsWith('/')?'index.html':''),import.meta.url)));
 }
 res.statusCode=404;res.end();
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const base='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
 const p=await browser.newPage({viewport:{width:1050,height:760}}),err=[];p.on('pageerror',e=>err.push(e.message));
 await p.goto(base+'/fixture',{waitUntil:'domcontentloaded'});const el=p.locator('kaiju-seat-map');
 const seat=(page,id)=>page.locator('kaiju-seat-map').getByRole('button',{name:new RegExp('^Seat '+id+'(?:, unavailable)?$')});
 const poll=(page,expected)=>page.waitForFunction(x=>document.querySelector('kaiju-seat-map').value===x,expected);
 const hit=async(page,l,touch)=>{const r=await l.boundingBox();assert.ok(r&&r.width>=40&&r.height>=40);if(touch)await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else await page.mouse.click(r.x+r.width/2,r.y+r.height/2);};
 await el.evaluate(x=>{window.changed=[];window.inputs=0;x.addEventListener('change',e=>window.changed.push(e.detail.value));x.addEventListener('input',()=>window.inputs++);});
 assert.equal(await el.evaluate(e=>e.clientWidth),760);
 assert.equal(await p.locator('form').evaluate(e=>new FormData(e).has('seats')),false);
 assert.equal(await seat(p,'A4').isDisabled(),true);
 await el.evaluate(e=>{const x=e.shadowRoot.querySelector('button[data-seat=A1]');x.click();x.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));});
 await p.waitForTimeout(170);assert.equal(await el.evaluate(e=>e.value),'');assert.deepEqual(await p.evaluate(()=>window.changed),[]);
 await hit(p,seat(p,'A2'),false);await poll(p,'A2');
 await hit(p,seat(p,'B3'),false);await poll(p,'A2,B3');
 await hit(p,seat(p,'B4'),false);await p.waitForTimeout(160);assert.equal(await el.evaluate(e=>e.value),'A2,B3');
 assert.equal(await p.locator('form').evaluate(e=>new FormData(e).get('seats')),'A2,B3');
 await seat(p,'A2').focus();await p.keyboard.press('Enter');await poll(p,'B3');await p.keyboard.press('End');
 assert.equal(await el.evaluate(e=>e.shadowRoot.activeElement?.dataset.seat),'C4');
 await p.keyboard.press('Space');await poll(p,'B3,C4');
 assert.deepEqual(await p.evaluate(()=>window.changed),['A2','A2,B3','B3','B3,C4']);assert.equal(await p.evaluate(()=>window.inputs),4);
 await el.evaluate(e=>e.closest('form').reset());assert.equal(await el.evaluate(e=>e.value),'');
 if(process.env.DESKTOP_SHOT)await el.screenshot({path:process.env.DESKTOP_SHOT});
 await p.close();
 for(const width of [390,320]){
  const m=await browser.newPage({viewport:{width,height:850},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  m.on('pageerror',e=>err.push(e.message));await m.goto(base+'/fixture',{waitUntil:'domcontentloaded'});
  await hit(m,seat(m,'C4'),true);await poll(m,'C4');
  assert.equal(await seat(m,'C4').getAttribute('aria-pressed'),'true');
  assert.equal(await m.evaluate(()=>document.documentElement.scrollWidth),width);
  assert.equal(await m.locator('form').evaluate(e=>new FormData(e).get('seats')),'C4');
  if(width===390&&process.env.MOBILE_SHOT)await m.locator('kaiju-seat-map').screenshot({path:process.env.MOBILE_SHOT});
  await m.close();
 }
 assert.deepEqual(err,[]);console.log('Seat Map passed: visible 760px/390px/320px targets, cancellation, keyboard focus, unavailable seats, max, exact events, form reset and reduced motion.');
}finally{await browser?.close();server.close();}
