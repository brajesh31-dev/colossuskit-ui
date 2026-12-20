import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_CORE||'playwright-core');
const fixture=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#eae5d9}form{width:min(760px,100%);margin:auto}fieldset{border:0;padding:0;margin:0;min-inline-size:0}</style><form><fieldset><kaiju-lens-loupe name="inspection"></kaiju-lens-loupe></fieldset></form><script src="/lens-loupe/lens-loupe.js"></script>`;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/gallery-test'){res.setHeader('content-type','text/html; charset=utf-8');return res.end(fixture);}
  const known={'/lens-loupe/index.html':'text/html','/lens-loupe/lens-loupe.js':'application/javascript'};
  if(!known[path]){res.statusCode=404;return res.end();}
  res.setHeader('content-type',known[path]+'; charset=utf-8');
  return res.end(await readFile(new URL('../..'+path,import.meta.url)));
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const origin='http://127.0.0.1:'+server.address().port;
const host=page=>page.locator('kaiju-lens-loupe');
const drag=page=>page.getByRole('button',{name:'Move lens',exact:true});
const zoom= (page,plus)=>page.getByRole('button',{name:plus?'Zoom in':'Zoom out',exact:true});
const value=page=>host(page).evaluate(e=>e.value);
const view=page=>host(page).locator('.readout');
const data=page=>page.evaluate(()=>[...new FormData(document.querySelector('form')).entries()]);
const positions=page=>page.evaluate(()=>window.edits);
const events=(previous,current,source)=>['input','change'].map(type=>[type,previous,current,source]);
const register=page=>page.evaluate(()=>{
  window.edits=[];window.submitCount=0;
  for(const type of ['input','change'])document.addEventListener(type,e=>{
    if(e.target.matches('kaiju-lens-loupe'))window.edits.push([type,e.detail.previous,e.detail.value,e.detail.source]);
  });
  document.addEventListener('submit',e=>{window.submitCount++;e.preventDefault();});
});
const getPoint=async(page,width,handle=false)=>{
  const art=await host(page).locator('.stage').boundingBox();
  const hit=await drag(page).boundingBox();
  const rim=await host(page).locator('.device').boundingBox();
  const current=await value(page);
  assert.equal(art.width,width);assert.equal((await host(page).boundingBox()).width,width);
  assert.ok(hit.width>=44&&hit.height>=44);
  const x=handle?rim.x+rim.width*.713:art.x+current.x/100*art.width;
  const y=handle?rim.y+rim.height*.621:art.y+current.y/100*art.height;
  assert.ok(x>=hit.x&&x<=hit.x+hit.width&&y>=hit.y&&y<=hit.y+hit.height);
  return {x,y,art};
};
const opticCoordinates=async(page,n)=>{
  const actual=await host(page).evaluate(e=>{
    const get=s=>e.shadowRoot.querySelector(s);
    const [stage,glass,optic,contact]=['.stage','.glass','.optics','.contact'].map(get);
    return {
      width:stage.clientWidth,height:stage.clientHeight,w:glass.clientWidth,h:glass.clientHeight,
      x:parseFloat(optic.style.left),y:parseFloat(optic.style.top),
      projected:parseFloat(optic.style.width),shown:optic.src===contact.src,
      mask:getComputedStyle(glass).borderTopLeftRadius
    };
  });
  assert.equal(actual.shown,true);
  assert.equal(actual.mask,'50%');
  assert.ok(Math.abs(actual.x-(actual.w/2-n.x/100*actual.width*n.zoom))<1);
  assert.ok(Math.abs(actual.y-(actual.h/2-n.y/100*actual.height*n.zoom))<1);
  assert.equal(actual.projected,actual.width*n.zoom);
};
const home={x:49,y:50,zoom:2};
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox'],headless:true});
  const page=await browser.newPage({viewport:{width:1000,height:720}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/gallery-test');await register(page);
  assert.deepEqual(await value(page),home);
  assert.deepEqual(await data(page),[['inspection','49,50,2']]);
  assert.deepEqual(await positions(page),[]);
  await opticCoordinates(page,home);
  const glass=await host(page).locator('.device').evaluate(async img=>{
    await img.decode();const c=document.createElement('canvas');c.width=512;c.height=512;
    const x=c.getContext('2d');x.drawImage(img,0,0);
    return [x.getImageData(220,172,1,1).data[3],x.getImageData(220,49,1,1).data[3]];
  });
  assert.deepEqual(glass,[0,255]);
  if(process.env.REST_SHOT)await host(page).screenshot({path:process.env.REST_SHOT});

  let p=await getPoint(page,760);
  await page.mouse.move(p.x,p.y);await page.mouse.down();
  await page.mouse.move(p.x+p.art.width*.18,p.y-p.art.height*.05,{steps:12});
  const preview=await view(page).textContent();
  assert.notEqual(preview,'X 49% · Y 50%');
  assert.deepEqual(await value(page),home);
  assert.deepEqual(await positions(page),[]);
  assert.deepEqual(await data(page),[['inspection','49,50,2']]);
  await page.mouse.up();
  const first=await value(page);
  assert.ok(Math.abs(first.x-67)<.4&&Math.abs(first.y-45)<.4&&first.zoom===2);
  assert.deepEqual(await positions(page),events(home,first,'pointer'));
  assert.deepEqual(await data(page),[['inspection',`${first.x},${first.y},2`]]);
  await opticCoordinates(page,first);
  if(process.env.DESKTOP_SHOT)await host(page).screenshot({path:process.env.DESKTOP_SHOT});

  p=await getPoint(page,760,true);
  await page.mouse.move(p.x,p.y);await page.mouse.down();
  await page.mouse.move(p.x-50,p.y+25,{steps:5});
  assert.notEqual(await view(page).textContent(),preview);
  await page.keyboard.press('Escape');await page.mouse.up();
  assert.equal(await view(page).textContent(),preview);
  assert.deepEqual(await positions(page),events(home,first,'pointer'));

  p=await getPoint(page,760,true);
  await page.mouse.move(p.x,p.y);await page.mouse.down();
  await page.mouse.move(999,710,{steps:8});await page.mouse.up();
  const far={x:75,y:69,zoom:2};
  assert.deepEqual(await value(page),far);
  assert.deepEqual((await positions(page)).slice(-2),events(first,far,'pointer'));

  await drag(page).focus();await page.keyboard.press('Shift+ArrowLeft');
  assert.deepEqual(await value(page),{x:65,y:69,zoom:2});
  await page.keyboard.press('ArrowUp');
  assert.deepEqual(await value(page),{x:65,y:66,zoom:2});
  await page.keyboard.press('=');
  assert.deepEqual(await value(page),{x:65,y:66,zoom:2.5});
  await page.keyboard.press('Home');
  assert.deepEqual(await value(page),{x:49,y:50,zoom:2.5});
  const a=await value(page);await zoom(page,true).click();
  assert.deepEqual((await positions(page)).slice(-2),events(a,{x:49,y:50,zoom:3},'zoom'));
  await zoom(page,true).click();assert.equal(await zoom(page,true).isDisabled(),true);
  assert.equal(await page.evaluate(()=>window.submitCount),0);

  const count=(await positions(page)).length;
  await host(page).evaluate(e=>{e.setAttribute('value','44,47,2');e.value={x:-5,y:100,zoom:8};});
  assert.deepEqual(await value(page),{x:25,y:69,zoom:3.5});
  assert.deepEqual(await data(page),[['inspection','25,69,3.5']]);
  await page.evaluate(()=>document.querySelector('form').reset());
  assert.deepEqual(await value(page),{x:44,y:47,zoom:2});
  assert.deepEqual(await data(page),[['inspection','44,47,2']]);
  await page.locator('fieldset').evaluate(f=>{f.disabled=true;});
  assert.equal(await drag(page).isDisabled(),true);
  assert.deepEqual(await data(page),[]);
  await page.locator('fieldset').evaluate(f=>{f.disabled=false;});
  assert.equal(await drag(page).isDisabled(),false);
  assert.equal((await positions(page)).length,count);
  assert.deepEqual(errors,[]);

  for(const width of [390,320]){
    const context=await browser.newContext({viewport:{width,height:690},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    const phone=await context.newPage();
    await phone.goto(origin+'/lens-loupe/index.html?embed=1');await register(phone);
    const cdp=await context.newCDPSession(phone);
    const q=await getPoint(phone,width,width===320);
    const step=(phase,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:phase,touchPoints:phase==='touchEnd'||phase==='touchCancel'?[]:[{x,y,id:1}]});
    await step('touchStart',q.x,q.y);
    for(let i=1;i<=6;i++)await step('touchMove',q.x+q.art.width*.14*i/6,q.y-q.art.height*.04*i/6);
    assert.deepEqual(await value(phone),home);
    await step('touchEnd');
    const actual=await value(phone);
    assert.ok(Math.abs(actual.x-63)<.5&&Math.abs(actual.y-46)<.5);
    assert.deepEqual(await positions(phone),events(home,actual,'pointer'));
    assert.deepEqual(await data(phone),[['inspection',`${actual.x},${actual.y},2`]]);
    assert.equal(await phone.evaluate(()=>scrollY),0);
    await opticCoordinates(phone,actual);
    if(process.env.MOBILE_SHOT&&width===390)await host(phone).screenshot({path:process.env.MOBILE_SHOT});
    const w=await getPoint(phone,width,true);
    await step('touchStart',w.x,w.y);
    await step('touchMove',w.x-22,w.y+22);
    await step('touchCancel');
    assert.deepEqual(await value(phone),actual);
    assert.equal((await positions(phone)).length,2);
    assert.equal(await host(phone).locator('.magnifier').evaluate(e=>e.getAnimations().length),0);
    await context.close();
  }
  console.log('PASS: registered single-image circular enlargement, actual transparent Blender lens, direct 760px glass/handle drag, 390/320px native touch, clamped positions, release-only events and FormData, Escape/touch cancellation, arrows and zoom, reset/disabled and reduced-motion behavior.');
} finally {if(browser)await browser.close();await new Promise(ok=>server.close(ok));}
