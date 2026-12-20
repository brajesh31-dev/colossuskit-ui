/* Frame Compare · ColossusKit UI · MIT. Assets are inlined by bundle.mjs. */
(() => {
  const artwork=/* @ASSETS@ */ null;
  const initial=50;
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  const parse=value=>value!==null&&String(value).trim()!==''&&Number.isFinite(Number(value)) ? clamp(Math.round(Number(value)),0,100):initial;
  const markup=`
  <style>
    :host{display:block;width:100%;min-width:0;color:#211d17;font:600 15px/1.4 system-ui,sans-serif}
    :host([hidden]){display:none}
    *{box-sizing:border-box}
    section{width:100%;container-type:inline-size}
    .stage{position:relative;width:100%;aspect-ratio:960/545;isolation:isolate;background:radial-gradient(ellipse at 46% 64%,#f6f2e9 0,#e3ddce 76%,#cec6b5 100%);box-shadow:inset 0 0 24px #514b4237}
    .body{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;user-select:none;filter:drop-shadow(0 clamp(2px,1.2cqi,9px) 8px #3b33295d)}
    .screen{position:absolute;left:9.645%;top:17.55%;width:80.71%;height:54.41%;overflow:hidden;border-radius:1.2%;background:#221e1a;box-shadow:inset 0 0 11px #0a0806d9;cursor:ew-resize;touch-action:none}
    .screen img{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;user-select:none}
    .screen:after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 11px 2px #0008;pointer-events:none}
    .plate{clip-path:inset(0 calc(100% - var(--seam,50%)) 0 0)}
    .marker{position:absolute;z-index:2;inset-block:0;width:clamp(2px,.39cqi,4px);left:var(--seam,50%);transform:translateX(-50%);background:#df4a36;box-shadow:0 0 3px #310400bd;pointer-events:none}
    .marker:before,.marker:after{content:"";position:absolute;left:50%;transform:translateX(-50%);width:9px;height:7px;background:#df4a36}
    .screen[data-edge] .marker{visibility:hidden}
    .marker:before{top:0;clip-path:polygon(0 0,100% 0,50% 100%)}.marker:after{bottom:0;clip-path:polygon(50% 0,100% 100%,0 100%)}
    .rail{--thumb:clamp(30px,6.9cqi,47px);position:absolute;left:50%;top:78.94%;width:calc(80.71% + var(--thumb));height:clamp(44px,8.81cqi,60px);transform:translate(-50%,-50%);z-index:3}
    .rail input{appearance:none;-webkit-appearance:none;display:block;width:100%;height:100%;margin:0;padding:0;border:0;background:transparent;cursor:ew-resize;border-radius:5px;touch-action:none}
    .rail input:focus-visible{outline:2px solid #b22e20;outline-offset:2px}
    input::-webkit-slider-runnable-track{height:calc(var(--thumb) * 1.284);background:none}
    input::-moz-range-track{height:calc(var(--thumb) * 1.284);background:none}
    input::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:var(--thumb);height:calc(var(--thumb) * 1.284);border:0;background:center/contain no-repeat var(--grip);filter:drop-shadow(1px 3px 2px #2719148a)}
    input::-moz-range-thumb{width:var(--thumb);height:calc(var(--thumb) * 1.284);border:0;background:center/contain no-repeat var(--grip);filter:drop-shadow(1px 3px 2px #2719148a)}
    [data-dragging] input::-webkit-slider-thumb{filter:brightness(1.15) drop-shadow(2px 4px 2px #2719148a)}
    [data-dragging] input::-moz-range-thumb{filter:brightness(1.15) drop-shadow(2px 4px 2px #2719148a)}
    .rail input:disabled{cursor:default;opacity:.62}
    .caption{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:.33em;padding:.37em 1%;text-transform:uppercase;font-weight:800;font-size:clamp(10px,2.32cqi,14px);letter-spacing:.045em;font-variant-numeric:tabular-nums}
    .caption span:last-child{text-align:right}.caption b{font-weight:850}.hint{color:#5b5043;font-size:.76em;text-align:center}
    .at{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    @media(forced-colors:active){.rail input{appearance:auto;-webkit-appearance:auto}.marker{background:Highlight}.hint{color:CanvasText}}
  </style>
  <section role="group" aria-label="Frame Compare">
    <div class="stage">
      <img class="body" alt="" draggable="false">
      <div class="screen" aria-hidden="true"><img class="retake" alt="" draggable="false"><img class="plate" alt="" draggable="false"><div class="marker"></div></div>
      <div class="rail"><input type="range" min="0" max="100" step="1" aria-label="Nitrate plate coverage" aria-describedby="compare-help"></div>
    </div>
    <div class="caption" aria-hidden="true"><span>Nitrate <b>50%</b></span><span class="hint">Slide to compare</span><span>Retake <b>50%</b></span></div>
    <p id="compare-help" class="at">The left side shows the original nitrate plate; the right side shows the clean retake of the same miniature studio. Slide the scarlet grip or use the arrow keys to uncover each frame. Home shows only the retake, and End shows only the plate.</p>
    <span class="at" role="status" aria-live="polite"></span>
  </section>`;
  let audio;
  function contact(el){
    if(!el.hasAttribute('sound')||el.hasAttribute('silent')||el.hasAttribute('muted')||window.Kaiju?.effectsMuted)return;
    try{
      const AC=globalThis.AudioContext||globalThis.webkitAudioContext;
      if(!AC)return;
      audio??=new AC();if(audio.state==='suspended')audio.resume().catch(()=>{});
      const t=audio.currentTime;
      for(const [f,a,d] of [[270,.022,.049],[1330,.015,.063],[1861,.006,.034]]){
        const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';
        o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.88,t+d);
        g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(a,t+.003);g.gain.exponentialRampToValueAtTime(.00001,t+d);
        o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d);
      }
    }catch{/* Muted interaction is valid. */}
  }
  class FrameCompare extends HTMLElement {
    static formAssociated=true;
    static observedAttributes=['value','disabled'];
    #internals;#screen;#stage;#input;#out;#status;
    #value=initial;#ready=false;#inactive=false;#touch=null;#preview=initial;
    constructor(){
      super();this.#internals=this.attachInternals();
      this.attachShadow({mode:'open'}).innerHTML=markup;
      this.#stage=this.shadowRoot.querySelector('.stage');this.#screen=this.#stage.querySelector('.screen');
      this.#input=this.#stage.querySelector('input');this.#out=[...this.shadowRoot.querySelectorAll('.caption b')];this.#status=this.shadowRoot.querySelector('[role=status]');
      this.#stage.querySelector('.body').src=artwork.viewer;
      this.#stage.querySelector('.plate').src=artwork.plate;this.#stage.querySelector('.retake').src=artwork.retake;
      this.#input.style.setProperty('--grip',`url(${artwork.grip})`);
      for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture']) this.#stage.addEventListener(type,e=>this.#pointer(e));
      this.#input.addEventListener('keydown',event=>{
        if(!this.#touch)return;
        if(event.key==='Escape'){event.preventDefault();this.#cancel(true);}
        else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(event.key))event.preventDefault();
      });
      this.#input.addEventListener('input',event=>{event.stopPropagation();if(!this.#touch)this.#show(Number(this.#input.value));});
      this.#input.addEventListener('change',event=>{event.stopPropagation();if(!this.#touch)this.#commit(Number(this.#input.value));});
    }
    connectedCallback(){if(!this.#ready){this.#ready=true;this.#value=parse(this.getAttribute('value'));}this.#reset(this.#value);}
    disconnectedCallback(){this.#cancel();}
    attributeChangedCallback(name){if(name==='value')this.#reset(parse(this.getAttribute('value')));else this.#disable();}
    get value(){return this.#value;}
    set value(value){this.setAttribute('value',parse(value));}
    get disabled(){return this.hasAttribute('disabled');}
    set disabled(value){this.toggleAttribute('disabled',value);}
    formDisabledCallback(state){this.#inactive=state;this.#disable();}
    formResetCallback(){this.#reset(parse(this.getAttribute('value')));}
    formStateRestoreCallback(value){this.#reset(parse(value));}
    #disable(){this.#input.disabled=this.disabled||this.#inactive;if(this.#input.disabled)this.#cancel();}
    #reset(value){this.#release();this.#value=value;this.#show(value);this.#internals.setFormValue(String(value));this.#disable();}
    #show(value){
      this.#preview=value;this.#input.value=value;
      this.#input.setAttribute('aria-valuetext',`Nitrate plate ${value} percent, clean retake ${100-value} percent`);
      this.#screen.style.setProperty('--seam',value+'%');this.#out[0].textContent=value+'%';this.#out[1].textContent=(100-value)+'%';
      this.#screen.toggleAttribute('data-edge',value===0||value===100);
    }
    #commit(value){
      const previous=this.#value;this.#value=value;this.#show(value);this.#internals.setFormValue(String(value));
      if(previous===value)return;
      this.#status.textContent=`Comparison set to ${value} percent nitrate and ${100-value} percent clean retake.`;
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches && this.#input.animate){
        this.#input.animate([{scale:'1 1'},{scale:'1 .96',offset:.44},{scale:'1 1'}],{duration:167,easing:'ease-out'});
      }
      contact(this);
      this.dispatchEvent(new CustomEvent('change',{bubbles:true,composed:true,detail:{value,previous,plate:value,retake:100-value}}));
    }
    #release(){const p=this.#touch;if(!p)return;this.#touch=null;this.#stage.removeAttribute('data-dragging');if(this.#stage.hasPointerCapture(p.id))this.#stage.releasePointerCapture(p.id);}
    #cancel(spoken=false){if(!this.#touch)return;this.#release();this.#show(this.#value);if(spoken)this.#status.textContent='Comparison change cancelled.';}
    #at(x){const {left,width}=this.#screen.getBoundingClientRect();return Math.round((x-left)*100/width);}
    #pointer(event){
      const p=this.#touch;
      switch(event.type){
        case 'pointerdown':{
          if(p||this.#input.disabled||!event.isPrimary||event.button!==0||(!this.#screen.contains(event.target)&&event.target!==this.#input))return;
          event.preventDefault();this.#input.focus({preventScroll:true});
          const at=this.#at(event.clientX),w=this.#screen.getBoundingClientRect().width,thumb=clamp(this.#stage.getBoundingClientRect().width*.069,30,47);
          const isGrip=event.target===this.#input&&Math.abs(at-this.#value)<=thumb*50/w;
          this.#touch={id:event.pointerId,offset:isGrip?at-this.#value:0};
          this.#stage.setPointerCapture(event.pointerId);this.#stage.setAttribute('data-dragging','');
          this.#show(isGrip?this.#value:clamp(at,0,100));
          break;
        }
        case 'pointermove':if(p?.id===event.pointerId)this.#show(clamp(this.#at(event.clientX)-p.offset,0,100));break;
        case 'pointerup':
          if(p?.id===event.pointerId){
            const {top,bottom}=this.#stage.getBoundingClientRect();
            if(event.clientY<top-24||event.clientY>bottom+40){this.#cancel(true);return;}
            const current=clamp(this.#at(event.clientX)-p.offset,0,100);this.#release();this.#commit(current);
          }
          break;
        case 'pointercancel':case 'lostpointercapture':if(p?.id===event.pointerId)this.#cancel(true);break;
      }
    }
  }
  if(!customElements.get('kaiju-frame-compare'))customElements.define('kaiju-frame-compare',FrameCompare);
})();
