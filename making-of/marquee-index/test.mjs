import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_CORE||'playwright-core');
const fixture=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#ebe6da}form{width:min(760px,100%);margin:auto}fieldset{padding:0;border:0;margin:0;min-inline-size:0}</style><form><fieldset><kaiju-marquee-index name="screening"></kaiju-marquee-index></fieldset></form><script src="/marquee-index/marquee-index.js"></script>`;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/gallery-test'){
    res.setHeader('content-type','text/html; charset=utf-8');return res.end(fixture);
  }
  const known={'/marquee-index/index.html':'text/html','/marquee-index/marquee-index.js':'application/javascript'};
  if(!known[path]){res.statusCode=404;return res.end();}
  res.setHeader('content-type',known[path]+'; charset=utf-8');
  return res.end(await readFile(new URL('../..'+path,import.meta.url)));
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const origin='http://127.0.0.1:'+server.address().port;
const names=['Fog at Bay 7','Midnight Molt','The Long Shadow'];
const ids=['fog-bay','midnight-molt','long-shadow'];
const host=page=>page.locator('kaiju-marquee-index');
const input=page=>page.getByRole('searchbox',{name:'Find a screening'});
const choice=(page,i)=>page.getByRole('button',{name:names[i],exact:true});
const setup=page=>page.evaluate(()=>{
  window.observed=[];window.previews=[];window.submitCount=0;
  for(const type of ['input','change']) document.addEventListener(type,e=>{
    if(e.target.matches('kaiju-marquee-index')) {
      window.observed.push([type,e.detail.value,e.detail.previous,e.detail.title]);
      window.previews.push(e.target.shadowRoot.querySelector('.before').hidden);
    }
  });
  document.addEventListener('submit',e=>{window.submitCount++;e.preventDefault();});
});
const events=page=>page.evaluate(()=>window.observed);
const formData=page=>page.evaluate(()=>[...new FormData(document.querySelector('form')).entries()]);
const pair=(i,old='')=>['input','change'].map(type=>[type,ids[i],old,names[i]]);
const hit=async(page,width,key,touch=false)=>{
  const stage=await host(page).locator('.stage').boundingBox();
  const target=await (key==='search'?input(page):choice(page,key)).boundingBox();
  assert.equal(stage.width,width);assert.equal((await host(page).boundingBox()).width,width);
  assert.ok(target.width>=44&&target.height>=44);
  const x=stage.x+.615*stage.width,y=stage.y+(key==='search' ? .335:[.48,.6175,.7573][key])*stage.height;
  assert.ok(x>=target.x&&x<=target.x+target.width&&y>=target.y&&y<=target.y+target.height);
  if(touch)await page.touchscreen.tap(x,y);
  else await page.mouse.click(x,y);
};
const redLamp=page=>host(page).locator('.art').evaluate(async img=>{
  await img.decode();
  const canvas=document.createElement('canvas');canvas.width=900;canvas.height=520;
  const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
  const data=ctx.getImageData(346,317,8,8).data;
  let r=0,g=0;
  for(let i=0;i<data.length;i+=4) {r+=data[i];g+=data[i+1];}
  return (r-g)/(data.length/4);
});
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox'],headless:true});
  const page=await browser.newPage({viewport:{width:1000,height:700}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/gallery-test');await setup(page);
  assert.deepEqual(await formData(page),[]);
  const idle=await redLamp(page);
  if(process.env.REST_SHOT)await page.screenshot({path:process.env.REST_SHOT});
  await hit(page,760,'search');
  await page.keyboard.type('molt NIGHT');
  assert.equal(await host(page).evaluate(e=>e.query),'molt NIGHT');
  assert.equal(await choice(page,0).count(),0);
  assert.equal(await choice(page,1).isVisible(),true);
  assert.equal(await choice(page,2).count(),0);
  assert.deepEqual(await events(page),[]);
  await hit(page,760,1);
  assert.deepEqual(await events(page),pair(1));
  assert.deepEqual(await formData(page),[['screening','midnight-molt']]);
  assert.equal(await choice(page,1).getAttribute('aria-pressed'),'true');
  assert.ok((await redLamp(page))>idle+30);
  assert.deepEqual(await page.evaluate(()=>window.previews),[false,false]);
  await host(page).locator('.before').waitFor({state:'hidden'});
  if(process.env.DESKTOP_SHOT)await page.screenshot({path:process.env.DESKTOP_SHOT});
  await hit(page,760,1);
  assert.deepEqual(await events(page),pair(1));

  await input(page).fill('not showing');
  assert.equal(await host(page).locator('.empty').isVisible(),true);
  assert.deepEqual(await formData(page),[['screening','midnight-molt']]);
  await input(page).fill('shadow');
  await page.keyboard.press('ArrowDown');
  assert.equal(await choice(page,2).evaluate(e=>e.getRootNode().activeElement===e),true);
  await page.keyboard.press('Enter');
  assert.deepEqual((await events(page)).slice(-2),pair(2,'midnight-molt'));
  assert.deepEqual(await formData(page),[['screening','long-shadow']]);
  await page.keyboard.press('Escape');
  assert.equal(await input(page).evaluate(e=>e.getRootNode().activeElement===e),true);
  await input(page).fill('fog');
  await page.keyboard.press('Enter');
  assert.deepEqual((await events(page)).slice(-2),pair(0,'long-shadow'));
  assert.equal(await page.evaluate(()=>window.submitCount),0);

  await host(page).evaluate(e=>{e.setAttribute('value','long-shadow');e.value='fog-bay';});
  assert.deepEqual(await formData(page),[['screening','fog-bay']]);
  await page.evaluate(()=>document.querySelector('form').reset());
  assert.equal(await host(page).evaluate(e=>e.query),'');
  assert.deepEqual(await formData(page),[['screening','long-shadow']]);
  assert.equal((await events(page)).length,6);
  await page.locator('fieldset').evaluate(e=>{e.disabled=true;});
  assert.equal(await input(page).isDisabled(),true);
  assert.deepEqual(await formData(page),[]);
  await page.locator('fieldset').evaluate(e=>{e.disabled=false;});
  assert.deepEqual(await formData(page),[['screening','long-shadow']]);
  assert.deepEqual(errors,[]);

  for(const width of [390,320]){
    const context=await browser.newContext({viewport:{width,height:680},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    const phone=await context.newPage();
    await phone.goto(origin+'/marquee-index/index.html?embed=1');await setup(phone);
    await hit(phone,width,'search',true);
    assert.equal(await input(phone).evaluate(e=>e.getRootNode().activeElement===e),true);
    await phone.keyboard.type('long');
    assert.equal(await choice(phone,0).count(),0);
    await hit(phone,width,2,true);
    assert.deepEqual(await events(phone),pair(2));
    assert.deepEqual(await formData(phone),[['screening','long-shadow']]);
    assert.deepEqual(await phone.evaluate(()=>window.previews),[true,true]);
    if(process.env.MOBILE_SHOT&&width===390)await phone.screenshot({path:process.env.MOBILE_SHOT});
    await input(phone).fill('');
    await hit(phone,width,0,true);
    assert.deepEqual((await events(phone)).slice(-2),pair(0,'long-shadow'));
    await context.close();
  }
  console.log('PASS: real search edits and filtering, direct on-art desktop 760px and touch at 390/320px, exact screening IDs and FormData, keyboard selection/focus, silent property/reset, disabled behavior, reduced-motion pass, and further visible scarlet lamp spill verified in the selected render.');
} finally {if(browser)await browser.close();await new Promise(ok=>server.close(ok));}
