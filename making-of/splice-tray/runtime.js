/* Splice Tray · ColossusKit UI · MIT. Browser art embedded by bundle.mjs. */
(() => {
  const art=/* @ASSETS@ */ null;
  const ids=['a','b','c'],names={a:'Reel A',b:'Reel B',c:'Reel C'};
  const parse=value=>{
    const list=String(value??'').toLowerCase().split(',').map(x=>x.trim());
    return list.length===3&&new Set(list).size===3&&list.every(id=>ids.includes(id))?list:[...ids];
  };
  const markup=`
    <style>
      :host{display:block;width:100%;min-width:0;color:#221d17;font-family:system-ui,sans-serif}
      :host([hidden]){display:none}
      *{box-sizing:border-box}
      .stage{width:100%;position:relative;aspect-ratio:960/545;isolation:isolate;container-type:inline-size;background:radial-gradient(ellipse at 47% 72%,#f5f2ea 0,#e4dfd3 75%,#d2cbba 100%);box-shadow:inset 0 0 24px #554e3b39}
      .case{display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none;user-select:none;filter:drop-shadow(0 clamp(2px,1.2cqi,9px) 8px #3c352b57)}
      .tin,.well{position:absolute;top:var(--y);left:var(--x);width:${art.geometry.tinWidthPct}%;aspect-ratio:370/351;transform:translate(-50%,-50%);border-radius:50%;padding:0}
      .well{width:20.3%;aspect-ratio:1.11;border:1px solid transparent;pointer-events:none;transform:translate(-50%,-43%)}
      .well[data-drop]{border:2px solid #ce311f;box-shadow:0 0 0 2px #f5dfc2,inset 0 0 10px #a8231439;z-index:2}
      .tin{background:none;border:0;cursor:grab;touch-action:none;transition:left .2s cubic-bezier(.19,.68,.41,1),transform .15s ease-out;z-index:1}
      .tin>img{display:block;width:100%;height:100%;user-select:none;pointer-events:none;filter:drop-shadow(1px 4px 2px #130e08b8)}
      .tin:active{transform:translate(-50%,-48%) scale(.98)}
      .tin[data-held]{transform:translate(calc(-50% + var(--dx,0px)),calc(-55% + var(--dy,0px))) rotate(-5deg) scale(1.045);cursor:grabbing;z-index:5}
      .tin[data-held] img{filter:drop-shadow(3px 10px 4px #110d078f)}
      .tin[data-held]::after{content:"";position:absolute;left:37%;right:37%;bottom:10%;height:3px;background:#c63524;border-radius:4px;pointer-events:none}
      .tin[data-dragging]{transition:none}
      .tin:focus-visible{outline:3px solid #b52d22;outline-offset:1px;z-index:4}
      .tin[data-land]{animation:contact .34s cubic-bezier(.23,.56,.38,1)}
      .tin:disabled{cursor:default}
      @keyframes contact{0%{transform:translate(-50%,-58%) scale(1.03)}36%{transform:translate(-50%,-47%) scale(.975)}68%{transform:translate(-50%,-52%) scale(1.011)}100%{transform:translate(-50%,-50%)}}
      .railnote{position:absolute;bottom:3.3%;inset-inline:8%;margin:0;pointer-events:none;font-weight:700;text-align:center;letter-spacing:.135em;text-transform:uppercase;font-size:clamp(8px,2.13cqi,13px);color:#363029}
      .at{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
      @media(prefers-reduced-motion:reduce){.tin{transition:none}.tin[data-land]{animation:none}.tin[data-held]{transform:translate(calc(-50% + var(--dx,0px)),calc(-50% + var(--dy,0px)))}}
      @media(forced-colors:active){.tin{outline:1px solid ButtonText;background-color:ButtonFace}.tin:focus-visible,.well[data-drop]{outline:2px solid Highlight}.railnote{color:CanvasText}}
    </style>
    <section class="stage" role="group" aria-label="Splice Tray reel order" aria-describedby="help">
      <img class="case" alt="" draggable="false"><p aria-hidden="true" class="railnote">Lift a reel · Drop to splice</p>
      <p id="help" class="at">Drag a film tin to a new slot, or choose the source and destination. With the keyboard, Space or Enter lifts a tin. Left and Right select a slot, then Space or Enter places it. Escape cancels.</p>
      <span class="at" role="status" aria-live="polite"></span>
    </section>`;
  let audio;
  function metalTap(el){
    if(el.hasAttribute('muted')||el.hasAttribute('silent')||window.Kaiju?.effectsMuted||!el.hasAttribute('sound'))return;
    try{
      const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return;
      audio??=new AC();if(audio.state==='suspended')audio.resume().catch(()=>{});
      const t=audio.currentTime;
      for(const [f,a,d] of [[121,.05,.059],[938,.025,.097],[1613,.016,.06]]){
        const o=audio.createOscillator(),g=audio.createGain();o.type='triangle';
        o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.89,t+d);
        g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(a,t+.004);g.gain.exponentialRampToValueAtTime(.00001,t+d);
        o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d);
      }
    }catch{/* No sound is a valid state. */}
  }
  function move(list,id,target){const draft=list.filter(item=>item!==id);draft.splice(target,0,id);return draft;}
  class SpliceTray extends HTMLElement{
    static formAssociated=true;
    static observedAttributes=['value','disabled'];
    #internals;#stage;#status;#order=[...ids];#tins=new Map();#wells=[];#hold=null;#pointer=null;#inactive=false;#ready=false;#ignore=false;
    constructor(){
      super();this.#internals=this.attachInternals();
      this.attachShadow({mode:'open'}).innerHTML=markup;
      this.#stage=this.shadowRoot.querySelector('section');this.#status=this.#stage.querySelector('[role=status]');
      this.#stage.querySelector('.case').src=art.case;
      art.geometry.slots.forEach(([x,y],i)=>{
        const w=document.createElement('i');w.className='well';w.setAttribute('aria-hidden','true');w.style.setProperty('--x',x+'%');w.style.setProperty('--y',y+'%');this.#stage.append(w);this.#wells.push(w);
        const b=document.createElement('button'),pic=document.createElement('img'),id=ids[i];
        b.type='button';b.className='tin';b.dataset.reel=id;pic.src=art.tins[i];pic.draggable=false;pic.alt='';
        b.append(pic);this.#stage.append(b);this.#tins.set(id,b);
      });
      for(const name of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','focusout','keydown','click','animationend'])this.#stage.addEventListener(name,event=>this.#respond(event));
    }
    connectedCallback(){if(!this.#ready){this.#ready=true;this.#order=parse(this.getAttribute('value'));}this.#render(true);}
    disconnectedCallback(){this.#cancel();}
    attributeChangedCallback(name){if(name==='value'){this.#cancel();this.#order=parse(this.getAttribute('value'));this.#render(true);}else{if(this.disabled)this.#cancel();this.#render();}}
    get value(){return this.#order.join(',');}
    set value(value){this.setAttribute('value',value);}
    get disabled(){return this.hasAttribute('disabled');}
    set disabled(on){this.toggleAttribute('disabled',on);}
    formDisabledCallback(on){this.#inactive=on;if(on)this.#cancel();this.#render();}
    formResetCallback(){this.#cancel();this.#order=parse(this.getAttribute('value'));this.#render(true);}
    formStateRestoreCallback(value){this.#cancel();this.#order=parse(value);this.#render(true);}
    #render(committed=false){
      const h=this.#hold, target=h?.target, draft=h&&target!=null?move(this.#order,h.id,target):this.#order;
      for(const [id,b] of this.#tins){
        const at=this.#order.indexOf(id), actual=h?.id===id&&h.mode==='drag'?at:draft.indexOf(id), [x,y]=art.geometry.slots[actual];
        b.style.setProperty('--x',x+'%');b.style.setProperty('--y',y+'%');
        b.setAttribute('aria-label',`${names[id]}, slot ${at+1} of 3`);b.setAttribute('aria-pressed',String(h?.id===id));
        b.toggleAttribute('data-held',h?.id===id);b.toggleAttribute('data-dragging',h?.id===id&&h.mode==='drag');
        b.disabled=this.disabled||this.#inactive;
      }
      this.#wells.forEach((w,i)=>w.toggleAttribute('data-drop',!!h&&target===i&&this.#order.indexOf(h.id)!==i));
      if(committed){
        const list=[...this.#stage.querySelectorAll('button')];
        if(this.#order.some((id,i)=>id!==list[i]?.dataset.reel)){
          const focus=this.shadowRoot.activeElement;for(const id of this.#order)this.#stage.append(this.#tins.get(id));focus?.focus({preventScroll:true});
        }
        this.#internals.setFormValue(this.value);
      }
    }
    #pick(id,mode){
      const start=this.#order.indexOf(id);this.#hold={id,mode,target:start};this.#tins.get(id).removeAttribute('data-land');
      this.#render();this.#status.textContent=`${names[id]} lifted. Choose a slot.`;
    }
    #release(){
      if(!this.#pointer)return;
      const {id,number}=this.#pointer;this.#pointer=null;
      const b=this.#tins.get(id);b.style.removeProperty('--dx');b.style.removeProperty('--dy');
      if(b.hasPointerCapture(number))b.releasePointerCapture(number);
    }
    #cancel(spoken=false){
      if(!this.#hold&&!this.#pointer)return;if(this.#pointer)this.#ignore=true;
      this.#hold=null;this.#release();this.#render();
      if(spoken)this.#status.textContent='Reorder cancelled.';
    }
    #set(target){
      const {id}=this.#hold, start=this.#order.indexOf(id),previous=this.value;
      this.#hold=null;this.#release();
      if(start===target){this.#render();this.#status.textContent=`${names[id]} returned to slot ${start+1}.`;return;}
      this.#order=move(this.#order,id,target);this.#render(true);
      this.#tins.get(id).setAttribute('data-land','');
      this.#status.textContent=`${names[id]} placed in slot ${target+1}. Order: ${this.#order.map(k=>names[k]).join(', ')}.`;
      metalTap(this);
      this.dispatchEvent(new CustomEvent('change',{bubbles:true,composed:true,detail:{value:this.value,previous,order:[...this.#order]}}));
    }
    #slot(x,y){
      const b=this.#stage.getBoundingClientRect(),px=(x-b.left)*100/b.width,py=(y-b.top)*100/b.height;
      if(px<6||px>94||py<33||py>88)return null;
      return px<35.7?0:px>64.3?2:1;
    }
    #respond(event){
      const b=event.target.closest?.('button');if(!b||b.disabled)return;
      const id=b.dataset.reel,h=this.#hold,p=this.#pointer;
      switch(event.type){
        case 'pointerdown':
          if(event.button!==0||!event.isPrimary||p)return;
          this.#ignore=false;b.focus({preventScroll:true});
          this.#pointer={id,number:event.pointerId,x:event.clientX,y:event.clientY,drag:false};b.setPointerCapture(event.pointerId);
          break;
        case 'pointermove':
          if(p?.number!==event.pointerId)return;
          if(!p.drag&&Math.hypot(event.clientX-p.x,event.clientY-p.y)<6)return;
          if(!p.drag){p.drag=true;this.#pick(id,'drag');}
          b.style.setProperty('--dx',(event.clientX-p.x)+'px');b.style.setProperty('--dy',(event.clientY-p.y)+'px');
          this.#hold.target=this.#slot(event.clientX,event.clientY);this.#render();break;
        case 'pointerup':
          if(p?.number!==event.pointerId)return;
          if(p.drag){this.#ignore=true;const at=this.#slot(event.clientX,event.clientY);if(at===null)this.#cancel(true);else this.#set(at);}
          else this.#release();
          break;
        case 'pointercancel':case 'lostpointercapture':
          if(p?.number===event.pointerId)this.#cancel(true);break;
        case 'click':
          if(this.#ignore&&event.detail){this.#ignore=false;return;}
          if(!h)this.#pick(id,event.detail?'tap':'keys');
          else if(event.detail&&h.id!==id){
            const at=this.#slot(event.clientX,event.clientY);this.#set(at??this.#order.indexOf(id));
          }else if(h.id!==id)this.#set(this.#order.indexOf(id));
          else this.#set(h.target);
          break;
        case 'focusout':
          if(h&&h.mode!=='drag'&&!this.#stage.contains(event.relatedTarget))this.#cancel();
          break;
        case 'keydown':
          if(event.key==='Escape'&&(h||p)){event.preventDefault();this.#cancel(true);return;}
          if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)||h?.mode==='drag')return;
          event.preventDefault();
          const at=h?.target??this.#order.indexOf(id), next=event.key==='Home'?0:event.key==='End'?2:Math.max(0,Math.min(2,at+(event.key==='ArrowLeft'?-1:1)));
          if(h){h.target=next;this.#render();this.#status.textContent=`Slot ${next+1} selected for ${names[h.id]}.`;}
          else this.#tins.get(this.#order[next]).focus();
          break;
        case 'animationend':b.removeAttribute('data-land');
      }
    }
  }
  if(!customElements.get('kaiju-splice-tray'))customElements.define('kaiju-splice-tray',SpliceTray);
})();
