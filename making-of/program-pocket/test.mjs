import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_CORE||'playwright-core');
const fixture=(shown)=>`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#eae5d9;min-height:900px}form{width:min(760px,100%);margin:48px auto 0} #outside{position:fixed;right:8px;bottom:16px;min-height:44px}</style><form><kaiju-program-pocket${shown?' open':''}></kaiju-program-pocket></form><button type="button" id="outside">Outside control</button><script src="/program-pocket/program-pocket.js"></script>`;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/gallery-test'||path==='/initial-open'){
    res.setHeader('content-type','text/html; charset=utf-8');return res.end(fixture(path==='/initial-open'));
  }
  const known={'/program-pocket/index.html':'text/html','/program-pocket/program-pocket.js':'application/javascript'};
  if(!known[path]){res.statusCode=404;return res.end();}
  res.setHeader('content-type',known[path]+'; charset=utf-8');
  return res.end(await readFile(new URL('../..'+path,import.meta.url)));
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const origin='http://127.0.0.1:'+server.address().port;
const host=page=>page.locator('kaiju-program-pocket');
const trigger=page=>page.getByRole('button',{name:'Program',exact:true});
const closure=page=>page.getByRole('button',{name:'Close program',exact:true});
const panel=page=>page.getByRole('region',{name:'A City After Rain',exact:true});
const prepare=page=>page.evaluate(()=>{
  window.observed=[];window.submits=0;
  document.addEventListener('change',e=>{
    if(e.target.matches('kaiju-program-pocket'))window.observed.push([e.detail.open,e.detail.reason]);
  });
  document.addEventListener('submit',e=>{window.submits++;e.preventDefault();});
});
const events=page=>page.evaluate(()=>window.observed);
const shadowFocused=(locator)=>locator.evaluate(e=>e.getRootNode().activeElement===e);
const state=async(page,shown)=>{
  assert.equal(await trigger(page).getAttribute('aria-expanded'),String(shown));
  assert.equal(await host(page).evaluate(e=>e.open),shown);
  assert.equal(await panel(page).isVisible(),shown);
};
const hit=async(page,width,kind='open',touch=false)=>{
  const stage=await host(page).locator('.stage').boundingBox();
  assert.equal(stage.width,width);assert.equal((await host(page).boundingBox()).width,width);
  const target=await (kind==='open'?trigger(page):closure(page)).boundingBox();
  assert.ok(target.width>=44&&target.height>=44);
  const x=kind==='open'?stage.x+.417*width:target.x+target.width*.52;
  const y=kind==='open'?stage.y+.5555*stage.height:target.y+target.height*.52;
  assert.ok(x>=target.x&&x<=target.x+target.width&&y>=target.y&&y<=target.y+target.height);
  if(touch)await page.touchscreen.tap(x,y);
  else await page.mouse.click(x,y);
};
const placement=async(page)=>{
  const a=await trigger(page).boundingBox(),p=await panel(page).boundingBox();
  const screen=page.viewportSize();
  assert.ok(Math.abs(a.x+a.width/2-(p.x+p.width/2))<8);
  assert.ok(p.x>=7&&p.y>=6&&p.x+p.width<=screen.width-6);
  assert.ok(p.y+p.height<=screen.height-6);
  assert.ok(p.y<a.y);
  return p;
};
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox'],headless:true});
  const page=await browser.newPage({viewport:{width:1000,height:700}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/gallery-test');await prepare(page);
  await state(page,false);
  if(process.env.REST_SHOT)await host(page).screenshot({path:process.env.REST_SHOT});
  await hit(page,760);
  await state(page,true);
  assert.equal(await shadowFocused(closure(page)),true);
  assert.deepEqual(await events(page),[[true,'trigger']]);
  assert.equal(await panel(page).evaluate(e=>e.getAttribute('popover')),'auto');
  assert.doesNotMatch(await panel(page).getAttribute('role'),/dialog/);
  await panel(page).evaluate(e=>Promise.all(e.getAnimations().map(a=>a.finished)));
  const before=await placement(page);
  if(process.env.DESKTOP_SHOT)await page.screenshot({path:process.env.DESKTOP_SHOT});
  await page.evaluate(()=>scrollBy(0,23));
  await page.waitForFunction(y=>document.querySelector('kaiju-program-pocket').shadowRoot.querySelector('.program').getBoundingClientRect().top<y-15,before.y);
  await placement(page);
  await page.keyboard.press('Escape');
  await state(page,false);
  assert.equal(await shadowFocused(trigger(page)),true);
  assert.deepEqual((await events(page)).slice(-1),[[false,'escape']]);

  await page.keyboard.press('Space');
  await state(page,true);
  assert.equal(await shadowFocused(closure(page)),true);
  await panel(page).evaluate(e=>Promise.all(e.getAnimations().map(a=>a.finished)));
  await hit(page,760,'close');
  await state(page,false);
  assert.equal(await shadowFocused(trigger(page)),true);
  assert.deepEqual((await events(page)).slice(-1),[[false,'close-button']]);

  await page.keyboard.press('Enter');
  await state(page,true);
  await page.keyboard.press('Tab');
  assert.equal(await shadowFocused(closure(page)),false);
  await state(page,true);
  const outside=page.getByRole('button',{name:'Outside control'});
  await outside.click();
  await state(page,false);
  assert.deepEqual((await events(page)).slice(-1),[[false,'dismiss']]);
  assert.equal(await outside.evaluate(e=>document.activeElement===e),true);
  assert.equal(await page.evaluate(()=>window.submits),0);

  const n=(await events(page)).length;
  await host(page).evaluate(e=>{e.open=true;});await state(page,true);
  await host(page).evaluate(e=>{e.open=false;});await state(page,false);
  await host(page).evaluate(e=>{e.disabled=true;e.open=true;});
  await state(page,false);
  assert.equal(await trigger(page).isDisabled(),true);
  assert.equal((await events(page)).length,n);
  assert.deepEqual(errors,[]);

  await page.goto(origin+'/initial-open');await prepare(page);
  await state(page,true);
  assert.deepEqual(await events(page),[]);
  await host(page).evaluate(e=>{e.open=false;});await state(page,false);
  assert.deepEqual(await events(page),[]);

  for(const width of [390,320]){
    const mobile=await browser.newContext({viewport:{width,height:680},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    const phone=await mobile.newPage();
    await phone.goto(origin+'/program-pocket/index.html?embed=1');await prepare(phone);
    await state(phone,false);
    await hit(phone,width,'open',true);
    await state(phone,true);
    assert.equal(await panel(phone).evaluate(e=>getComputedStyle(e).animationName),'none');
    await placement(phone);
    assert.match(await panel(phone).textContent(),/Studio 2/);
    assert.match(await panel(phone).textContent(),/9:15 PM/);
    if(process.env.MOBILE_SHOT&&width===390)await phone.screenshot({path:process.env.MOBILE_SHOT});
    await hit(phone,width,'close',true);
    await state(phone,false);
    await hit(phone,width,'open',true);
    await state(phone,true);
    await phone.touchscreen.tap(width*.95,50);
    await state(phone,false);
    assert.deepEqual(await events(phone),[[true,'trigger'],[false,'close-button'],[true,'trigger'],[false,'dismiss']]);
    await mobile.close();
  }
  console.log('PASS: native anchored non-modal popover; 760px click and 390/320px direct on-art touch; click-away, Escape and explicit close with appropriate focus; keyboard, scroll anchoring, reduced motion, silent open/disabled, and no form submit.');
} finally {if(browser)await browser.close();await new Promise(ok=>server.close(ok));}
