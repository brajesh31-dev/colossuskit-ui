import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_CORE||'playwright-core');
const fixture=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#eae5d9}form{width:min(760px,100%);margin:auto}</style><form><kaiju-reel-label-press></kaiju-reel-label-press></form><script src="/reel-label-press/reel-label-press.js"></script>`;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/gallery-test'||path==='/denied'){
    if(path==='/denied')res.setHeader('permissions-policy','clipboard-write=()');
    res.setHeader('content-type','text/html; charset=utf-8');return res.end(fixture);
  }
  const known={'/reel-label-press/index.html':'text/html','/reel-label-press/reel-label-press.js':'application/javascript'};
  if(!known[path]){res.statusCode=404;return res.end();}
  res.setHeader('content-type',known[path]+'; charset=utf-8');
  return res.end(await readFile(new URL('../..'+path,import.meta.url)));
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const origin='http://127.0.0.1:'+server.address().port;
const host=page=>page.locator('kaiju-reel-label-press');
const button=page=>page.getByRole('button',{name:'Copy reel label',exact:true});
const manual=page=>page.getByRole('button',{name:'Select label',exact:true});
const out=page=>host(page).locator('.out');
const overlay=page=>host(page).locator('.paper');
const events=page=>page.evaluate(()=>window.copies);
const status=page=>host(page).getByRole('status');
const copied='REEL 06-A';
const custom='  <reel>& "West"  '+'Z'.repeat(70)+'  ';
const setup=page=>page.evaluate(()=>{
  window.copies=[];window.animations=[];window.submits=0;
  document.addEventListener('copy-success',e=>{
    if(e.target.matches('kaiju-reel-label-press')){
      window.copies.push(e.detail.value);
      window.animations.push(!e.target.shadowRoot.querySelector('.paper').hidden);
    }
  });
  document.addEventListener('submit',e=>{window.submits++;e.preventDefault();});
});
const when=(page,expected)=>page.waitForFunction(state=>document.querySelector('kaiju-reel-label-press')?.dataset.state===state,expected);
const hit=async(page,width,touch=false)=>{
  const stage=await host(page).locator('.stage').boundingBox();
  const press=await button(page).boundingBox();
  assert.equal(stage.width,width);assert.equal((await host(page).boundingBox()).width,width);
  assert.ok(press.width>=44&&press.height>=44);
  const x=stage.x+.7885*width,y=stage.y+.4735*stage.height;
  assert.ok(x>=press.x&&x<=press.x+press.width&&y>=press.y&&y<=press.y+press.height);
  if(touch)await page.touchscreen.tap(x,y);
  else await page.mouse.click(x,y);
};
const pixel=page=>host(page).locator('.art').evaluate(async img=>{
  await img.decode();
  const c=document.createElement('canvas');c.width=900;c.height=550;
  const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
  const data=ctx.getImageData(328,354,20,12).data;
  let sum=0;
  for(let i=0;i<data.length;i+=4)sum+=data[i]+data[i+1]+data[i+2];
  return sum/(data.length/4)/3;
});
const grant=ctx=>ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin});
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox'],headless:true});
  const desktop=await browser.newContext({viewport:{width:1000,height:700}});
  await grant(desktop);
  const page=await desktop.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/gallery-test');await setup(page);
  assert.equal(await host(page).evaluate(e=>e.value),copied);
  assert.equal(await host(page).getAttribute('data-state'),null);
  assert.equal(await out(page).isVisible(),false);
  const restLight=await pixel(page);
  if(process.env.REST_SHOT)await host(page).screenshot({path:process.env.REST_SHOT});
  await button(page).evaluate(e=>e.click());assert.deepEqual(await events(page),[]);
  assert.equal(await host(page).getAttribute('data-state'),null);

  await page.evaluate(()=>{
    const native=navigator.clipboard.writeText.bind(navigator.clipboard);
    navigator.clipboard.writeText=text=>{
      const written=native(text);
      return new Promise((resolve,reject)=>{window.finishCopy=()=>written.then(resolve,reject);});
    };
  });
  await hit(page,760);
  await when(page,'pending');
  assert.equal(await out(page).isVisible(),false);
  assert.equal(await overlay(page).isVisible(),false);
  assert.deepEqual(await events(page),[]);
  await hit(page,760);
  assert.deepEqual(await events(page),[]);
  await page.evaluate(()=>window.finishCopy());
  await when(page,'copied');
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),copied);
  assert.deepEqual(await events(page),[copied]);
  assert.deepEqual(await page.evaluate(()=>window.animations),[true]);
  await overlay(page).waitFor({state:'hidden'});
  assert.equal(await out(page).textContent(),copied);
  assert.ok((await pixel(page))>restLight+20);
  if(process.env.DESKTOP_SHOT)await host(page).screenshot({path:process.env.DESKTOP_SHOT});

  await host(page).evaluate((e,text)=>{e.value=text;},custom);
  assert.equal(await host(page).locator('.source').textContent(),custom);
  assert.equal(await host(page).locator('.source reel').count(),0);
  await button(page).focus();await page.keyboard.press('Space');
  await when(page,'pending');
  await host(page).evaluate(e=>{e.setAttribute('copy-text','CURRENT');});
  await page.evaluate(()=>window.finishCopy());
  await when(page,'copied');
  assert.deepEqual(await events(page),[copied,custom]);
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),custom);
  assert.equal(await out(page).textContent(),custom);
  assert.match(await status(page).textContent(),/previous/);
  assert.equal(await page.evaluate(()=>window.submits),0);
  assert.deepEqual(await page.evaluate(()=>Array.from(new FormData(document.querySelector('form')))),[]);
  assert.deepEqual(errors,[]);

  const denied=await desktop.newPage();
  await denied.goto(origin+'/denied');await setup(denied);
  await denied.locator('kaiju-reel-label-press').evaluate((e,text)=>{e.value=text;},custom);
  await hit(denied,760);
  await when(denied,'unavailable');
  assert.equal(await out(denied).isVisible(),false);
  assert.equal(await overlay(denied).isVisible(),false);
  assert.deepEqual(await events(denied),[]);
  assert.match(await status(denied).textContent(),/Clipboard unavailable/);
  assert.doesNotMatch(await status(denied).textContent(),/copied/i);
  await manual(denied).click();
  assert.equal(await denied.evaluate(()=>getSelection().toString()),custom);
  if(process.env.DENIED_SHOT)await host(denied).screenshot({path:process.env.DENIED_SHOT});
  await desktop.close();

  for(const width of [390,320]){
    const context=await browser.newContext({viewport:{width,height:680},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    await grant(context);
    const phone=await context.newPage();
    await phone.goto(origin+'/reel-label-press/index.html?embed=1');await setup(phone);
    await hit(phone,width,true);await when(phone,'copied');
    assert.deepEqual(await events(phone),[copied]);
    assert.equal(await phone.evaluate(()=>navigator.clipboard.readText()),copied);
    assert.equal(await overlay(phone).isVisible(),false);
    assert.deepEqual(await phone.evaluate(()=>window.animations),[false]);
    if(process.env.MOBILE_SHOT&&width===390)await host(phone).screenshot({path:process.env.MOBILE_SHOT});
    await phone.goto(origin+'/denied');await setup(phone);
    await hit(phone,width,true);await when(phone,'unavailable');
    assert.equal(await out(phone).isVisible(),false);
    assert.deepEqual(await events(phone),[]);
    const pick=await manual(phone).boundingBox();
    assert.ok(pick.height>=44&&pick.width>=44);
    await phone.touchscreen.tap(pick.x+pick.width/2,pick.y+pick.height/2);
    assert.equal(await phone.evaluate(()=>getSelection().toString()),copied);
    await context.close();
  }
  console.log('PASS: native Clipboard API and actual Permissions-Policy denial with no false output, exact text snapshot and manual selection, direct 760px click and successful/denied 390/320px touch, keyboard/native focus, no synthetic copy or form submit, reduced motion, and physical stock appears only after confirmation.');
} finally {if(browser)await browser.close();await new Promise(ok=>server.close(ok));}
