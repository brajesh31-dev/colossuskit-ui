(() => {
 const tag='kaiju-intermission-clock';if(customElements.get(tag))return;
 const plate=__INTERMISSION_IMAGE__, point=__INTERMISSION_POINTS__;
 class Clock extends HTMLElement{
  static formAssociated=true;static observedAttributes=['duration','disabled'];
  #form;#shadow;#toggle;#reset;#digits;#needle;#notice;#remaining=45;#ms=45000;#deadline=0;#id=0;#state='idle';#pausedByField=false;
  constructor(){
   super();this.#form=this.attachInternals();this.#shadow=this.attachShadow({mode:'open'});
   const pos=(x)=>'--x:'+x[0]+'%;--y:'+x[1]+'%';
   this.#shadow.innerHTML=`
<style>
:host{display:block;width:100%;max-width:760px;box-sizing:border-box;color:#191613;font:15px/1.4 system-ui,sans-serif}*{box-sizing:border-box}
.case{aspect-ratio:1050/630;position:relative;isolation:isolate;overflow:hidden;background:#eadfcd}
.case:after{content:"";position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 11px 2px #f5f1e7a8;z-index:9}
img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;user-select:none}
.pin{position:absolute;left:var(--x);top:var(--y);transform:translate(-50%,-50%)}
.needle{position:absolute;left:var(--x);top:var(--y);width:0;height:0;pointer-events:none;transform:rotate(var(--phase,0deg));}
.needle:before{content:"";position:absolute;left:-.22rem;bottom:0;height:clamp(28px,12vw,114px);width:.42rem;background:#b82314;clip-path:polygon(50% 0,100% 94%,50% 100%,0 94%);filter:drop-shadow(1px 2px #2d1c15)}
.needle:after{content:"";position:absolute;left:-.28rem;top:-.28rem;width:.56rem;height:.56rem;border-radius:50%;background:#3b342c;border:1px solid #cbb895}
output{font:800 clamp(12px,3.2vw,24px)/1 ui-monospace,monospace;color:#f1dcc0;letter-spacing:.045em;white-space:nowrap}
button{appearance:none;padding:0;border:0;background:transparent;cursor:pointer;min-width:45px;min-height:45px;touch-action:manipulation;font:italic 900 clamp(9px,2.1vw,15px)/1 system-ui;color:#231810;z-index:5;}
button:focus-visible{outline:3px solid #a12618;outline-offset:2px}button:disabled{opacity:.45;cursor:default}
.go{width:17%;height:22%}.go span{position:absolute;left:11%;bottom:-1%;color:#fff4dc;background:#a82217;white-space:nowrap;padding:.43em .52em;transform:skew(-7deg);box-shadow:2px 2px #332219}
.reset{width:15%;height:12%}
.help{font:650 13px system-ui;margin:.4em 0 0;text-align:center;color:#594b3b;}
@media(prefers-reduced-motion:no-preference){.needle{transition:transform .42s linear}.go:active span{transform:translateY(2px) skew(-7deg)}}
</style>
<div class="case"><img alt="" width="1050" height="630" src="${plate}">
<div class="needle" style="${pos(point.pivot)}" aria-hidden="true"></div>
<output class="pin" role="timer" aria-live="off" style="${pos(point.digits)}"></output>
<button class="pin go" type="button" style="${pos(point.go)}"><span>Start</span></button>
<button class="pin reset" type="button" aria-label="Reset intermission" style="${pos(point.reset)}"></button></div>
<p class="help" role="status" aria-live="polite"></p>`;
   this.#toggle=this.#shadow.querySelector('.go');this.#reset=this.#shadow.querySelector('.reset');this.#digits=this.#shadow.querySelector('output');this.#needle=this.#shadow.querySelector('.needle');this.#notice=this.#shadow.querySelector('.help');
   this.#toggle.addEventListener('click',()=>this.#press());
   this.#reset.addEventListener('click',()=>{this.#restart();this.#announce('reset');});
  }
  connectedCallback(){this.#paint();if(this.#state==='running')this.#tick();}
  disconnectedCallback(){clearTimeout(this.#id);}
  attributeChangedCallback(n,o,v){if(o===v||!this.#toggle)return;if(n==='duration')this.#restart();else this.#reflectDisabled();}
  get duration(){const d=Number(this.getAttribute('duration'));return this.hasAttribute('duration')&&Number.isFinite(d)?Math.min(900,Math.max(5,Math.floor(d))):45;}
  set duration(n){this.setAttribute('duration',String(n));}
  get value(){return this.#remaining;}
  get status(){return this.#state;}
  get #disabled(){return this.#pausedByField||this.hasAttribute('disabled');}
  formDisabledCallback(disabled){this.#pausedByField=disabled;this.#reflectDisabled();}
  formResetCallback(){this.#restart();}
  formStateRestoreCallback(state){const n=Math.max(0,Math.min(this.duration,Number(state)||0));clearTimeout(this.#id);this.#remaining=n;this.#ms=n*1000;this.#state=n===0?'done':n===this.duration?'idle':'paused';this.#paint();}
  #reflectDisabled(){if(this.#disabled&&this.#state==='running'){this.#ms=Math.max(0,this.#deadline-performance.now());this.#remaining=Math.ceil(this.#ms/1000);clearTimeout(this.#id);this.#state=this.#remaining?'paused':'done';}this.#paint();}
  #restart(){clearTimeout(this.#id);this.#remaining=this.duration;this.#ms=this.duration*1000;this.#state='idle';this.#paint();}
  #announce(action){this.dispatchEvent(new CustomEvent('change',{detail:{action,value:this.value,state:this.status},bubbles:true,composed:true}));}
  #press(){
   if(this.#disabled)return;
   if(this.#state==='running'){
    this.#ms=Math.max(0,this.#deadline-performance.now());clearTimeout(this.#id);
    if(this.#ms<=0){this.#tick();return;}
    this.#remaining=Math.ceil(this.#ms/1000);this.#state='paused';this.#paint();this.#announce('pause');return;
   }
   if(this.#state==='done')this.#restart();
   const action=this.#state==='paused'?'resume':'start';
   this.#deadline=performance.now()+this.#ms;this.#state='running';this.#paint();this.#announce(action);this.#tick();
  }
  #tick(){
   clearTimeout(this.#id);if(this.#state!=='running'||!this.isConnected)return;
   this.#ms=Math.max(0,this.#deadline-performance.now());const v=Math.ceil(this.#ms/1000),changed=v!==this.#remaining;
   this.#remaining=v;
   if(v===0)this.#state='done';
   if(changed){
    this.#paint();
    this.dispatchEvent(new CustomEvent('input',{detail:{value:v,state:this.#state},bubbles:true,composed:true}));
   }
   if(v===0&&this.#state==='done'){this.dispatchEvent(new CustomEvent('complete',{detail:{value:0},bubbles:true,composed:true}));return;}
   if(this.#state==='running')this.#id=setTimeout(()=>this.#tick(),Math.max(10,this.#ms-(v-1)*1000+4));
  }
  #paint(){
   const seconds=this.#remaining;
   this.#digits.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
   this.#needle.style.setProperty('--phase',Math.max(0,(1-seconds/this.duration)*359.8)+'deg');
   const word={idle:'Start',running:'Pause',paused:'Resume',done:'Start again'}[this.#state];
   this.#toggle.querySelector('span').textContent=word;
   this.#toggle.setAttribute('aria-label',word+' intermission');
   this.#toggle.disabled=this.#disabled;this.#reset.disabled=this.#disabled;
   const explanation={idle:'Ready. Press the red plunger to start.',running:'Interval running. Press the red plunger to pause.',paused:'Paused. Press the red plunger to resume.',done:'Intermission complete.'}[this.#state];
   if(this.#notice.textContent!==explanation)this.#notice.textContent=explanation;
   this.#form.setFormValue(String(seconds));
  }
 }
 customElements.define(tag,Clock);
})();
