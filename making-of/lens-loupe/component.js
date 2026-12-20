(() => {
  'use strict';
  const tag='kaiju-lens-loupe';
  if(customElements.get(tag))return;
  const art=/* ARTWORK */ null;
  const home=Object.freeze({x:49,y:50,zoom:2});
  const limits={x:[25,75],y:[29,69],zoom:[1.5,3.5]};
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const number=(n,otherwise)=>n!==null&&n!==undefined&&n!==''&&Number.isFinite(Number(n))?Number(n):otherwise;
  function normalize(raw){
    if(typeof raw==='string'){
      const [x,y,zoom]=raw.split(',').map(p=>p.trim());raw={x,y,zoom};
    }
    return {
      x:Math.round(clamp(number(raw?.x,home.x),...limits.x)*10)/10,
      y:Math.round(clamp(number(raw?.y,home.y),...limits.y)*10)/10,
      zoom:Math.round(clamp(number(raw?.zoom,home.zoom),...limits.zoom)*2)/2
    };
  }
  const serialize=v=>`${v.x},${v.y},${v.zoom}`;
  const equal=(a,b)=>a.x===b.x&&a.y===b.y&&a.zoom===b.zoom;
  class LensLoupe extends HTMLElement {
    static formAssociated=true;
    static observedAttributes=['value','disabled'];
    #internals;
    #r;
    #value={...home};
    #drag=null;
    #disabledByForm=false;
    #observer;
    constructor(){
      super();
      this.#internals=this.attachInternals();
      const root=this.attachShadow({mode:'open'});
      root.innerHTML=`
      <style>
        :host{display:block;width:100%;container-type:inline-size;background:#ebe6da;color:#242017;font:1rem system-ui,sans-serif}
        *{box-sizing:border-box}
        .stage{position:relative;isolation:isolate;aspect-ratio:900/550;overflow:hidden;background:#c7bcaa}
        .contact{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;user-select:none}
        .magnifier{position:absolute;width:clamp(144px,32cqw,247px);aspect-ratio:1;transform:translate(-42.89%,-33.56%);pointer-events:none}
        .glass{position:absolute;left:21%;top:11.67%;width:43.78%;height:43.78%;overflow:hidden;border-radius:50%;background:#66645a;box-shadow:inset 0 0 8px #211d18}
        .optics{position:absolute;display:block;max-width:none;pointer-events:none;user-select:none}
        .glass::after{content:'';position:absolute;inset:0;border-radius:inherit;background:linear-gradient(142deg,#fff5d513,transparent 40%,#12110e12);box-shadow:inset 0 0 5px #15120e7b;pointer-events:none}
        .device{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;user-select:none;filter:drop-shadow(0 4px 5px #211a145c)}
        .drag{position:absolute;left:15.5%;top:6.4%;width:72%;height:75%;margin:0;padding:0;border:0;background:transparent;cursor:grab;pointer-events:auto;touch-action:none;outline:none;-webkit-tap-highlight-color:transparent}
        .drag:active{cursor:grabbing}
        .drag:disabled{cursor:default}
        .drag:focus-visible::before{content:'';position:absolute;left:1%;top:1%;width:72%;height:69%;border:2px solid #fff2d1;border-radius:50%;box-shadow:0 0 0 1px #3f3328;pointer-events:none}
        .toolbar{display:flex;align-items:center;justify-content:space-between;gap:.45em;background:#e6decd;padding:.32em .65em;font-size:.84rem}
        .readout{font:700 clamp(.70rem,2.15cqw,.92rem)/1.2 ui-monospace,Consolas,monospace;white-space:nowrap;font-variant-numeric:tabular-nums}
        .zoom{display:flex;align-items:center;gap:.42em;white-space:nowrap}
        .zoom button{min-width:44px;min-height:44px;margin:0;padding:0;color:#201a11;background:#f3ead8;border:1px solid #716252;border-radius:2px;font:bold 1.13rem system-ui,sans-serif;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
        .zoom button:disabled{opacity:.5;cursor:default}
        .zoom button:focus-visible{outline:2px solid #37291e;outline-offset:2px}
        .amount{min-width:2.25em;text-align:center;font-weight:750}
        .hint{margin:0;padding:.46em .68em;background:#eee7d8;text-align:center;color:#403124;font-size:.81rem;line-height:1.32}
        .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
        @container(max-width:530px){.stage{aspect-ratio:1.20}}
        @media(prefers-reduced-motion:reduce){.magnifier{scroll-behavior:auto}}
      </style>
      <div class="stage">
        <img class="contact" alt="Monochrome miniature harbor still with a gray costume creature behind a pier rail." draggable="false">
        <div class="magnifier">
          <div class="glass" aria-hidden="true"><img class="optics" alt="" draggable="false"></div>
          <img class="device" alt="" draggable="false">
          <button class="drag" type="button" aria-label="Move lens" aria-describedby="loupe-help loupe-live"></button>
        </div>
      </div>
      <div class="toolbar">
        <span class="readout" aria-hidden="true"></span>
        <div class="zoom" role="group" aria-label="Loupe magnification">
          <button class="less" type="button" aria-label="Zoom out">−</button><span class="amount" aria-hidden="true"></span><button class="more" type="button" aria-label="Zoom in">+</button>
        </div>
      </div>
      <p class="hint" id="loupe-help">Drag the glass or handle. Use arrow keys to move, + or − to zoom, and Home to center.</p>
      <span class="sr" id="loupe-live" role="status"></span>`;
      const q=s=>root.querySelector(s);
      this.#r={stage:q('.stage'),contact:q('.contact'),optic:q('.optics'),glass:q('.glass'),device:q('.device'),magnifier:q('.magnifier'),drag:q('.drag'),readout:q('.readout'),amount:q('.amount'),less:q('.less'),more:q('.more'),live:q('.sr')};
      const r=this.#r;
      r.contact.src=art.contact;r.optic.src=art.contact;r.device.src=art.loupe;
      r.drag.addEventListener('pointerdown',e=>this.#start(e));
      r.drag.addEventListener('pointermove',e=>this.#move(e));
      r.drag.addEventListener('pointerup',e=>{if(this.#drag?.id===e.pointerId){this.#move(e);this.#stop(true);}});
      for(const type of ['pointercancel','lostpointercapture'])r.drag.addEventListener(type,e=>{if(this.#drag?.id===e.pointerId)this.#stop(false);});
      r.drag.addEventListener('keydown',e=>this.#key(e));
      r.less.addEventListener('click',e=>{if(e.isTrusted)this.#zoom(-.5);});
      r.more.addEventListener('click',e=>{if(e.isTrusted)this.#zoom(.5);});
      this.#sync();
    }
    connectedCallback(){
      this.#observer=new ResizeObserver(()=>this.#paint(this.#drag?.preview||this.#value));
      this.#observer.observe(this.#r.stage);
      this.#observer.observe(this.#r.glass);
      this.#sync();
    }
    disconnectedCallback(){this.#observer?.disconnect();this.#stop(false);}
    get value(){return {...this.#value};}
    set value(raw){this.#assign(raw);}
    get disabled(){return this.hasAttribute('disabled');}
    set disabled(on){this.toggleAttribute('disabled',Boolean(on));}
    attributeChangedCallback(name,_old,next){
      if(!this.#r)return;
      if(name==='value')this.#assign(next);
      else {this.#stop(false);this.#sync();}
    }
    formDisabledCallback(off){this.#disabledByForm=off;if(this.#r){this.#stop(false);this.#sync();}}
    formResetCallback(){this.#assign(this.getAttribute('value'));}
    formStateRestoreCallback(saved){if(typeof saved==='string')this.#assign(saved);}
    #off(){return this.disabled||this.#disabledByForm;}
    #assign(raw){this.#stop(false);this.#value=normalize(raw);this.#sync();}
    #sync(){
      const r=this.#r,v=this.#value,off=this.#off();
      r.drag.disabled=off;
      r.less.disabled=off||v.zoom<=limits.zoom[0];
      r.more.disabled=off||v.zoom>=limits.zoom[1];
      const state=`X ${v.x} percent, Y ${v.y} percent, ${v.zoom} times magnification.`;
      if(r.live.textContent!==state)r.live.textContent=state;
      this.#internals.setFormValue(off?null:serialize(v));
      this.#paint(v);
    }
    #paint(v){
      const r=this.#r,width=r.stage.clientWidth,height=r.stage.clientHeight;
      r.magnifier.style.left=v.x+'%';
      r.magnifier.style.top=v.y+'%';
      r.optic.style.width=width*v.zoom+'px';
      r.optic.style.height=height*v.zoom+'px';
      r.optic.style.left=r.glass.clientWidth/2-(width*v.x/100)*v.zoom+'px';
      r.optic.style.top=r.glass.clientHeight/2-(height*v.y/100)*v.zoom+'px';
      r.readout.textContent=`X ${v.x}% · Y ${v.y}%`;
      r.amount.textContent=v.zoom+'×';
    }
    #commit(raw,source){
      const previous=this.#value, value=normalize(raw);
      if(equal(previous,value)){this.#paint(value);return;}
      this.#value=value;
      this.#sync();
      const detail=Object.freeze({value:Object.freeze({...value}),previous:Object.freeze({...previous}),source});
      for(const type of ['input','change'])this.dispatchEvent(new CustomEvent(type,{bubbles:true,composed:true,detail}));
    }
    #start(e){
      if(this.#off()||this.#drag||!e.isTrusted||!e.isPrimary||e.button!==0)return;
      e.preventDefault();
      const r=this.#r;
      r.drag.focus({preventScroll:true});
      r.drag.setPointerCapture(e.pointerId);
      this.#drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,initial:this.#value,preview:this.#value};
    }
    #move(e){
      const drag=this.#drag;
      if(!drag||e.pointerId!==drag.id)return;
      const stage=this.#r.stage.getBoundingClientRect();
      if(!stage.width||!stage.height)return;
      const x=drag.initial.x+(e.clientX-drag.startX)/stage.width*100;
      const y=drag.initial.y+(e.clientY-drag.startY)/stage.height*100;
      drag.preview={x:Math.round(clamp(x,...limits.x)*10)/10,y:Math.round(clamp(y,...limits.y)*10)/10,zoom:drag.initial.zoom};
      this.#paint(drag.preview);
    }
    #stop(save){
      const drag=this.#drag;
      if(!drag)return;
      this.#drag=null;
      if(this.#r.drag.hasPointerCapture(drag.id))this.#r.drag.releasePointerCapture(drag.id);
      if(save)this.#commit(drag.preview,'pointer');
      else this.#paint(this.#value);
    }
    #zoom(delta){
      if(!this.#off()&&!this.#drag)this.#commit({...this.#value,zoom:this.#value.zoom+delta},'zoom');
    }
    #key(e){
      if(!e.isTrusted||this.#off())return;
      if(e.key==='Escape'&&this.#drag){e.preventDefault();this.#stop(false);return;}
      if(this.#drag)return;
      const next={...this.#value},d=e.shiftKey?10:3;
      if(e.key==='ArrowLeft')next.x-=d;
      else if(e.key==='ArrowRight')next.x+=d;
      else if(e.key==='ArrowUp')next.y-=d;
      else if(e.key==='ArrowDown')next.y+=d;
      else if(e.key==='Home'){next.x=home.x;next.y=home.y;}
      else if(e.key==='+'||e.key==='=')next.zoom+=.5;
      else if(e.key==='-'||e.key==='_')next.zoom-=.5;
      else return;
      e.preventDefault();
      this.#commit(next,'keyboard');
    }
  }
  customElements.define(tag,LensLoupe);
})();
