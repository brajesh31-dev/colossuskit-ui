(() => {
  'use strict';
  const tag='kaiju-reel-label-press';
  if(customElements.get(tag))return;
  const art=/* ARTWORK */ null;
  const initial='REEL 06-A';
  class ReelLabelPress extends HTMLElement {
    static observedAttributes=['copy-text','disabled'];
    #r;
    #busy=false;
    #serial=0;
    #animations=[];
    constructor(){
      super();
      const root=this.attachShadow({mode:'open'});
      root.innerHTML=`
      <style>
        :host{display:block;width:100%;container-type:inline-size;background:#eae5d9;color:#292017;font:1rem system-ui,sans-serif}
        *{box-sizing:border-box}
        [hidden]{display:none!important}
        .stage{position:relative;isolation:isolate;aspect-ratio:900/550;overflow:hidden;background:#c8c2b5}
        .art,.paper,.roller{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;user-select:none}
        .paper{clip-path:inset(53% 39.5% 25% 19%)}
        .roller{clip-path:ellipse(9.3% 15% at 78.85% 47.35%);transform-origin:78.85% 47.35%}
        code{font:800 clamp(.63rem,2.32cqw,1.12rem)/1.21 ui-monospace,SFMono-Regular,Consolas,monospace;letter-spacing:.05em;white-space:pre;overflow:hidden;text-overflow:ellipsis;max-height:1.21em;user-select:all}
        .source,.out{position:absolute;left:29%;width:25%;text-align:center;color:#231b12;transform:translateY(-50%)}
        .source{top:42.5%}
        .out{left:24.5%;width:30.9%;top:65.6%;pointer-events:none}
        button{font:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
        .press{position:absolute;left:78.85%;top:47.35%;width:max(18.2%,48px);min-height:44px;height:24.4%;transform:translate(-50%,-50%);border:1px solid transparent;border-radius:48%;padding:0 .36em;background:radial-gradient(ellipse at center,#260906af,#310a064c 65%,transparent 95%);color:#fff7e8;text-align:center;text-shadow:0 1px 3px #200803;font-weight:800;font-size:clamp(.72rem,2.36cqw,1.08rem);line-height:1.1}
        .press:focus-visible{outline:2px solid #fff0ce;outline-offset:-4px}
        .press:hover{text-decoration:underline;text-underline-offset:.19em}
        .press:active{translate:0 2px}
        .press:disabled{cursor:default;opacity:.72}
        .press[aria-disabled=true]{cursor:progress}
        .status{margin:0;padding:.55em .65em;background:#ede7da;color:#382c20;text-align:center;font-size:.83rem;line-height:1.3}
        .manual{background:#ede7da;text-align:center;padding:0 .6em .65em;font-size:.83rem}
        .manual code{display:block;margin:.12em auto .45em;max-width:85%;font-size:.86rem}
        .manual button{min-height:44px;color:#332419;background:#f7eedb;border:1px solid #795f49;border-radius:2px;padding:.4em .7em}
        .manual button:focus-visible{outline:2px solid #362618;outline-offset:2px}
        @container(max-width:530px){.stage{aspect-ratio:1.17}}
        @media(prefers-reduced-motion:reduce){.press:active{translate:none}}
      </style>
      <div class="stage">
        <img class="art" alt="" draggable="false">
        <img class="paper" alt="" draggable="false" hidden>
        <img class="roller" alt="" draggable="false" hidden>
        <code class="source" id="reel-label"></code>
        <code class="out" aria-hidden="true" hidden></code>
        <button type="button" class="press" aria-describedby="reel-label">Copy reel label</button>
      </div>
      <p class="status" role="status"></p>
      <div class="manual" hidden>
        <code class="previous" aria-label="Previously displayed reel label" hidden></code>
        <button type="button" class="select">Select label</button>
      </div>`;
      const q=s=>root.querySelector(s);
      this.#r={art:q('.art'),paper:q('.paper'),roller:q('.roller'),source:q('.source'),printed:q('.out'),press:q('.press'),status:q('.status'),manual:q('.manual'),previous:q('.previous'),select:q('.select')};
      this.#r.source.textContent=initial;
      this.#reset();
      this.#r.press.addEventListener('click',e=>{if(e.isTrusted)this.#copy();});
      this.#r.select.addEventListener('click',()=>{
        const {source,previous}=this.#r;
        const selection=this.ownerDocument.getSelection();
        if(!selection)return;
        const r=this.ownerDocument.createRange();
        r.selectNodeContents(previous.hidden?source:previous);
        selection.removeAllRanges();selection.addRange(r);
      });
    }
    get value(){return this.getAttribute('copy-text')??initial;}
    set value(text){
      if(text==null)this.removeAttribute('copy-text');
      else this.setAttribute('copy-text',String(text));
    }
    get disabled(){return this.hasAttribute('disabled');}
    set disabled(on){this.toggleAttribute('disabled',Boolean(on));}
    get status(){return this.#r.status.textContent;}
    attributeChangedCallback(name,old,next){
      if(!this.#r||old===next)return;
      if(name==='disabled'){
        this.#r.press.disabled=this.disabled;
        this.#r.select.disabled=this.disabled;
      }else{
        this.#r.source.textContent=this.value;
        if(!this.#busy)this.#reset();
      }
    }
    disconnectedCallback(){
      this.#serial++;
      this.#cancel();
      this.#r.art.src=this.dataset.state==='copied'?art.printed:art.rest;
    }
    #cancel(){
      for(const animation of this.#animations)animation.cancel();
      this.#animations=[];
      this.#r.paper.hidden=this.#r.roller.hidden=true;
    }
    #reset(){
      const r=this.#r;
      this.#serial++;
      this.#cancel();
      r.art.src=art.rest;
      r.printed.hidden=r.manual.hidden=r.previous.hidden=true;
      r.printed.textContent=r.previous.textContent='';
      r.status.textContent='Press the roller to copy the displayed reel label.';
      if(this.hasAttribute('data-state'))delete this.dataset.state;
    }
    async #copy(){
      if(this.disabled||this.#busy)return;
      const r=this.#r,snapshot=this.value;
      this.#reset();
      this.#busy=true;
      const serial=this.#serial;
      this.dataset.state='pending';
      r.press.setAttribute('aria-disabled','true');
      r.status.textContent='Copying reel label…';
      try{
        if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(snapshot);
      }catch{
        this.dataset.state='unavailable';
        const changed=this.value!==snapshot;
        r.status.textContent=changed
          ? 'Clipboard unavailable. Select the previous label to copy it manually.'
          : 'Clipboard unavailable. Select the label and copy it manually.';
        if(changed){r.previous.textContent=snapshot;r.previous.hidden=false;}
        r.manual.hidden=false;
        return;
      }finally{
        this.#busy=false;
        r.press.removeAttribute('aria-disabled');
      }
      this.dataset.state='copied';
      r.status.textContent=this.value===snapshot
        ? 'Reel label copied to the clipboard.'
        : 'Copied the previous reel label. The current label has changed.';
      r.printed.textContent=snapshot;
      r.printed.hidden=false;
      if(this.isConnected&&this.#serial===serial&&!matchMedia('(prefers-reduced-motion: reduce)').matches)this.#feed();
      else r.art.src=art.printed;
      this.dispatchEvent(new CustomEvent('copy-success',{bubbles:true,composed:true,detail:Object.freeze({value:snapshot})}));
    }
    #feed(){
      const r=this.#r;
      r.paper.src=art.printed;r.roller.src=art.printed;
      r.paper.hidden=r.roller.hidden=false;
      const timing={duration:465,easing:'cubic-bezier(.27,.68,.32,1)'};
      const paper=r.paper.animate([
        {clipPath:'inset(53% 39.5% 44% 19%)',offset:0},
        {clipPath:'inset(53% 39.5% 43.5% 19%)',offset:.14},
        {clipPath:'inset(53% 39.5% 24% 19%)',offset:.82},
        {clipPath:'inset(53% 39.5% 25% 19%)'}
      ],timing);
      const roller=r.roller.animate([{transform:'rotate(-13deg)'},{transform:'rotate(3deg)',offset:.72},{transform:'rotate(0)'}],timing);
      const ink=r.printed.animate([{opacity:0,offset:0},{opacity:0,offset:.66},{opacity:1}],timing);
      paper.onfinish=()=>{r.art.src=art.printed;r.paper.hidden=r.roller.hidden=true;};
      this.#animations=[paper,roller,ink];
    }
  }
  customElements.define(tag,ReelLabelPress);
})();
