import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_CORE||'playwright-core');
const fixture=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#eae5d9}form{width:min(760px,100%);margin:auto}fieldset{border:0;padding:0;margin:0;min-inline-size:0}</style><form><fieldset><kaiju-subtitle-frame name="caption"></kaiju-subtitle-frame></fieldset></form><button type="button">Outside control</button><script src="/subtitle-frame/subtitle-frame.js"></script>`;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/gallery-test'){res.setHeader('content-type','text/html; charset=utf-8');return res.end(fixture);}
  const known={'/subtitle-frame/index.html':'text/html','/subtitle-frame/subtitle-frame.js':'application/javascript'};
  if(!known[path]){res.statusCode=404;return res.end();}
  res.setHeader('content-type',known[path]+'; charset=utf-8');
  return res.end(await readFile(new URL('../..'+path,import.meta.url)));
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const origin='http://127.0.0.1:'+server.address().port;
const host=page=>page.locator('kaiju-subtitle-frame');
const editor=page=>page.getByRole('textbox',{name:'Caption text'});
const picture=page=>host(page).locator('.projected');
const establish=page=>page.evaluate(()=>{
  window.observed=[];window.submitCount=0;
  for(const type of ['input','change']) document.addEventListener(type,e=>{
    if(e.target.matches('kaiju-subtitle-frame'))window.observed.push([type,e.detail.value,e.detail.previous,e.detail.count,e.detail.limit]);
  });
  document.addEventListener('submit',e=>{window.submitCount++;e.preventDefault();});
});
const events=page=>page.evaluate(()=>window.observed);
const formData=page=>page.evaluate(()=>[...new FormData(document.querySelector('form')).entries()]);
const onArt=async(page,width,touch=false)=>{
  const stage=await host(page).locator('.stage').boundingBox(), target=await editor(page).boundingBox();
  assert.equal(stage.width,width);assert.equal((await host(page).boundingBox()).width,width);
  assert.ok(target.width>=44&&target.height>=44);
  const x=stage.x+.61*stage.width,y=stage.y+.77*stage.height;
  assert.ok(x>=target.x&&x<=target.x+target.width&&y>=target.y&&y<=target.y+target.height);
  if(touch)await page.touchscreen.tap(x,y);
  else await page.mouse.click(x,y);
  assert.equal(await editor(page).evaluate(e=>e.getRootNode().activeElement===e),true);
  assert.equal(await host(page).locator('.stage').getAttribute('data-active'),'');
};
const lampDelta=page=>host(page).evaluate(async component=>{
  const lamps=[...component.shadowRoot.querySelectorAll('img')];
  const c=document.createElement('canvas');c.width=900;c.height=550;
  const ctx=c.getContext('2d');
  const values=[];
  for(const img of lamps){
    await img.decode();ctx.drawImage(img,0,0);
    const {data}=ctx.getImageData(116,458,9,9);
    let sum=0;
    for(let i=0;i<data.length;i+=4)sum+=data[i]-data[i+1];
    values.push(sum/81);
  }
  return values[1]-values[0];
});
const multiline='Light < low & steady\nHold the shot.';
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox'],headless:true});
  const page=await browser.newPage({viewport:{width:1000,height:750}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/gallery-test');await establish(page);
  assert.deepEqual(await formData(page),[['caption','']]);
  assert.equal(await editor(page).getAttribute('maxlength'),'72');
  assert.equal(await picture(page).textContent(),'CAPTION WINDOW');
  assert.ok((await lampDelta(page))>12);
  if(process.env.REST_SHOT)await host(page).screenshot({path:process.env.REST_SHOT});
  await onArt(page,760);
  assert.equal(await editor(page).evaluate(e=>getComputedStyle(e).outlineWidth),'2px');
  await page.keyboard.type('Light < low & steady');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Hold the shot.');
  assert.equal(await editor(page).inputValue(),multiline);
  assert.equal(await picture(page).textContent(),multiline);
  assert.equal(await picture(page).locator('*').count(),0);
  assert.equal(await host(page).locator('.count').textContent(),multiline.length+' / 72');
  assert.deepEqual(await formData(page),[['caption',multiline]]);
  assert.deepEqual((await events(page)).at(-1),['input',multiline,multiline.slice(0,-1),multiline.length,72]);
  assert.equal(await page.evaluate(()=>window.submitCount),0);
  if(process.env.DESKTOP_SHOT)await host(page).screenshot({path:process.env.DESKTOP_SHOT,animations:'disabled'});
  await page.getByRole('button',{name:'Outside control'}).click();
  assert.deepEqual((await events(page)).at(-1),['change',multiline,'',multiline.length,72]);
  assert.equal(await host(page).locator('.stage').getAttribute('data-active'),null);
  const n=(await events(page)).length;
  const markup='<script>window.notExecuted=true</script>\r\n&';
  const normalized=markup.replace('\r\n','\n');
  await host(page).evaluate((e,s)=>{e.setAttribute('value','Restored\nCaption');e.value=s;},markup);
  assert.equal(await picture(page).textContent(),normalized);
  assert.equal(await page.evaluate(()=>window.notExecuted),undefined);
  assert.deepEqual(await formData(page),[['caption',normalized]]);
  await host(page).evaluate(e=>{e.value='x'.repeat(71)+'💡';});
  assert.equal(await editor(page).inputValue(),'x'.repeat(71));
  await host(page).evaluate(e=>{e.value='x'.repeat(80);});
  assert.equal((await editor(page).inputValue()).length,72);
  await page.evaluate(()=>document.querySelector('form').reset());
  assert.deepEqual(await formData(page),[['caption','Restored\nCaption']]);
  assert.equal(await picture(page).textContent(),'Restored\nCaption');
  await host(page).evaluate(e=>{e.readOnly=true;e.focus();});
  assert.equal(await editor(page).getAttribute('readonly'),'');
  assert.equal(await host(page).locator('.stage').getAttribute('data-active'),null);
  await page.keyboard.type('ignored');
  assert.equal(await editor(page).inputValue(),'Restored\nCaption');
  await host(page).evaluate(e=>{e.readOnly=false;});
  await page.locator('fieldset').evaluate(f=>{f.disabled=true;});
  assert.equal(await editor(page).isDisabled(),true);
  assert.deepEqual(await formData(page),[]);
  await page.locator('fieldset').evaluate(f=>{f.disabled=false;});
  assert.deepEqual(await formData(page),[['caption','Restored\nCaption']]);
  assert.equal((await events(page)).length,n);
  await host(page).evaluate(e=>{e.value='x'.repeat(71);e.focus();});
  await page.keyboard.press('End');
  await page.keyboard.type('XYZ');
  assert.equal(await editor(page).inputValue(),'x'.repeat(71)+'X');
  assert.equal(await host(page).locator('.count').textContent(),'72 / 72');
  assert.deepEqual(errors,[]);

  for(const width of [390,320]){
    const context=await browser.newContext({viewport:{width,height:690},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    const phone=await context.newPage();
    await phone.goto(origin+'/subtitle-frame/index.html?embed=1');await establish(phone);
    await onArt(phone,width,true);
    assert.equal(await host(phone).locator('.ready').evaluate(e=>getComputedStyle(e).transitionDuration),'0s');
    await phone.keyboard.press('ControlOrMeta+A');
    await phone.keyboard.type('Quiet now.');
    await phone.keyboard.press('Enter');
    await phone.keyboard.type('Roll again.');
    const phrase='Quiet now.\nRoll again.';
    assert.equal(await picture(phone).textContent(),phrase);
    assert.deepEqual(await formData(phone),[['caption',phrase]]);
    if(process.env.MOBILE_SHOT&&width===390)await host(phone).screenshot({path:process.env.MOBILE_SHOT});
    await context.close();
  }
  console.log('PASS: actual on-art focus at 760px and touch 390/320px, native multiline entry and native limit, literal escaped preview, exact FormData/count, one blur change, silent value/reset, readonly and disabled, reduced motion and physically rendered scarlet focus lamp.');
} finally {if(browser)await browser.close();await new Promise(ok=>server.close(ok));}
