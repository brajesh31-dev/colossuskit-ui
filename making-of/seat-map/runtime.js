(() => {
 const tag='kaiju-seat-map';if(customElements.get(tag))return;
 const I=__SEAT_ART__,M=__SEAT_PROJECTION__,keys=Object.keys(M);
 const motion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const split=v=>new Set(String(v??'').toUpperCase().split(/[\s,]+/).filter(x=>keys.includes(x)));
 class SeatMap extends HTMLElement{
  static formAssociated=true;static observedAttributes=['value','unavailable','max','disabled'];
  #shadow;#form;#picked=new Set();#options=new Map();#read;#focus='A1';#blocked=false;#move=null;#note='';#version=0;
  constructor(){
   super();this.#form=this.attachInternals();this.#shadow=this.attachShadow({mode:'open'});
   this.#shadow.innerHTML=`<style>
   :host{display:block;width:100%;max-width:760px;color:#1f1b17;font:15px system-ui,sans-serif;box-sizing:border-box}
   *{box-sizing:border-box}.frame{width:100%;aspect-ratio:1050/640;position:relative;isolation:isolate;overflow:hidden;background:#e4d9c7}
   .frame:after{content:"";inset:0;position:absolute;z-index:3;pointer-events:none;box-shadow:inset 0 0 10px 2px #f5f1e7aa}
   img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;user-select:none}
   .seat{position:absolute;transform:translate(-50%,-50%);width:14%;height:15%;min-width:42px;min-height:40px;border:0;background:none;display:grid;place-items:center;cursor:pointer;padding:0;touch-action:manipulation;}
   .seat::before{content:"";position:absolute;inset:6% 4%;border-radius:16% 16% 22% 22%;border:1px solid #30251b30;background:#413d3222;box-shadow:inset 1px 2px 3px #c9bfa728;}
   .seat span{position:relative;display:block;padding:.17em .3em;border:1px solid #211d17;border-radius:.18em;background:#f5ebd8;color:#181612;font:bold clamp(10px,2vw,15px)/1.1 ui-monospace,monospace;box-shadow:1px 2px #181612;}
   .seat[aria-pressed=true]::before{background:#c62919c2;border-color:#8c1c13;box-shadow:inset 0 2px 5px #f3b08b70,0 1px 7px #9e2113a0;}
   .seat[aria-pressed=true] span{color:#fff6de;background:#991e11;border-color:#511d14;}
   .seat[data-next=true]::before{transform:translateY(10%) scaleY(.84);background:#a4322240;border-color:#9d261b;}
   .seat[data-unavailable=true]{cursor:default;opacity:.73}.seat[data-unavailable=true]::before{background:repeating-linear-gradient(-44deg,#29272362 0 5px,#b8afa042 5px 10px)}.seat[data-unavailable=true] span{text-decoration:line-through}
   .seat:focus-visible{outline:2px solid #a72819;outline-offset:1px;border-radius:8px}
   .meta{margin:.40em 0 0;font:600 13px/1.4 system-ui;text-align:center;color:#50453a}.meta strong{color:#9d2116}
   :host([disabled]) .frame{opacity:.7}.row{display:contents}
   @media(prefers-reduced-motion:no-preference){.seat:before{transition:transform 140ms ease-out,background 170ms ease-out}}
   </style>
   <div class="frame" role="group" aria-label="Cinema seat plan"><img alt="" draggable="false" width="1050" height="640" src="${I}"></div><div class="meta" role="status" aria-live="polite"></div>`;
   const grid=this.#shadow.querySelector('.frame');this.#read=this.#shadow.querySelector('.meta');
   for(const k of keys){
    const b=document.createElement('button');b.type='button';b.className='seat';b.dataset.seat=k;
    b.style.left=M[k][0]+'%';b.style.top=M[k][1]+'%';const l=document.createElement('span');l.textContent=k;b.append(l);
    b.addEventListener('focus',()=>{this.#focus=k;this.#paint()});
    b.addEventListener('keydown',e=>this.#key(e,k));
    b.addEventListener('click',()=>this.#switch(k));grid.append(b);this.#options.set(k,b);
   }
  }
  connectedCallback(){this.#paint();}
  disconnectedCallback(){this.#abort();}
  get max(){const n=Number(this.getAttribute('max'));return this.hasAttribute('max')?Math.min(12,Math.max(1,Number.isFinite(n)?Math.floor(n):4)):4;}
  get value(){return keys.filter(k=>this.#picked.has(k)).join(',');}
  set value(x){this.#abort();this.#picked=this.#normalize(split(x));this.#note='';this.#paint();}
  get status(){return this.#picked.size+' of '+this.max+' selected';}
  get #disabled(){return this.#blocked||this.hasAttribute('disabled');}
  #normalize(values){
   const occupied=split(this.getAttribute('unavailable'));
   return new Set(keys.filter(k=>values.has(k)&&!occupied.has(k)).slice(0,this.max));
  }
  #abort(){this.#version++;if(this.#move){clearTimeout(this.#move.timer);this.#move=null;}}
  attributeChangedCallback(n,o,v){if(o===v||!this.#read)return;if(n==='value')this.value=v;else {this.#abort();this.#picked=this.#normalize(this.#picked);this.#paint();}}
  formDisabledCallback(v){this.#blocked=v;this.#abort();this.#paint();}
  formResetCallback(){this.value=this.getAttribute('value');}
  formStateRestoreCallback(v){this.value=v;}
  #paint(){
   const occupied=split(this.getAttribute('unavailable'));
   if(occupied.has(this.#focus))this.#focus=keys.find(k=>!occupied.has(k))||'';
   for(const [k,b] of this.#options){
    const x=occupied.has(k);
    b.tabIndex=k===this.#focus?0:-1;b.disabled=this.#disabled||x;b.dataset.unavailable=String(x);
    b.dataset.next=String(this.#move?.key===k);b.setAttribute('aria-label','Seat '+k+(x?', unavailable':''));b.setAttribute('aria-pressed',String(this.#picked.has(k)));
   }
   this.#read.textContent=this.#note||`${this.status} · ${this.value||'Choose a seat'}`;
   this.#form.setFormValue(this.value||null,this.value);
  }
  #switch(k){
   if(this.#disabled||this.#move||split(this.getAttribute('unavailable')).has(k))return;
   const next=new Set(this.#picked),previous=this.value;
   if(next.has(k))next.delete(k);else if(next.size>=this.max){this.#note='Limit of '+this.max+' seats. Release one to choose another.';this.#paint();return;}else next.add(k);
   const token=++this.#version;const commit=()=>{
    if(token!==this.#version||!this.isConnected)return;
    this.#move=null;this.#picked=next;this.#note='';this.#paint();
    const detail={value:this.value,previous,seats:keys.filter(k=>next.has(k))};
    this.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
    this.dispatchEvent(new CustomEvent('change',{bubbles:true,composed:true,detail}));
   };
   if(motion())commit();
   else{this.#move={key:k,timer:setTimeout(commit,148)};this.#paint();}
  }
  #key(e,k){
   if(e.key==='Escape'&&this.#move){e.preventDefault();this.#abort();this.#note='Seat not changed.';this.#paint();return;}
   const i=keys.indexOf(k);let diff={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[e.key],next;
   if(e.key==='Home') next=keys.find(a=>!this.#options.get(a).disabled);
   else if(e.key==='End')next=keys.findLast(a=>!this.#options.get(a).disabled);
   else if(diff){
    for(let t=1;t<=keys.length;t++){const x=keys[(i+diff*t+keys.length*5)%keys.length];if(!this.#options.get(x).disabled){next=x;break;}}
   }else return;
   e.preventDefault();if(next)this.#options.get(next).focus();
  }
 }
 customElements.define(tag,SeatMap);
})();
