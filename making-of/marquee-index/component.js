(() => {
  'use strict';
  const tag='kaiju-marquee-index';
  if(customElements.get(tag))return;
  const scenes=/* ARTWORK */ null;
  const titles=[
    {id:'fog-bay',title:'Fog at Bay 7',time:'4:20'},
    {id:'midnight-molt',title:'Midnight Molt',time:'6:10'},
    {id:'long-shadow',title:'The Long Shadow',time:'8:45'},
  ];
  const lookup=id=>titles.find(row=>row.id===id);
  const downloads=Object.values(scenes).map(src=>{const i=new Image();i.src=src;return i;});
  class MarqueeIndex extends HTMLElement {
    static formAssociated=true;
    static observedAttributes=['value','disabled'];
    #internals;
    #r;
    #value='';
    #formDisabled=false;
    #animation=[];
    constructor(){
      super();
      this.#internals=this.attachInternals();
      const root=this.attachShadow({mode:'open'});
      root.innerHTML=`
      <style>
        :host{display:block;width:100%;container-type:inline-size;background:#ebe6da;color:#211d18;font:1rem system-ui,sans-serif}
        *{box-sizing:border-box}
        [hidden]{display:none!important}
        .stage{position:relative;isolation:isolate;aspect-ratio:900/520;overflow:hidden;background:#c5c1b8}
        .art,.before{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;user-select:none}
        .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
        .search-zone,.result,.empty{position:absolute;left:37.5%;width:51%;height:max(12%,44px);transform:translateY(-50%);border:1px solid transparent}
        .search-zone{top:33.45%;display:flex;align-items:center;gap:.38em;border-radius:3px;padding:0 .56em;color:#27231e;font-size:clamp(.73rem,2.25cqw,1.02rem);font-weight:800}
        .search-zone>span[aria-hidden]{font-size:.76em;text-transform:uppercase;letter-spacing:.10em;border-inline-end:1px solid #8d8575;padding-inline-end:.55em}
        .search-zone:focus-within{outline:2px solid #302318;outline-offset:-3px}
        .search-zone input{font:inherit;font-weight:550;width:100%;min-width:0;height:100%;min-height:44px;background:transparent;border:0;outline:none;color:#28231b;padding:0 .35em;touch-action:manipulation}
        .search-zone input::placeholder{color:#433b31;opacity:.95}
        .search-zone input::-webkit-search-cancel-button{cursor:pointer}
        .result,.empty{padding:0 3.7% 0 5.9%;display:flex;align-items:center;gap:.35em;text-align:left;color:#211e19;background:transparent;border-radius:3px;font:750 clamp(.72rem,2.34cqw,1.16rem)/1.15 system-ui,sans-serif}
        .result{cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;justify-content:space-between;text-shadow:0 1px #f8ecd391}
        .result[data-row="0"],.empty{top:47.95%}
        .result[data-row="1"]{top:61.75%}
        .result[data-row="2"]{top:75.73%}
        .result span{white-space:nowrap}
        .result .time{font-size:.72em;text-transform:uppercase;letter-spacing:.06em;font-weight:700;color:#454036}
        .result:hover .title,.result[aria-pressed=true] .title{text-decoration:underline;text-underline-offset:.21em}
        .result[aria-pressed=true]{color:#811d0d}
        .result:focus-visible{outline:2px solid #392c22;outline-offset:-3px}
        .result:disabled{cursor:default;opacity:.68}
        .empty{font-size:clamp(.65rem,2cqw,.96rem);color:#453b30}
        .caption{margin:0;padding:.55em .7em;text-align:center;background:#ede7da;color:#2b221a;font-size:.84rem;line-height:1.32}
        @container(max-width:530px){.stage{aspect-ratio:1.18}}
        @container(max-width:345px){.result .time{display:none}}
        @media(prefers-reduced-motion:reduce){.result{animation:none}}
      </style>
      <div class="stage">
        <img class="art" alt="" draggable="false"><img class="before" alt="" draggable="false" hidden>
        <label class="search-zone"><span aria-hidden="true">Find</span><span class="sr">Find a screening</span>
          <input type="search" placeholder="Search titles" autocomplete="off" spellcheck="false">
        </label>
        <div class="results" role="group" aria-label="Screening titles">
          ${titles.map((r,i)=>`<button class="result" data-id="${r.id}" data-row="${i}" type="button" aria-pressed="false" aria-description="Showtime ${r.time} PM"><span class="title">${r.title}</span><span class="time" aria-hidden="true">${r.time}</span></button>`).join('')}
          <div class="empty" hidden>No titles match</div>
        </div>
      </div>
      <p class="caption" role="status"></p>`;
      const q=s=>root.querySelector(s);
      this.#r={art:q('.art'),before:q('.before'),field:q('input'),results:q('.results'),buttons:[...root.querySelectorAll('.result')],empty:q('.empty'),status:q('.caption')};
      this.#r.field.addEventListener('input',e=>{e.stopPropagation();this.#cancel();this.#paint();});
      this.#r.field.addEventListener('change',e=>e.stopPropagation());
      this.#r.field.addEventListener('keydown',e=>{
        if(e.isComposing)return;
        const visible=this.#visible();
        if(e.key==='ArrowDown'||e.key==='ArrowUp'){
          if(!visible.length)return;
          e.preventDefault();
          (e.key==='ArrowDown'?visible[0]:visible.at(-1)).focus();
        }else if(e.key==='Enter'){
          e.preventDefault();
          if(visible.length===1&&e.isTrusted)this.#commit(visible[0]);
        }
      });
      this.#r.buttons.forEach(b=>{
        b.addEventListener('click',e=>{if(e.isTrusted)this.#commit(b);});
        b.addEventListener('keydown',e=>{
          const visible=this.#visible(), here=visible.indexOf(b);
          let pick;
          if(e.key==='ArrowDown')pick=visible[(here+1)%visible.length];
          if(e.key==='ArrowUp')pick=visible[(here+visible.length-1)%visible.length];
          if(e.key==='Home')pick=visible[0];
          if(e.key==='End')pick=visible.at(-1);
          if(e.key==='Escape')pick=this.#r.field;
          if(pick){e.preventDefault();pick.focus();}
        });
      });
      this.#paint();
    }
    get value(){return this.#value;}
    set value(id){this.#set(id);}
    get query(){return this.#r.field.value;}
    get status(){return this.#r.status.textContent;}
    get disabled(){return this.hasAttribute('disabled');}
    set disabled(on){this.toggleAttribute('disabled',Boolean(on));}
    attributeChangedCallback(name,_old,next){
      if(!this.#r)return;
      if(name==='value')this.#set(next);
      else {this.#cancel();this.#paint();}
    }
    formDisabledCallback(off){this.#formDisabled=off;this.#cancel();this.#paint();}
    formResetCallback(){this.#r.field.value='';this.#set(this.getAttribute('value'));}
    formStateRestoreCallback(saved){if(typeof saved==='string')this.#set(saved);}
    disconnectedCallback(){this.#cancel();}
    #visible(){return this.#r.buttons.filter(b=>!b.hidden&&!b.disabled);}
    #matches(row){return this.query.toLowerCase().trim().split(/\s+/).every(piece=>row.title.toLowerCase().includes(piece));}
    #scene(){
      const chosen=lookup(this.#value);
      return chosen&&this.#matches(chosen)?this.#value:'idle';
    }
    #set(id){
      this.#value=lookup(id)?.id??'';
      this.#cancel();
      this.#paint();
    }
    #paint(){
      const r=this.#r,off=this.#formDisabled||this.disabled;
      r.field.disabled=off;
      let matches=0;
      r.buttons.forEach((b,i)=>{
        b.hidden=!this.#matches(titles[i]);
        b.disabled=off;
        b.setAttribute('aria-pressed',String(b.dataset.id===this.#value));
        if(!b.hidden)matches++;
      });
      r.empty.hidden=matches>0;
      const src=scenes[this.#scene()];
      if(r.art.getAttribute('src')!==src)r.art.src=src;
      const chosen=lookup(this.#value);
      const summary=(matches===0?'No screenings match.':matches+' screening'+(matches===1?'':'s')+' shown.');
      const status=summary+(chosen?' Selected: '+chosen.title+'.':'');
      if(r.status.textContent!==status)r.status.textContent=status;
      this.#internals.setFormValue(!off&&chosen?chosen.id:null);
    }
    #cancel(){
      this.#animation.forEach(a=>a.cancel());
      this.#animation=[];
      this.#r.before.hidden=true;
    }
    #commit(button){
      const id=button.dataset.id;
      if(button.disabled||button.hidden||id===this.#value)return;
      const previous=this.#value, from=this.#scene();
      this.#set(id);
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const before=this.#r.before;
        before.src=scenes[from];before.hidden=false;
        const fade=before.animate([{opacity:1},{opacity:0}],{duration:250,easing:'ease-out'});
        fade.onfinish=()=>{before.hidden=true;};
        const settle=button.animate([
          {translate:'0 1px'},{translate:'0 -1px',offset:.58},{translate:'0 0'}
        ],{duration:255,easing:'ease-out'});
        this.#animation=[fade,settle];
      }
      const detail=Object.freeze({value:id,previous,title:lookup(id).title});
      this.dispatchEvent(new CustomEvent('input',{detail,bubbles:true,composed:true}));
      this.dispatchEvent(new CustomEvent('change',{detail,bubbles:true,composed:true}));
    }
  }
  customElements.define(tag,MarqueeIndex);
})();
