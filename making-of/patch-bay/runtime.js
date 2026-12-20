/* Patch Bay · ColossusKit UI · MIT. Asset bundle authored from original Blender geometry. */
(() => {
  const art=/* @ASSETS@ */ null;
  const ins=['dialogue','music','effects'], outs=['monitor','record','house'];
  const label={dialogue:'Dialogue',music:'Music',effects:'Effects',monitor:'Monitor',record:'Record',house:'House'};
  const compact={dialogue:'Dial.',music:'Music',effects:'FX',monitor:'Mon.',record:'Rec.',house:'House'};
  const keys=(record)=>ins.filter(k=>Object.hasOwn(record,k));
  const encode=value=>JSON.stringify(Object.fromEntries(keys(value).map(k=>[k,value[k]])));
  const decode=input=>{
    let map=input;
    try{if(typeof map==='string')map=JSON.parse(map);}catch{return {};}
    if(!map||typeof map!=='object'||Array.isArray(map))return {};
    const pairs=[], used=new Set();
    for(const k of ins){
      const value=Object.hasOwn(map,k)?map[k]:null;
      if(outs.includes(value)&&!used.has(value)){used.add(value);pairs.push([k,value]);}
    }
    return Object.fromEntries(pairs);
  };
  const markup=`
    <style>
    :host{display:block;width:100%;min-width:0;color:#251d15;font:650 14px/1.4 system-ui,sans-serif}
    :host([hidden]){display:none}
    *{box-sizing:border-box}
    section{width:100%;container-type:inline-size}
    .stage{position:relative;width:100%;aspect-ratio:960/585;isolation:isolate;background:radial-gradient(ellipse at 46% 63%,#f6f0e6 0,#e4ddcd 73%,#cfc5b3 100%);box-shadow:inset 0 0 24px #51463538;--plug:7.15cqi}
    .body{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;user-select:none;filter:drop-shadow(0 clamp(2px,1.2cqi,9px) 8px #3b332958)}
    .cable-layer{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;overflow:visible}
    .cable{fill:none;stroke-linecap:round}
    .cable-edge{stroke:#221715;stroke-width:8.2}.cable-red{stroke:#b43525;stroke-width:5.3}.cable-shine{stroke:#e97855;stroke-width:1.5;opacity:.77}
    .pending{stroke:#e16f50;stroke-width:3.2;stroke-linecap:round;stroke-dasharray:3 8;fill:none}
    .fresh{stroke-dasharray:1;animation:thread .33s cubic-bezier(.17,.67,.31,1) both}
    @keyframes thread{0%{stroke-dashoffset:1}100%{stroke-dashoffset:0}}
    .socket{position:absolute;left:var(--sx);top:var(--sy);width:max(44px,11.0cqi);aspect-ratio:1;transform:translate(-50%,-50%);background:transparent;border:0;border-radius:50%;padding:0;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;z-index:2}
    .socket:after{content:"";position:absolute;left:50%;top:50%;width:85%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;border:1px solid transparent;pointer-events:none}
    .socket:hover:after{border-color:#a87762}
    .socket[data-armed]:after{border:2px dashed #df583e;box-shadow:0 0 0 2px #4b3026a8}
    .socket[data-open]:after{border:1px dotted #af826d}
    .socket[data-contact] img{animation:plug .24s cubic-bezier(.25,.65,.23,1)}
    @keyframes plug{0%{transform:translate(-50%,-57%) scale(1.13)}57%{transform:translate(-50%,-49%) scale(.96)}100%{transform:translate(-50%,-50%) scale(1)}}
    .socket:focus-visible,.tools button:focus-visible{outline:2px solid #bd3429;outline-offset:2px}
    .socket img{position:absolute;pointer-events:none;user-select:none;left:50%;top:50%;width:var(--plug);height:auto;transform:translate(-50%,-50%);filter:drop-shadow(1px 2px 1px #130c09a0)}
    .mobile-label{display:none}
    .socket:disabled{cursor:default}.socket:disabled:hover:after{border-color:transparent}
    .console{margin-top:.52em;padding-inline:1%;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.4em .55em;align-items:center}
    .console .line{margin:0;font-size:clamp(11px,2.32cqi,14px);line-height:1.35;color:#3f352b;overflow-wrap:anywhere}
    .tools{display:flex;gap:5px;justify-content:flex-end}
    .tools button{font:750 clamp(10px,2.13cqi,13px)/1.1 system-ui,sans-serif;border:1px solid #847263;border-radius:2px;background:#eee8de;color:#282018;padding:.43em .6em;height:34px;cursor:pointer}
    .tools button:disabled{opacity:.52;cursor:default}
    .links{grid-column:1/-1;font-size:clamp(10px,2.03cqi,12px);font-variant-numeric:tabular-nums;margin:0;line-height:1.25;color:#554a3e}
    .at{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    @container (max-width:450px){.mobile-label{display:block;position:absolute;left:var(--lx);top:var(--ly);width:11.9%;transform:translate(-50%,-50%);text-align:center;pointer-events:none;user-select:none;background:#ddd1ba;color:#33291d;border-radius:1px;font-size:clamp(7px,2.59cqi,10px);font-weight:820;line-height:1.16;text-transform:uppercase}.tools button{min-height:44px}}
    @media(prefers-reduced-motion:reduce){.socket[data-contact] img,.fresh{animation:none}.fresh{stroke-dasharray:none}}
    @media(forced-colors:active){.socket{outline:1px solid ButtonText}.socket:focus-visible,.tools button:focus-visible{outline-color:Highlight}.cable-red,.pending{stroke:Highlight}.console .line,.links{color:CanvasText}}
    </style>
    <section role="group" aria-label="Patch Bay" aria-describedby="bay-help">
      <div class="stage">
        <img class="body" alt="" draggable="false">
        <svg viewBox="0 0 960 585" class="cable-layer" aria-hidden="true" focusable="false"></svg>
        <div class="inputs" role="group" aria-label="Source sockets"></div>
        <div class="outputs" role="group" aria-label="Destination sockets"></div>
      </div>
      <div class="console">
        <p class="line" aria-hidden="true"></p>
        <div class="tools"><button class="remove" type="button">Disconnect</button><button class="undo" type="button">Undo</button></div>
        <p class="links"></p>
      </div>
      <p class="at" id="bay-help">Select a source, then a destination. Enter or Space activates a focused socket. Arrow keys move between sockets. Escape cancels a selected source. Choose an already patched source and use Disconnect to remove its cord. Undo restores the most recent routing change.</p>
      <span class="at" role="status" aria-live="polite"></span>
    </section>`;
  const NS='http://www.w3.org/2000/svg';
  const node=(name,attrs)=>{
    const el=document.createElementNS(NS,name);
    for(const [k,v]of Object.entries(attrs))el.setAttribute(k,v);
    return el;
  };
  let audio;
  function tip(host){
    if(!host.hasAttribute('sound')||host.hasAttribute('silent')||host.hasAttribute('muted')||window.Kaiju?.effectsMuted)return;
    try{
      const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return;
      audio??=new AC();if(audio.state==='suspended')audio.resume().catch(()=>{});
      const t=audio.currentTime;
      for(const [f,a,l] of [[370,.031,.065],[1288,.017,.048],[2117,.007,.037]]){
        const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';
        o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.69,t+l);
        g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(a,t+.004);g.gain.exponentialRampToValueAtTime(.00001,t+l);
        o.connect(g).connect(audio.destination);o.start(t);o.stop(t+l);
      }
    }catch{/* Sound is optional. */}
  }
  class PatchBay extends HTMLElement {
    static formAssociated=true;
    static observedAttributes=['value','disabled'];
    #internals;#svg;#line;#links;#status;#remove;#undo;#buttons=new Map();
    #value={};#armed=null;#history=null;#disabledForm=false;#ready=false;
    constructor(){
      super();this.#internals=this.attachInternals();
      this.attachShadow({mode:'open'}).innerHTML=markup;
      const s=this.shadowRoot;this.#svg=s.querySelector('svg');this.#line=s.querySelector('.line');this.#links=s.querySelector('.links');
      this.#status=s.querySelector('[role=status]');this.#remove=s.querySelector('.remove');this.#undo=s.querySelector('.undo');
      s.querySelector('.body').src=art.board;
      for(const [column,list,container] of [[0,ins,'.inputs'],[1,outs,'.outputs']]){
        list.forEach((id,i)=>{
          const button=document.createElement('button'),img=document.createElement('img');
          button.type='button';button.className='socket';button.dataset.socket=id;button.dataset.column=String(column);
          const [x,y]=art.proj.sockets[column][i];
          button.style.setProperty('--sx',x+'%');button.style.setProperty('--sy',y+'%');
          img.src=art.plug;img.alt='';img.draggable=false;img.hidden=true;button.append(img);
          button.addEventListener('click',()=>column ? this.#route(id) : this.#arm(id));
          button.addEventListener('animationend',()=>button.removeAttribute('data-contact'));
          const mobile=document.createElement('span');mobile.className='mobile-label';mobile.setAttribute('aria-hidden','true');mobile.textContent=compact[id];
          mobile.style.setProperty('--lx',column?'87.5297%':'12.4703%');mobile.style.setProperty('--ly',y+'%');
          s.querySelector(container).append(button,mobile);this.#buttons.set(id,button);
        });
      }
      this.#remove.addEventListener('click',()=>this.#disconnect());
      this.#undo.addEventListener('click',()=>this.#restore());
      s.querySelector('section').addEventListener('keydown',event=>this.#key(event));
    }
    connectedCallback(){if(!this.#ready){this.#ready=true;this.#value=decode(this.getAttribute('value'));}this.#sync(true);}
    attributeChangedCallback(name){if(name==='value')this.#reset(decode(this.getAttribute('value')));else{if(this.disabled)this.#armed=null;this.#sync();}}
    get value(){return {...this.#value};}
    set value(value){this.setAttribute('value',encode(decode(value)));}
    get disabled(){return this.hasAttribute('disabled');}
    set disabled(value){this.toggleAttribute('disabled',value);}
    formDisabledCallback(on){this.#disabledForm=on;if(on)this.#armed=null;this.#sync();}
    formResetCallback(){this.#reset(decode(this.getAttribute('value')));}
    formStateRestoreCallback(value){this.#reset(decode(value));}
    #reset(value){this.#value=value;this.#armed=null;this.#history=null;this.#sync(true);}
    #sync(write=false,fresh=null){
      const disabled=this.disabled||this.#disabledForm, selected=this.#armed;
      const inbound=Object.fromEntries(keys(this.#value).map(k=>[this.#value[k],k]));
      for(const [id,b] of this.#buttons){
        const source=ins.includes(id), other=source?this.#value[id]:inbound[id];
        const description=source?'source':'destination';
        b.disabled=disabled;
        b.setAttribute('aria-label',`${label[id]} ${description}${other?', patched to '+label[other]:''}`);
        b.toggleAttribute('data-armed',selected===id);
        b.toggleAttribute('data-open',!disabled&&!source&&!!selected);
        if(source)b.setAttribute('aria-pressed',String(selected===id));
        b.querySelector('img').hidden=!other;
      }
      this.#remove.disabled=disabled||!selected||!this.#value[selected];
      this.#undo.disabled=disabled||this.#history===null;
      this.#line.textContent=selected?`${label[selected]} armed. Pick a destination.`:'Choose a source, then a destination.';
      this.#links.textContent=keys(this.#value).length ? keys(this.#value).map(k=>`${label[k]} → ${label[this.#value[k]]}`).join(' · '):'No cords patched.';
      this.#cables(fresh);
      if(write)this.#internals.setFormValue(encode(this.#value));
    }
    #cables(fresh){
      const elements=[];
      for(const [i,k] of ins.entries()){
        const dest=this.#value[k];if(!dest)continue;
        const [sx,sy]=art.proj.sockets[0][i], [dx,dy]=art.proj.sockets[1][outs.indexOf(dest)];
        const ax=sx*9.6,ay=sy*5.85,bx=dx*9.6,by=dy*5.85;
        const sag=i===2?22:i===1?35:28;
        const path=`M ${ax} ${ay} C ${ax+144} ${ay+sag}, ${bx-160} ${by+sag+10}, ${bx} ${by}`;
        for(const cl of ['cable-edge','cable-red','cable-shine']){
          elements.push(node('path',{d:path,pathLength:'1',class:`cable ${cl}${k===fresh?' fresh':''}`}));
        }
      }
      if(this.#armed){
        const [px,py]=art.proj.sockets[0][ins.indexOf(this.#armed)],x=px*9.6,y=py*5.85;
        elements.push(node('path',{d:`M ${x+15} ${y-13} q 26 -21 48 -14`,class:'pending'}));
      }
      this.#svg.replaceChildren(...elements);
    }
    #arm(id){
      if(this.disabled||this.#disabledForm)return;
      this.#armed=this.#armed===id?null:id;this.#sync();
      this.#status.textContent=this.#armed?`${label[id]} armed. Pick a destination.`:'Patch cancelled.';
    }
    #route(to){
      if(this.disabled||this.#disabledForm)return;
      const from=this.#armed;
      if(!from){this.#status.textContent='Choose a source first.';return;}
      if(this.#value[from]===to){this.#armed=null;this.#sync();this.#status.textContent='That cord is already patched.';return;}
      const next={...this.#value};const displaced=keys(next).find(k=>next[k]===to);
      if(displaced)delete next[displaced];next[from]=to;
      this.#apply(next,'connect',from,`${label[from]} patched to ${label[to]}.${displaced?' '+label[displaced]+' disconnected.':''}`,true);
      for(const id of [from,to]){
        const b=this.#buttons.get(id);b.removeAttribute('data-contact');void b.offsetWidth;b.setAttribute('data-contact','');
      }
    }
    #disconnect(){
      const from=this.#armed;if(!from||!this.#value[from]||this.disabled||this.#disabledForm)return;
      const next={...this.#value};delete next[from];this.#apply(next,'disconnect',null,`${label[from]} disconnected.`,true);
      this.#buttons.get(from).focus({preventScroll:true});
    }
    #restore(){
      if(this.#history===null||this.disabled||this.#disabledForm)return;
      const previous=this.#history;this.#history=null;this.#apply(previous,'undo',null,'Previous routing restored.',false);
      this.#buttons.get(ins[0]).focus({preventScroll:true});
    }
    #apply(next,action,fresh,message,track){
      const previous=this.#value;if(track)this.#history={...previous};
      this.#value=decode(next);this.#armed=null;this.#sync(true,fresh);this.#status.textContent=message;tip(this);
      this.dispatchEvent(new CustomEvent('change',{bubbles:true,composed:true,detail:{value:this.value,previous:{...previous},action}}));
    }
    #key(event){
      if(event.key==='Escape'&&this.#armed){
        event.preventDefault();this.#armed=null;this.#sync();this.#status.textContent='Patch cancelled.';return;
      }
      const id=event.target.dataset?.socket;
      if(!id||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key))return;
      const side=ins.includes(id)?0:1, old=(side?outs:ins).indexOf(id);
      const column=event.key==='ArrowLeft'?0:event.key==='ArrowRight'?1:side;
      const row=Math.max(0,Math.min(2,old+(event.key==='ArrowUp'?-1:event.key==='ArrowDown'?1:0)));
      event.preventDefault();this.#buttons.get((column?outs:ins)[row]).focus({preventScroll:true});
    }
  }
  if(!customElements.get('kaiju-patch-bay'))customElements.define('kaiju-patch-bay',PatchBay);
})();
