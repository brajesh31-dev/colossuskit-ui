(() => {
  'use strict';
  const tag='kaiju-program-pocket';
  if(customElements.get(tag))return;
  const scenes=/* ARTWORK */ null;
  class ProgramPocket extends HTMLElement {
    static observedAttributes=['open','disabled'];
    #r;
    #reflect=false;
    #commanding=null;
    #resize;
    #placeBound=()=>{if(this.open)this.#place();};
    constructor(){
      super();
      const root=this.attachShadow({mode:'open'});
      root.innerHTML=`
      <style>
        :host{display:block;width:100%;container-type:inline-size;background:#ebe6da;color:#211b14;font:1rem system-ui,sans-serif}
        *{box-sizing:border-box}
        .stage{position:relative;isolation:isolate;aspect-ratio:900/550;overflow:hidden;background:#c6c0b2}
        .lobby{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;user-select:none;pointer-events:none}
        .pull{position:absolute;left:41.7%;top:55.55%;transform:translate(-50%,-50%);width:max(18.5%,50px);height:max(10%,44px);padding:0;border:1px solid transparent;border-radius:6px;background:linear-gradient(0deg,transparent,#370a057a,transparent);font:760 clamp(.69rem,2.42cqw,1.05rem)/1 system-ui,sans-serif;color:#fff7e7;text-shadow:0 1px 2px #210603;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
        .pull:hover,.pull[aria-expanded=true]{text-decoration:underline;text-underline-offset:.22em}
        .pull:focus-visible{outline:2px solid #261c13;outline-offset:2px}
        .pull:disabled{cursor:default;opacity:.68}
        .program{position:fixed;inset:auto;margin:0;width:280px;max-width:calc(100vw - 16px);max-height:calc(100dvh - 16px);color:#281e13;background:#eadabe center/100% 100% no-repeat;border:1px solid #8e8065;border-radius:3px;padding:13px 14px 10px;box-shadow:0 6px 16px #2c24164d;overscroll-behavior:contain;overflow:auto}
        .program:popover-open{animation:lift 285ms cubic-bezier(.19,.64,.28,1) both}
        @keyframes lift{
          0%{transform:translateY(27px);clip-path:inset(83% 0 0);opacity:.45}
          74%{transform:translateY(-3px);clip-path:inset(0);opacity:1}
          100%{transform:translateY(0);clip-path:inset(0);opacity:1}
        }
        .program .series{padding-right:31px;font-size:.65rem;font-weight:850;letter-spacing:.09em;text-transform:uppercase;margin:0 0 .35em}
        .program h2{padding-right:25px;font:800 1.13rem/1.05 Georgia,serif;margin:0 0 .42em}
        .program dl{border-top:1px solid #82705575;display:grid;grid-template-columns:max-content 1fr;gap:.2em .55em;margin:0;padding-top:.45em;font-size:.76rem;line-height:1.18}
        .program dd{margin:0;font-weight:720}
        .program .note{font-size:.72rem;font-style:italic;margin:.55em 0 0}
        .close{position:absolute;top:0;right:0;width:44px;height:44px;padding:0;border:0;border-radius:3px;background:transparent;color:#35261a;font:600 1.37rem Georgia,serif;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
        .close:hover{text-decoration:underline}
        .close:focus-visible{outline:2px solid #3a2c1e;outline-offset:-3px}
        .help{margin:0;padding:.57em .7em;background:#ede8da;text-align:center;color:#413326;font-size:.84rem;line-height:1.3}
        @container(max-width:530px){.stage{aspect-ratio:1.15}}
        @media(prefers-reduced-motion:reduce){.program:popover-open{animation:none}}
      </style>
      <div class="stage">
        <img class="lobby" alt="" draggable="false">
        <button type="button" class="pull" popovertarget="screening-program" aria-controls="screening-program" aria-expanded="false">Program</button>
      </div>
      <p class="help">Pull the tab for this screening’s details.</p>
      <section id="screening-program" class="program" popover="auto" role="region" aria-labelledby="screening-title">
        <button class="close" type="button" aria-label="Close program">×</button>
        <p class="series">Lobby program · 06</p>
        <h2 id="screening-title">A City After Rain</h2>
        <dl><dt>Screen</dt><dd>Studio 2</dd><dt>Start</dt><dd>9:15 PM</dd><dt>Running time</dt><dd>78 min</dd></dl>
        <p class="note">Open seating.</p>
      </section>`;
      const q=s=>root.querySelector(s);
      this.#r={stage:q('.stage'),lobby:q('.lobby'),tab:q('.pull'),overlay:q('.program'),close:q('.close')};
      const r=this.#r;
      r.lobby.src=scenes.lobby;
      r.overlay.style.backgroundImage='url("'+scenes.program+'")';
      r.tab.addEventListener('click',e=>{
        e.preventDefault();
        if(!e.isTrusted)return;
        const next=!this.open;
        this.#set(next,'trigger',true);
        if(next&&this.open)r.close.focus({preventScroll:true});
        if(!next)r.tab.focus({preventScroll:true});
      });
      r.close.addEventListener('click',e=>{
        if(!e.isTrusted)return;
        this.#set(false,'close-button',true);
        r.tab.focus({preventScroll:true});
      });
      root.addEventListener('keydown',e=>{
        if(e.key==='Escape'&&this.open){
          e.preventDefault();e.stopPropagation();
          this.#set(false,'escape',true);
          r.tab.focus({preventScroll:true});
        }
      });
      r.overlay.addEventListener('beforetoggle',e=>{
        const open=e.newState==='open', action=this.#commanding||{reason:'dismiss',notify:true};
        this.#reflect=true;
        this.toggleAttribute('open',open);
        this.#reflect=false;
        r.tab.setAttribute('aria-expanded',String(open));
        if(action.notify&&this.isConnected) queueMicrotask(()=>{
          this.dispatchEvent(new CustomEvent('change',{
            bubbles:true,composed:true,detail:Object.freeze({open,reason:action.reason})
          }));
        });
      });
      r.overlay.addEventListener('toggle',()=>{if(this.open)this.#place();});
    }
    connectedCallback(){
      const v=this.ownerDocument.defaultView;
      v.addEventListener('resize',this.#placeBound);
      v.addEventListener('scroll',this.#placeBound,true);
      this.#resize=new ResizeObserver(this.#placeBound);
      this.#resize.observe(this.#r.stage);
      this.#resize.observe(this.#r.overlay);
      this.#r.tab.disabled=this.disabled;
      if(this.hasAttribute('open')){
        if(this.disabled)this.removeAttribute('open');
        else this.#set(true,'programmatic',false);
      }
    }
    disconnectedCallback(){
      const v=this.ownerDocument.defaultView;
      v.removeEventListener('resize',this.#placeBound);
      v.removeEventListener('scroll',this.#placeBound,true);
      this.#resize?.disconnect();
    }
    get open(){return this.#r.overlay.matches(':popover-open');}
    set open(on){this.toggleAttribute('open',Boolean(on));}
    get disabled(){return this.hasAttribute('disabled');}
    set disabled(on){this.toggleAttribute('disabled',Boolean(on));}
    attributeChangedCallback(name){
      if(!this.#r||this.#reflect)return;
      if(name==='disabled'){
        this.#r.tab.disabled=this.disabled;
        if(this.disabled&&this.hasAttribute('open'))this.removeAttribute('open');
      }else if(this.isConnected){
        const next=this.hasAttribute('open');
        if(next&&this.disabled)this.removeAttribute('open');
        else this.#set(next,'programmatic',false);
      }
    }
    #place(){
      const r=this.#r,w=this.ownerDocument.defaultView;
      const stage=r.stage.getBoundingClientRect(), anchor=r.tab.getBoundingClientRect();
      const maxWidth=w.document.documentElement.clientWidth||w.innerWidth;
      const width=Math.min(309,Math.max(212,stage.width*.48),maxWidth-16);
      r.overlay.style.width=width+'px';
      const x=Math.max(8,Math.min(anchor.left+anchor.width/2-width/2,maxWidth-width-8));
      const bottom=Math.min(w.innerHeight-8,anchor.top+anchor.height*.43);
      const y=Math.max(8,bottom-r.overlay.offsetHeight);
      r.overlay.style.left=x+'px';r.overlay.style.top=y+'px';
    }
    #set(next,reason,notify){
      const r=this.#r;
      if(next===this.open||!this.isConnected||(next&&this.disabled))return;
      this.#commanding={reason,notify};
      try{
        if(next){
          r.overlay.showPopover({source:r.tab});
          this.#place();
        }else r.overlay.hidePopover();
      }finally{this.#commanding=null;}
    }
  }
  customElements.define(tag,ProgramPocket);
})();
