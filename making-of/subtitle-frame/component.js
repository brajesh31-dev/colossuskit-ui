(() => {
  'use strict';
  const tag='kaiju-subtitle-frame';
  if(customElements.get(tag))return;
  const scene=/* ARTWORK */ null;
  const cap=72;
  function normalize(input){
    let text=String(input??'').replace(/\r\n?/g,'\n').slice(0,cap);
    if(/[\uD800-\uDBFF]$/.test(text))text=text.slice(0,-1);
    return text;
  }
  class SubtitleFrame extends HTMLElement {
    static formAssociated=true;
    static observedAttributes=['value','disabled','readonly'];
    #r;
    #internals;
    #value='';
    #baseline='';
    #typed=false;
    #formDisabled=false;
    constructor(){
      super();
      this.#internals=this.attachInternals();
      const root=this.attachShadow({mode:'open',delegatesFocus:true});
      root.innerHTML=`
      <style>
        :host{display:block;width:100%;container-type:inline-size;color:#29221a;background:#eee9dc;font:1rem system-ui,sans-serif}
        *{box-sizing:border-box}
        .stage{position:relative;isolation:isolate;aspect-ratio:900/550;overflow:hidden;background:#cec9be}
        .art,.ready{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;user-select:none}
        .ready{opacity:0;transition:opacity 145ms ease-out}
        .stage[data-active] .ready{opacity:1}
        .projection{position:absolute;left:36.35%;top:22%;width:51.5%;height:33.5%;display:flex;flex-direction:column;justify-content:flex-end;align-items:stretch;overflow:hidden}
        .projected{max-height:100%;overflow:auto;scrollbar-width:thin;white-space:pre-wrap;overflow-wrap:anywhere;margin:0;padding:.12em .2em;text-align:center;color:#fff8e8;text-shadow:0 1px 4px #080808;letter-spacing:.016em;font:680 clamp(.77rem,3.54cqw,1.82rem)/1.18 system-ui,sans-serif}
        .projection[data-empty] .projected{color:#eee1c5;font-size:clamp(.66rem,2.12cqw,1rem);font-weight:550;letter-spacing:.07em}
        .editor-head{position:absolute;left:34%;top:66.55%;width:55%;display:flex;justify-content:space-between;align-items:center;gap:.3em;pointer-events:none;font-size:clamp(.54rem,1.57cqw,.80rem);letter-spacing:.115em;text-transform:uppercase;font-weight:850;color:#33281c}
        .editor-head label{pointer-events:auto;cursor:text}
        .editor-head span{font-variant-numeric:tabular-nums;text-transform:none;letter-spacing:.01em;white-space:nowrap}
        textarea{position:absolute;left:33.6%;top:70.25%;width:55.9%;height:max(13.1%,44px);resize:none;border:1px solid #40362972;border-radius:3px;background:#ece4cea8;color:#211c14;padding:.35em .53em;font:590 clamp(.74rem,2.22cqw,1.06rem)/1.29 system-ui,sans-serif;margin:0;outline:none;touch-action:manipulation}
        textarea::placeholder{color:#514638;opacity:1}
        textarea:focus{outline:2px solid #2b2218;outline-offset:1px;background:#f2ead7d9}
        textarea:disabled{cursor:not-allowed;opacity:.74}
        .caption{margin:0;background:#ede7da;padding:.57em .75em;text-align:center;color:#3d3024;font-size:.84rem;line-height:1.34}
        @container(max-width:530px){.stage{aspect-ratio:1.18}textarea{top:70.5%;height:49px;font-size:1rem;padding:.17em .4em}.editor-head{top:65.9%;line-height:1.1}.projected{font-size:clamp(.88rem,3.54cqw,1.15rem)}}
        @media(prefers-reduced-motion:reduce){.ready{transition:none}}
      </style>
      <div class="stage">
        <img class="art" alt="" draggable="false">
        <img class="ready" alt="" draggable="false">
        <div class="projection" aria-hidden="true"><p class="projected"></p></div>
        <div class="editor-head"><label for="caption-entry">Caption text</label><span class="count" id="caption-count"></span></div>
        <textarea id="caption-entry" maxlength="${cap}" rows="2" spellcheck="false" aria-describedby="caption-count caption-hint" placeholder="Type a short caption…"></textarea>
      </div>
      <p class="caption" id="caption-hint">Your text appears in the film frame. Enter starts a new line.</p>`;
      const q=s=>root.querySelector(s);
      this.#r={art:q('.art'),ready:q('.ready'),stage:q('.stage'),projection:q('.projection'),projected:q('.projected'),editor:q('textarea'),count:q('.count')};
      this.#r.art.src=scene.rest;this.#r.ready.src=scene.focused;
      this.#r.editor.addEventListener('focus',()=>{
        this.#baseline=this.#value;
        this.#typed=false;
        this.#r.stage.toggleAttribute('data-active',!this.#off()&&!this.readOnly);
      });
      this.#r.editor.addEventListener('blur',()=>this.#r.stage.removeAttribute('data-active'));
      this.#r.editor.addEventListener('input',e=>{
        e.stopPropagation();
        if(!e.isTrusted||this.#off()||this.readOnly)return;
        const previous=this.#value;
        this.#value=normalize(this.#r.editor.value);
        this.#paint();
        if(previous===this.#value)return;
        this.#typed=true;
        this.#emit('input',previous);
      });
      this.#r.editor.addEventListener('change',e=>{
        e.stopPropagation();
        if(!e.isTrusted||!this.#typed||this.#off()||this.readOnly)return;
        const old=this.#baseline;
        this.#baseline=this.#value;
        this.#typed=false;
        if(old!==this.#value)this.#emit('change',old);
      });
      this.#paint();
    }
    get value(){return this.#value;}
    set value(val){this.#assign(val);}
    get count(){return this.#value.length;}
    get maxLength(){return cap;}
    get disabled(){return this.hasAttribute('disabled');}
    set disabled(on){this.toggleAttribute('disabled',Boolean(on));}
    get readOnly(){return this.hasAttribute('readonly');}
    set readOnly(on){this.toggleAttribute('readonly',Boolean(on));}
    focus(options){this.#r.editor.focus(options);}
    attributeChangedCallback(name,_old,next){
      if(!this.#r)return;
      if(name==='value')this.#assign(next);
      else this.#paint();
    }
    formDisabledCallback(off){this.#formDisabled=off;if(this.#r)this.#paint();}
    formResetCallback(){this.#assign(this.getAttribute('value'));}
    formStateRestoreCallback(saved){if(typeof saved==='string')this.#assign(saved);}
    #off(){return this.disabled||this.#formDisabled;}
    #assign(text){
      this.#value=normalize(text);
      this.#baseline=this.#value;
      this.#typed=false;
      this.#paint();
    }
    #paint(){
      const r=this.#r,off=this.#off();
      if(r.editor.value!==this.#value)r.editor.value=this.#value;
      r.editor.disabled=off;
      r.editor.readOnly=this.readOnly;
      r.stage.toggleAttribute('data-active',!off&&!this.readOnly&&r.editor.getRootNode().activeElement===r.editor);
      r.projection.toggleAttribute('data-empty',!this.#value);
      r.projected.textContent=this.#value||'CAPTION WINDOW';
      r.count.textContent=this.count+' / '+cap;
      this.#internals.setFormValue(off?null:this.#value);
    }
    #emit(type,previous){
      const detail=Object.freeze({value:this.#value,previous,count:this.count,limit:cap});
      this.dispatchEvent(new CustomEvent(type,{bubbles:true,composed:true,detail}));
    }
  }
  customElements.define(tag,SubtitleFrame);
})();
