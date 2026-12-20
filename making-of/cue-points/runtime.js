(() => {
 const tag='kaiju-cue-points';if(customElements.get(tag))return;
 const art=__CUE_ART__,P=__CUE_ANCHORS__,parse=v=>String(v??'').split(/[\s,]+/).filter(s=>/^\d+$/.test(s)).map(Number);
 const clamp=n=>Math.min(30,Math.max(0,Math.round(Number(n)||0)));
 class CuePoints extends HTMLElement{
  static formAssociated=true;static observedAttributes=['value','max','disabled'];
  #root;#internals;#range;#add;#drop;#markers;#read;#cuebar;#pos=0;#list=[];#field=false;#pending=0;
  constructor(){
   super();this.#internals=this.attachInternals();this.#root=this.attachShadow({mode:'open'});
   const pos=k=>'--x:'+P[k][0]+'%;--y:'+P[k][1]+'%';
   const width=P.right[0]-P.left[0],rail=pos('left')+';--w:'+width+'%';
   this.#root.innerHTML=`<style>
   :host{display:block;width:100%;max-width:760px;box-sizing:border-box;color:#211a15;font:15px system-ui,sans-serif}*{box-sizing:border-box}
   .plate{position:relative;width:100%;aspect-ratio:1060/610;overflow:hidden;isolation:isolate;background:#efe4d1}
   .plate:after{content:"";position:absolute;inset:0;z-index:7;pointer-events:none;box-shadow:inset 0 0 12px 2px #f5f1e7a6}
   img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;user-select:none}
   .rail{position:absolute;left:var(--x);top:var(--y);width:var(--w);height:48px;translate:0 -50%;z-index:2}
   .rail input{appearance:none;margin:0;width:100%;height:100%;background:none;cursor:ew-resize;touch-action:pan-y}
   .rail input::-webkit-slider-thumb{appearance:none;width:14px;height:36px;background:#b82417;border:1px solid #4f2218;border-radius:4px;box-shadow:2px 2px 3px #37251c90}
   .rail input::-moz-range-thumb{width:13px;height:34px;background:#b82417;border:1px solid #4f2218;border-radius:4px;box-shadow:2px 2px 3px #37251c90}
   .marks{position:absolute;inset:0;pointer-events:none}.marks i{position:absolute;left:calc(7px + (100% - 14px) * var(--portion));top:18%;translate:-50% 0;width:9px;height:11px;background:#981f14;clip-path:polygon(0 0,100% 0,50% 100%)}
   .tap{position:absolute;left:var(--x);top:var(--y);translate:-50% -50%;appearance:none;min-width:44px;min-height:44px;width:17%;height:16%;border:0;background:none;padding:0;cursor:pointer;color:#241714;font:italic 850 clamp(9px,1.8vw,16px)/1 system-ui;touch-action:manipulation}
   .tap strong{padding:.36em .45em;background:#a72518;color:#fff4dd;white-space:nowrap;border:1px solid #e97955;box-shadow:1px 2px #43231b}
   .tap:disabled,input:disabled{cursor:default;opacity:.60}:is(.tap,input,.cuebar button):focus-visible{outline:2px solid #9a261a;outline-offset:2px}
   .meta{margin:.48em 0 0;text-align:center;color:#584c3e;font:650 13px/1.3 system-ui}.cuebar{display:flex;gap:5px;justify-content:center;flex-wrap:wrap;padding:.30em 0 0}.cuebar button{background:#f8eedb;padding:.42em .56em;border:1px solid #514433;color:#211a15;font:700 12px system-ui;min-height:32px;cursor:pointer}
   @media(prefers-reduced-motion:no-preference){.tap[data-press=true] strong{position:relative;top:2px}.marks i{animation:crease .2s ease-out}@keyframes crease{0%{transform:scaleY(.2)}100%{transform:scaleY(1)}}}
   </style>
   <div class="plate"><img alt="" width="1060" height="610" src="${art}">
   <div class="rail" style="${rail}"><div class="marks" aria-hidden="true"></div><input type="range" min="0" max="30" step="1" value="0" aria-label="Cue playhead"></div>
   <button class="tap add" type="button" aria-label="Mark cue" style="${pos('add')}"><strong>Mark cue</strong></button>
   <button class="tap remove" type="button" aria-label="Remove cue at playhead" style="${pos('remove')}"></button></div>
   <p class="meta" role="status" aria-live="polite"></p><div class="cuebar" aria-label="Recorded cue marks"></div>`;
   this.#range=this.#root.querySelector('input');this.#add=this.#root.querySelector('.add');this.#drop=this.#root.querySelector('.remove');this.#markers=this.#root.querySelector('.marks');this.#read=this.#root.querySelector('.meta');this.#cuebar=this.#root.querySelector('.cuebar');
   for(const name of ['input','change'])this.#range.addEventListener(name,e=>{e.stopPropagation();this.playhead=e.target.value;if(name==='change')this.dispatchEvent(new CustomEvent('seek',{detail:{seconds:this.playhead},bubbles:true,composed:true}));});
   this.#add.addEventListener('click',()=>this.#update(true));this.#drop.addEventListener('click',()=>this.#update(false));
   this.#root.addEventListener('keydown',e=>{if(e.key==='Escape'&&this.#pending){e.preventDefault();this.#cancel();this.#paint();}});
  }
  connectedCallback(){this.#paint();}
  disconnectedCallback(){this.#cancel();}
  get max(){const v=Number(this.getAttribute('max'));return this.hasAttribute('max')&&Number.isFinite(v)?Math.max(1,Math.min(9,Math.floor(v))):5;}
  get value(){return this.#list.join(',');}
  set value(v){this.#cancel();this.#list=this.#normalized(Array.isArray(v)?v.map(Number):parse(v));this.#paint();}
  get playhead(){return this.#pos;}
  set playhead(v){this.#cancel();this.#pos=clamp(v);this.#paint();}
  get status(){return this.#list.length+' of '+this.max+' marks';}
  get #disabled(){return this.#field||this.hasAttribute('disabled');}
  #normalized(v){return [...new Set(v.filter(x=>Number.isInteger(x)&&x>=0&&x<=30))].sort((a,b)=>a-b).slice(0,this.max);}
  #cancel(){clearTimeout(this.#pending);this.#pending=0;}
  attributeChangedCallback(n,o,v){if(o===v||!this.#range)return;if(n==='value')this.value=v;else{this.#cancel();this.#list=this.#normalized(this.#list);this.#paint();}}
  formDisabledCallback(v){this.#field=v;this.#cancel();this.#paint();}
  formStateRestoreCallback(v){this.value=v;}
  formResetCallback(){this.#pos=0;this.value=this.getAttribute('value');}
  #paint(){
   const d=this.#disabled;this.#range.value=String(this.#pos);this.#range.disabled=d;this.#range.setAttribute('aria-valuetext',this.#pos+' seconds');
   this.#add.disabled=d||this.#list.includes(this.#pos)||this.#list.length>=this.max;
   this.#add.dataset.press=String(!!this.#pending);
   this.#drop.disabled=d||!this.#list.includes(this.#pos);
   this.#read.textContent='Playhead '+this.#pos+' s · '+this.status+(this.value?' · '+this.value+' s':'');
   this.#markers.replaceChildren(...this.#list.map(x=>{const el=document.createElement('i');el.style.setProperty('--portion',String(x/30));return el;}));
   if(this.#cuebar.dataset.value!==this.value||this.#cuebar.dataset.disabled!==String(d)){
    this.#cuebar.dataset.value=this.value;this.#cuebar.dataset.disabled=String(d);
    this.#cuebar.replaceChildren(...this.#list.map(x=>{const k=document.createElement('button');k.type='button';k.textContent=x+' s';k.setAttribute('aria-label','Jump to cue at '+x+' seconds');k.disabled=d;k.addEventListener('click',()=>{this.playhead=x;this.#range.focus({preventScroll:true});});return k;}));
   }
   this.#internals.setFormValue(this.value||null,this.value||null);
  }
  #update(on){
   if(this.#disabled||this.#pending)return;
   const time=this.#pos,previous=this.value;
   const next=this.#normalized(on?[...this.#list,time]:this.#list.filter(x=>x!==time));
   if(next.join(',')===previous)return;
   const hit=()=>{
    this.#pending=0;this.#list=next;this.#paint();
    this.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
    this.dispatchEvent(new CustomEvent('change',{detail:{value:this.value,previous,seconds:time,operation:on?'add':'remove'},bubbles:true,composed:true}));
   };
   if(matchMedia('(prefers-reduced-motion:reduce)').matches||!on)hit();
   else{this.#pending=setTimeout(hit,135);this.#paint();}
  }
 }
 customElements.define(tag,CuePoints);
})();
