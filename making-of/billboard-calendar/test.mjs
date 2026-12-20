import {createServer} from 'node:http';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const {chromium}=process.env.PLAYWRIGHT_CORE?await import(pathToFileURL(process.env.PLAYWRIGHT_CORE).href):await import('playwright-core');
const fixture='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#f5f1e7}form{max-width:760px;margin:auto}</style><form><kaiju-billboard-calendar name="screening-date" week="2026-12-21" unavailable="2026-12-24"></kaiju-billboard-calendar></form><script src="/billboard-calendar/billboard-calendar.js"></script>';
const server=createServer(async(req,res)=>{
 const n=req.url.split('?')[0];
 if(n==='/fixture'){res.setHeader('Content-Type','text/html;charset=utf-8');return res.end(fixture);}
 if(n==='/billboard-calendar/'||n==='/billboard-calendar/billboard-calendar.js'){
   res.setHeader('Content-Type',n.endsWith('.js')?'text/javascript;charset=utf-8':'text/html;charset=utf-8');
   return res.end(await readFile(new URL('../..'+n+(n.endsWith('/')?'index.html':''),import.meta.url)));
 }
 res.statusCode=404;res.end();
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const base='http://127.0.0.1:'+server.address().port;let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
 const errors=[];const p=await browser.newPage({viewport:{width:1020,height:760}});p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'/fixture');const el=p.locator('kaiju-billboard-calendar');assert.equal(await el.evaluate(e=>e.clientWidth),760);
 const named=(p,d)=>p.getByRole('button',{name:d,exact:true});
 const hit=async (page,l,t=false)=>{const r=await l.boundingBox();assert.ok(r&&r.width>=44&&r.height>=44);if(t)await page.touchscreen.tap(r.x+r.width*.5,r.y+r.height*.5);else await page.mouse.click(r.x+r.width*.5,r.y+r.height*.5);};
 await el.evaluate(e=>{window.picks=[];window.fields=0;e.addEventListener('change',x=>window.picks.push(x.detail.value));e.addEventListener('input',()=>window.fields++);});
 assert.equal(await el.evaluate(e=>e.week),'2026-12-21');assert.equal(await el.evaluate(e=>e.value),'');
 assert.equal(await named(p,'Thursday, December 24, 2026, unavailable').isDisabled(),true);
 await named(p,'Wednesday, December 23, 2026').focus();await p.keyboard.press('ArrowRight');
 assert.equal(await el.evaluate(e=>e.shadowRoot.activeElement.dataset.date),'2026-12-25');
 await p.keyboard.press('Space');assert.equal(await el.evaluate(e=>e.value),'2026-12-25');
 await hit(p,named(p,'Next week'));assert.equal(await el.evaluate(e=>e.week),'2026-12-28');
 assert.equal(await el.evaluate(e=>e.value),'2026-12-25','paging is not selection');
 await hit(p,named(p,'Friday, January 1, 2027'));assert.equal(await el.evaluate(e=>e.value),'2027-01-01');
 assert.equal(await el.evaluate(e=>new FormData(e.closest('form')).get('screening-date')),'2027-01-01');
 assert.deepEqual(await p.evaluate(()=>window.picks),['2026-12-25','2027-01-01']);assert.equal(await p.evaluate(()=>window.fields),2);
 await el.evaluate(e=>e.closest('form').reset());assert.equal(await el.evaluate(e=>e.week),'2026-12-21');assert.equal(await el.evaluate(e=>e.value),'');
 await el.evaluate(e=>e.value='2027-02-29');assert.equal(await el.evaluate(e=>e.value),'');
 await el.evaluate(e=>e.value='2028-02-29');assert.equal(await el.evaluate(e=>e.value),'2028-02-29');
 assert.equal(await p.evaluate(()=>window.picks.length),2);
 if(process.env.DESKTOP_SHOT)await el.screenshot({path:process.env.DESKTOP_SHOT});
 await p.close();
 for(const width of [390,320]){
  const m=await browser.newPage({viewport:{width,height:850},isMobile:true,hasTouch:true,reducedMotion:'reduce'});m.on('pageerror',e=>errors.push(e.message));await m.goto(base+'/fixture');
  await hit(m,named(m,'Friday, December 25, 2026'),true);
  const e=m.locator('kaiju-billboard-calendar');
  assert.equal(await e.evaluate(x=>x.value),'2026-12-25');
  assert.equal(await m.evaluate(()=>document.documentElement.scrollWidth),width);
  if(width===390&&process.env.MOBILE_SHOT)await e.screenshot({path:process.env.MOBILE_SHOT});
  await m.close();
 }
 assert.deepEqual(errors,[]);
 console.log('Billboard Calendar passed: direct 760/390/320 keyboard/touch targets, paging without selection, unavailable days, UTC year boundary/leap dates, precise form/change and reduced motion.');
}finally{await browser?.close();server.close();}
