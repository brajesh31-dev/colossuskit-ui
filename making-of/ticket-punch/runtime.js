(() => {
  const tag='kaiju-ticket-punch';
  if(customElements.get(tag))return;
  window.Kaiju ??= {};
  const ASSETS=__TICKET_ASSETS__, POINTS=__TICKET_POINTS__;
  const beat={approach:155,return:310,reset:320};
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  let sound;
  function tick(state){
    if(!('AudioContext' in window))return;
    try{
      sound??=new AudioContext();
      sound.resume().catch(()=>{});
      const t=sound.currentTime;
      for(const [frequency,level,tail] of (state?[[92,.052,.08],[448,.031,.045],[1364,.022,.034]]:[[206,.029,.045],[669,.015,.026]])){
        const v=sound.createOscillator(),g=sound.createGain();
        v.type='triangle';v.frequency.setValueAtTime(frequency,t);v.frequency.exponentialRampToValueAtTime(Math.max(42,frequency*.79),t+tail);
        g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+tail);
        v.connect(g).connect(sound.destination);v.start(t);v.stop(t+tail+.008);
      }
    }catch{}
  }
  class TicketPunch extends HTMLElement {
    static formAssociated=true;
    static observedAttributes=['value','ticket','disabled'];
    #internals; #shadow; #value=0; #epoch=0; #pending=false; #blocked=false; #anims=new Set();
    #arm; #ticket; #punch; #new; #note; #issue; #slot;
    constructor(){
      super();
      this.#internals=this.attachInternals();this.#shadow=this.attachShadow({mode:'open'});
      const [px,py]=POINTS.pivot,[gx,gy]=POINTS.grip,[tx,ty]=POINTS.ticket;
      this.#shadow.innerHTML=`
<style>
:host{display:block;width:100%;max-width:760px;box-sizing:border-box;color:#191713;isolation:isolate}
*{box-sizing:border-box}.frame{position:relative;width:100%;aspect-ratio:1120 / 660;overflow:hidden;background:#ede3d5;isolation:isolate}.frame:after{content:"";position:absolute;inset:0;z-index:8;pointer-events:none;box-shadow:inset 0 0 12px 2px #f5f1e7aa}
.plate,.arm{width:100%;height:100%;position:absolute;inset:0;object-fit:fill;pointer-events:none;user-select:none}.arm{z-index:3;transform-origin:${px}% ${py}%}
.ticket{position:absolute;z-index:2;left:${tx-12}%;top:${ty-7.2}%;width:24%;height:15%;transform:rotate(-3deg) skewX(-6deg);transform-origin:50% 8%;filter:drop-shadow(1px 3px 1.7px #110d07a0);pointer-events:none;user-select:none}
.ticket svg{display:block;width:100%;height:100%;overflow:visible}.ticket .hole{fill:#302923;opacity:0}.ticket .seal{opacity:0}.punched .hole,.punched .seal{opacity:1}
.ctrl{appearance:none;position:absolute;z-index:5;min-width:45px;min-height:45px;border:0;padding:0;cursor:pointer;background:none;touch-action:manipulation;color:#161411;font:italic 900 clamp(10px,2.3vw,17px)/1 "Arial Narrow",Arial,sans-serif;text-transform:uppercase}
.ctrl:focus-visible{outline:3px solid #9d2417;outline-offset:2px}.ctrl[aria-disabled=true],.ctrl:disabled{cursor:default}
.punch{left:${gx}%;top:${gy+1}%;translate:-50% -32%;width:21%;height:25%}.punch span{position:absolute;right:11%;bottom:9%;background:#b92c18;color:#fff6e6;border:1px solid #f8d8b3;padding:.42em .52em;box-shadow:2px 3px #241b16;transform:skew(-7deg);white-space:nowrap}
.punch:not(:disabled):not([aria-disabled=true]):hover span{background:#941d12}.punched+.arm+.punch span{background:#28231d;color:#efe1be}
.new{left:${tx-13}%;top:${ty+0.5}%;width:26%;height:20%}.new:disabled{display:none}.new span{position:absolute;left:-12%;bottom:-9%;background:#f3e5c7;color:#201a13;padding:.47em .5em;box-shadow:2px 2px #31251c;white-space:nowrap}
.dust{position:absolute;z-index:4;left:${tx+5}%;top:${ty-2}%;width:2.1%;aspect-ratio:1;background:#e7cc9e;border-radius:50%;pointer-events:none;opacity:0}
.status{width:1px;height:1px;overflow:hidden;position:absolute;clip-path:inset(50%);white-space:nowrap}
:host([disabled]) .frame{opacity:.7}
@media (prefers-reduced-motion:reduce){.arm,.ticket,.dust{transition:none}}
</style>
<div class="frame">
<img class="plate" alt="" draggable="false" width="1120" height="660" src="${ASSETS.booth}">
<div class="ticket" aria-hidden="true"><svg viewBox="0 0 284 95" preserveAspectRatio="none">
<path d="M3 3H281V35C272 35 272 59 281 59V92H3V59C12 59 12 35 3 35Z" fill="#e3cfaa" stroke="#45311e" stroke-width="3"/>
<rect x="14" y="10" width="254" height="73" rx="2" fill="none" stroke="#a7261b" stroke-width="2"/>
<path d="M55 11v72M210 11v72" stroke="#3e2b20" stroke-width="1" stroke-dasharray="3 3"/>
<text x="136" y="36" text-anchor="middle" font-family="Georgia,serif" font-size="20" font-weight="900" fill="#3b281a">BIJOU ADMIT ONE</text>
<text class="slot" x="132" y="64" text-anchor="middle" font-family="monospace" font-size="19" font-weight="700" letter-spacing="2" fill="#9b2419"></text>
<text x="35" y="54" text-anchor="middle" font-family="monospace" font-size="18" font-weight="700" fill="#392b20">07</text>
<circle class="hole" cx="234" cy="49" r="12" stroke="#7f5d37" stroke-width="2"/>
<text class="seal" x="251" y="71" text-anchor="middle" font-family="monospace" font-size="10" font-weight="800" fill="#a7261b" transform="rotate(-90 251 71)">PUNCHED</text></svg></div>
<img class="arm" alt="" draggable="false" width="1120" height="660" src="${ASSETS.handle}">
<button class="ctrl punch" type="button" aria-label="Punch ticket"><span>Punch</span></button>
<button class="ctrl new" type="button" aria-label="Insert a new ticket" disabled><span>New ticket</span></button>
<i class="dust" aria-hidden="true"></i></div><span class="status" role="status" aria-live="polite"></span>`;
      this.#arm=this.#shadow.querySelector('.arm');this.#ticket=this.#shadow.querySelector('.ticket');this.#punch=this.#shadow.querySelector('.punch');this.#new=this.#shadow.querySelector('.new');this.#slot=this.#shadow.querySelector('.slot');this.#note=this.#shadow.querySelector('.status');this.#issue=this.#shadow.querySelector('.dust');
      this.#punch.addEventListener('click',(e)=>this.#turn(1,e.detail===0));this.#new.addEventListener('click',(e)=>this.#turn(0,e.detail===0));
      this.#shadow.addEventListener('keydown',e=>{if(e.key==='Escape'&&this.#pending){e.preventDefault();this.#clear();this.#sync();}});
    }
    connectedCallback(){this.#sync();}
    disconnectedCallback(){this.#clear();}
    get value(){return this.#value;}
    set value(value){this.#clear();this.#value=Number(value)===1?1:0;this.#sync();}
    get ticket(){return (this.getAttribute('ticket')||'BALC C-07').replace(/[^a-z0-9 -]/gi,'').trim().slice(0,15).toUpperCase()||'BALC C-07';}
    get status(){return this.#value?'Ticket punched':'Ticket ready';}
    formResetCallback(){this.value=this.getAttribute('value')==='1'?1:0;}
    formStateRestoreCallback(state){this.value=state?1:0;}
    formDisabledCallback(blocked){this.#blocked=blocked;if(blocked)this.#clear();this.#sync();}
    attributeChangedCallback(name,old,next){if(!this.#punch||old===next)return;if(name==='value')this.value=next;else{if(name==='disabled'&&next!==null)this.#clear();this.#sync();}}
    #clear(){this.#epoch++;this.#pending=false;for(const a of this.#anims)a.cancel();this.#anims.clear();}
    #sync(){
      const blocked=this.#blocked||this.hasAttribute('disabled');
      this.#ticket.classList.toggle('punched',!!this.#value);
      this.#slot.textContent=this.ticket;
      this.#punch.disabled=blocked;this.#punch.setAttribute('aria-disabled',String(!!this.#value||this.#pending||blocked));
      this.#punch.querySelector('span').textContent=this.#value?'Punched':'Punch';
      this.#new.disabled=!this.#value||blocked;this.#new.setAttribute('aria-disabled',String(this.#pending||blocked));
      this.#note.textContent=this.status;
      this.#internals.setFormValue(this.#value?this.ticket:null,this.#value?'1':null);
    }
    #animate(el,frames,duration){
      if(reduced())return Promise.resolve();
      const a=el.animate(frames,{duration,fill:'none',easing:'cubic-bezier(.42,.1,.28,1)'});this.#anims.add(a);
      return a.finished.catch(()=>{}).finally(()=>this.#anims.delete(a));
    }
    async #turn(to, keyboard){
      if(this.#pending||this.#blocked||this.hasAttribute('disabled')||this.#value===to)return;
      const id=++this.#epoch;this.#pending=true;this.#sync();
      if(to)await this.#animate(this.#arm,[{transform:'rotate(0deg)'},{transform:'rotate(-2deg)',offset:.18},{transform:'rotate(17deg)'}],beat.approach);
      else await this.#animate(this.#ticket,[{opacity:1,transform:'rotate(-3deg) skewX(-6deg)'},{opacity:0,transform:'translateY(56%) rotate(4deg)'}],150);
      if(id!==this.#epoch||!this.isConnected)return;
      this.#value=to;this.#sync();
      if(!this.hasAttribute('silent')&&!window.Kaiju?.effectsMuted)tick(to);
      this.dispatchEvent(new Event('input',{bubbles:true,composed:true}));
      this.dispatchEvent(new CustomEvent('change',{detail:{value:to,ticket:this.ticket},bubbles:true,composed:true}));
      if(id!==this.#epoch||!this.isConnected)return;
      if(keyboard)(to?this.#new:this.#punch).focus({preventScroll:true});
      if(to){
        this.#animate(this.#issue,[{opacity:1,transform:'translate(0,0) rotate(-20deg)'},{opacity:.9,offset:.18},{opacity:0,transform:'translate(82%,320%) rotate(186deg)'}],325);
        await this.#animate(this.#arm,[{transform:'rotate(17deg)'},{transform:'rotate(19deg)',offset:.12},{transform:'rotate(-2deg)',offset:.64},{transform:'rotate(0)' }],beat.return);
      }else await this.#animate(this.#ticket,[{opacity:.25,transform:'translateY(42%) rotate(4deg)'},{opacity:1,transform:'rotate(-3deg) skewX(-6deg)'}],beat.reset);
      if(id===this.#epoch){this.#pending=false;this.#sync();}
    }
  }
  customElements.define(tag,TicketPunch);
})();
