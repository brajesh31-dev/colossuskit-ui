(() => {
 const tag='kaiju-billboard-calendar';if(customElements.get(tag))return;
 const art=__CAL_ART__, coords=__CAL_POINTS__,day=86400000;
 const iso=d=>d.toISOString().slice(0,10);
 const from=v=>{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(v??'')))return null;
  const [y,m,k]=v.split('-').map(Number),d=new Date(0);if(y<1900||y>2199)return null;
  d.setUTCFullYear(y,m-1,k);d.setUTCHours(0,0,0,0);
  return iso(d)===v?d:null;
 };
 const add=(d,n)=>new Date(+d+n*day);
 const monday=d=>add(d,-((d.getUTCDay()+6)%7));
 const days=['MON','TUE','WED','THU','FRI','SAT','SUN'];
 const long=new Intl.DateTimeFormat('en-US',{weekday:'long',timeZone:'UTC',month:'long',day:'numeric',year:'numeric'});
 const short=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
 class Calendar extends HTMLElement {
  static formAssociated=true;
  static observedAttributes=['week','value','unavailable','disabled'];
  #form;#sh;#buttons=[];#start;#value='';#focus=0;#oldDisabled=false;#read;#dates;#prev;#next;
  constructor(){
   super();this.#form=this.attachInternals();this.#sh=this.attachShadow({mode:'open'});
   const point=p=>'--x:'+p[0]+'%;--y:'+p[1]+'%';
   this.#sh.innerHTML=`<style>
   :host{display:block;width:100%;max-width:760px;color:#171614;box-sizing:border-box;font:15px system-ui,sans-serif}*{box-sizing:border-box}
   .case{width:100%;aspect-ratio:1060/580;position:relative;isolation:isolate;overflow:hidden;background:#e8ddc9}
   .case:after{content:"";inset:0;position:absolute;z-index:5;pointer-events:none;box-shadow:inset 0 0 10px 2px #f5f1e7a8}
   img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;user-select:none}
   button{appearance:none;border:0;background:none;cursor:pointer;padding:0;touch-action:manipulation;position:absolute;transform:translate(-50%,-50%);left:var(--x);top:var(--y);min-height:44px;min-width:44px;color:#1c1815}
   button:focus-visible{outline:3px solid #92251b;outline-offset:2px}.day{width:11.3%;height:24%;border-radius:9%}
   .day>span{display:flex;position:absolute;inset:6% 5%;align-items:center;justify-content:center;flex-direction:column;gap:2%;transform-origin:top;border-radius:8%;font-family:system-ui,sans-serif;line-height:1;box-shadow:inset 0 0 3px #4b39293c;pointer-events:none}
   .day small{font-size:clamp(8px,1.42vw,12px);font-weight:850;letter-spacing:.06em}.day b{font-size:clamp(14px,3.2vw,27px);font-weight:900}.day[aria-pressed=true]>span{background:#9e2418;color:#fff3dc;box-shadow:inset 0 2px 4px #41170d75;transform:rotateX(-13deg) translateY(3%)}
   .day:disabled{cursor:default;opacity:.55}.day:disabled b{text-decoration:line-through}.nav{height:14%;width:12%;font:900 clamp(11px,2.5vw,21px)/1 system-ui;color:#fffaf0;text-shadow:0 1px 2px #381e1a}.nav:disabled{opacity:.45;cursor:default}
   .week{position:absolute;left:var(--x);top:var(--y);transform:translate(-50%,-50%);text-align:center;white-space:nowrap;font:700 clamp(8px,1.7vw,14px)/1.1 ui-monospace,monospace;pointer-events:none}
   .status{text-align:center;margin:.44em 0 0;color:#4c4437;font-weight:640;font-size:13px}
   @media(prefers-reduced-motion:no-preference){.day>span{transition:transform 190ms cubic-bezier(.19,.67,.26,1.45),background 120ms}}
   </style><div class="case">
   <img aria-hidden="true" draggable="false" alt="" width="1060" height="580" src="${art}">
   <div class="dates" role="group" aria-label="Screening dates"></div>
   <button class="nav prev" aria-label="Previous week" style="${point(coords.prev)}" type="button">‹</button>
   <button class="nav next" aria-label="Next week" style="${point(coords.next)}" type="button">›</button>
   <output class="week" style="${point(coords.week)}"></output></div>
   <p class="status" aria-live="polite"></p>`;
   this.#dates=this.#sh.querySelector('.dates');this.#prev=this.#sh.querySelector('.prev');this.#next=this.#sh.querySelector('.next');this.#read=this.#sh.querySelector('.status');
   for(let i=0;i<7;i++){
    const b=document.createElement('button');b.type='button';b.className='day';b.style.cssText=point(coords.cells[i]);
    b.innerHTML='<span><small>'+days[i]+'</small><b></b></span>';
    b.addEventListener('focus',()=>{this.#focus=i;this.#paint()});
    b.addEventListener('keydown',e=>this.#key(e,i));
    b.addEventListener('click',()=>this.#commit(i));
    this.#dates.append(b);this.#buttons.push(b);
   }
   this.#prev.addEventListener('click',()=>this.#browse(-1));
   this.#next.addEventListener('click',()=>this.#browse(1));
   this.#start=this.#defaultWeek();
  }
  connectedCallback(){this.#paint();}
  #defaultWeek(){return monday(from(this.getAttribute('week'))||from(this.getAttribute('value'))||new Date());}
  get #blocked(){return this.#oldDisabled||this.hasAttribute('disabled');}
  get #blackout(){return new Set((this.getAttribute('unavailable')??'').split(/[\s,]+/).filter(x=>from(x)));}
  get value(){return this.#value;}
  set value(v){
   const d=from(v);this.#value=d&&!this.#blackout.has(iso(d))?iso(d):'';
   if(this.#value){this.#start=monday(d);this.#focus=(d.getUTCDay()+6)%7;}
   this.#paint();
  }
  get week(){return iso(this.#start);}
  get status(){return this.#value?long.format(from(this.#value)):'No screening day selected';}
  attributeChangedCallback(n,o,v){
   if(o===v||!this.#buttons.length)return;
   if(n==='value')this.value=v;
   else if(n==='week'){this.#start=this.#defaultWeek();this.#focus=0;this.#paint();}
   else{if(this.#blackout.has(this.#value))this.#value='';this.#paint();}
  }
  formDisabledCallback(v){this.#oldDisabled=v;this.#paint();}
  formResetCallback(){this.#start=this.#defaultWeek();this.value=this.getAttribute('value');}
  formStateRestoreCallback(v){this.value=v;}
  #browse(n){
   if(this.#blocked)return;
   const d=add(this.#start,7*n);
   if(!from(iso(d))||!from(iso(add(d,6))))return;
   this.#start=d;this.#paint();
  }
  #paint(){
   const blocked=this.#blocked, blackout=this.#blackout;
   const enabled=this.#buttons.map((b,i)=>!blackout.has(iso(add(this.#start,i))));
   if(!enabled[this.#focus])this.#focus=enabled.indexOf(true);
   for(const [i,b] of this.#buttons.entries()){
    const d=add(this.#start,i),k=iso(d);
    b.disabled=blocked||!enabled[i];b.tabIndex=i===this.#focus?0:-1;b.dataset.date=k;
    b.setAttribute('aria-pressed',String(k===this.#value));b.setAttribute('aria-label',long.format(d)+(enabled[i]?'':', unavailable'));
    b.querySelector('b').textContent=String(d.getUTCDate()).padStart(2,'0');
   }
   this.#prev.disabled=blocked||!from(iso(add(this.#start,-7)));
   this.#next.disabled=blocked||!from(iso(add(this.#start,13)));
   this.#sh.querySelector('.week').textContent=short.format(this.#start);
   this.#read.textContent=this.status+' · Week of '+short.format(this.#start);
   this.#form.setFormValue(this.#value||null,this.#value||null);
  }
  #commit(i){
   if(this.#buttons[i].disabled)return;
   const v=iso(add(this.#start,i)),previous=this.#value;
   if(v===previous)return;
   this.#value=v;this.#focus=i;this.#paint();
   this.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
   this.dispatchEvent(new CustomEvent('change',{detail:{value:v,previous},bubbles:true,composed:true}));
  }
  #key(e,i){
   const n={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
   if(e.key==='PageDown'||e.key==='PageUp'){e.preventDefault();this.#browse(e.key==='PageUp'?-1:1);this.#buttons[this.#focus]?.focus();return;}
   let j;
   if(e.key==='Home')j=this.#buttons.findIndex(b=>!b.disabled);
   else if(e.key==='End')j=this.#buttons.findLastIndex(b=>!b.disabled);
   else if(n){for(let k=1;k<=7;k++){const at=(i+n*k+7)%7;if(!this.#buttons[at].disabled){j=at;break;}}}
   else return;
   e.preventDefault();if(j>=0)this.#buttons[j].focus();
  }
 }
 customElements.define(tag,Calendar);
})();
