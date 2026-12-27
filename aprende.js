/* Círculos Music · Aprende
   La rueda enseña: cada paso pide tocar algo y se escucha el resultado.
   Lecciones (STEPS) y tres herramientas: crear una canción, sacarla de oído y encontrar el círculo de una canción. */
(()=>{
'use strict';
const {KEYSETS,MODES,PC,LATIN,QUALITY}=window.Teoria,B=window.Banda,U=window.Anillo.util;
const TAU=Math.PI*2,$=id=>document.getElementById(id),wait=ms=>new Promise(r=>setTimeout(r,ms));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
let latin=(()=>{try{return localStorage.getItem('circulos-notation')==='latin';}catch(e){return false;}})();
const el={wheel:$('rueda'),hub:$('hub'),row:$('chordRow'),ring:$('keyRing'),panel:$('panel'),hand:$('hand'),btn:$('lessonBtn'),name:$('lessonName')};

/* ───────── Teoría ───────── */
const S={mode:'major',key:0,sel:-1,path:null,at:-1,fam:false,glow:{},dim:null,marks:new Set(),ring:false,hub:null};
const key=()=>KEYSETS[S.mode][S.key];
const note=n=>(latin?LATIN[n[0]]:n[0])+n.slice(1).replace(/#/g,'♯').replace(/b/g,'♭');
const chord=i=>{const r=key().scale[i],q=MODES[S.mode].qualities[i];return{i,root:r,pc:PC[r],q};};
const sym=c=>note(c.root)+(c.q==='minor'?'m':c.q==='diminished'?'°':'');
const symI=i=>sym(chord(i));
const keyName=(m=S.mode,k=S.key)=>`${note(KEYSETS[m][k].tonic)} ${MODES[m].label}`;
const FAMS=['Casa','Salida','Tensión'],FAM={major:[0,1,0,1,2,0,2],minor:[0,1,0,1,2,1,2]},fam=i=>FAM[S.mode][i];
const FCOL=[['#9ecbff','#2a5fa8'],['#cbb4ff','#5540a0'],['#ffaedb','#8c3672']].map(p=>p.map(U.hex));
/* A dónde suele seguir cada acorde (1 = lo más usado) */
const NEXT={major:[{4:1,3:1,5:.9,1:.5},{4:1,3:.5},{5:1,3:.9},{4:1,0:.9,5:.4},{0:1,5:.9,3:.5},{3:1,4:.8,1:.7},{0:1,5:.4}],
  minor:[{5:1,6:1,3:.8,2:.6},{4:1,0:.5},{5:1,6:.9},{0:1,4:.8,6:.8},{0:1,5:.8},{6:1,2:.9,3:.5},{0:1,2:.8,5:.6}]};
const JOYAS={major:[[0,4,5,3],[0,5,3,4],[5,3,0,4],[0,3,4,3],[0,2,3,4],[3,4,2,5],[0,3,5,4],[1,4,0,5]],minor:[[0,5,2,6],[0,6,5,6],[0,3,6,2],[0,3,4,0],[5,6,0,0],[0,2,6,3]]};

/* ───────── La rueda ───────── */
const place={x:0,y:0,L:0,to:null};let homeX=0,vis=null;
function layout(){
  const W=innerWidth,H=innerHeight,x0=homeX=$('learnView').getBoundingClientRect().left,side=W>=900||(W>H&&W>=640);
  document.body.classList.toggle('panel-side',side);
  const top=el.btn.getBoundingClientRect().bottom+(H<520?0:8),pw=side?el.panel.offsetWidth+28:0,bottom=side?H-26:H-el.panel.offsetHeight-14;
  const w=W-x0-pw,h=bottom-top;
  place.to={x:x0+w/2,y:top+h/2,L:Math.max(52,Math.min(w/2-10,h/2-4,W>=900?400:330)/1.54)};
  if(!place.L||reduced.matches){Object.assign(place,place.to);stage();}
  vis?.poke();
}
function stage(){const s=el.wheel.style;s.setProperty('--x',(place.x-homeX).toFixed(1)+'px');s.setProperty('--y',place.y.toFixed(1)+'px');s.setProperty('--L',place.L.toFixed(2)+'px');}
/* El camino: une los acordes en orden y forma un dibujo que es igual en cualquier tonalidad */
const cam={t:0};
function drawPath(c,s,L,p,dt){
  if(!S.path||S.path.length<2){cam.t=0;return;}
  cam.t=Math.min(1,cam.t+dt/(.28*S.path.length));
  const P=S.path.map(i=>{const a=i*TAU/7-TAU/4;return[Math.cos(a)*L*.66,Math.sin(a)*L*.66];}),closed=S.loop!==false,n=closed?P.length:P.length-1,upto=cam.t*n;
  c.lineCap=c.lineJoin='round';
  for(let i=0;i<n&&i<upto;i++){const a=P[i],b=P[(i+1)%P.length],f=Math.min(1,upto-i),x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,on=S.at===i;
    const g=c.createLinearGradient(a[0],a[1],b[0],b[1]);g.addColorStop(0,U.rgb(U.loop(p.bar,S.path[i]/7),on?1:.5));g.addColorStop(1,U.rgb(U.loop(p.bar,S.path[(i+1)%P.length]/7),on?1:.5));
    c.strokeStyle=g;c.lineWidth=L*(on?.034:.022);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(x,y);c.stroke();}
  P.forEach((q,i)=>{if(i>upto)return;const on=S.at===i;c.fillStyle=U.rgb(p.on);c.beginPath();c.arc(q[0],q[1],L*(on?.058+.012*Math.sin(s.T*7):.034),0,TAU);c.fill();});
}
vis=window.Anillo($('vis'),{
  frame(dt){
    const t=place.to;if(t){const e=1-Math.exp(-dt*9);let move=false;for(const k of ['x','y','L']){const d=t[k]-place[k];if(Math.abs(d)>.05){place[k]+=d*e;move=true;}else place[k]=t[k];}if(move){stage();vis?.poke(300);}}
    if(S.path||Object.keys(S.glow).length||S.fam)vis?.poke(500);
    const r=$('vis').getBoundingClientRect();return{x:place.x-r.left,y:place.y-r.top,L:place.L};
  },
  look:(i,dark)=>({c:S.fam?FCOL[fam(i)][dark?1:0]:null,a:S.dim&&!S.dim.includes(i)?.3:1,g:S.glow[i]||0}),
  over:drawPath
});
vis.marks=S.marks;
new ResizeObserver(layout).observe(el.panel);addEventListener('resize',layout);

el.ring.innerHTML=[0,1].map(r=>Array.from({length:12},(_,i)=>`<button type="button" class="key-btn${r?' in':''}" data-slot="${r*12+i}" style="--i:${i}"></button>`).join('')).join('');
el.row.innerHTML=Array.from({length:7},(_,i)=>`<button type="button" class="bar" data-degree="${i}" style="--i:${i}"><span class="bar-name"></span></button>`).join('');
const slotChord=s=>{const m=s<12?'major':'minor',k=KEYSETS[m][s<12?s:(s+3)%12];return{root:k.tonic,pc:PC[k.tonic],q:m};};
function paint(){
  [...el.row.children].forEach((b,i)=>{const t=S.mystery?.hide?'?':symI(i);b.firstChild.textContent=t;b.style.setProperty('--n',t.length);b.classList.toggle('active',i===S.sel);b.style.setProperty('--o',S.dim&&!S.dim.includes(i)&&i!==S.sel?.38:1);b.setAttribute('aria-label',`${note(chord(i).root)} ${QUALITY[chord(i).q]}, ${FAMS[fam(i)].toLowerCase()}`);});
  [...el.ring.children].forEach((b,s)=>{const c=slotChord(s),t=sym(c),on=S.marks.has(s);b.textContent=t;b.style.setProperty('--n',t.length);b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
  el.row.hidden=S.ring;el.ring.hidden=!S.ring;vis.k=S.ring?1:0;vis.i=S.sel;if(S.sel>=0&&!S.ring)vis.to=S.sel*TAU/7-TAU/4;
  const h=S.hub?S.hub():S.sel>=0?{t:symI(S.sel),s:S.fam?FAMS[fam(S.sel)]:[0,2,4].map(d=>note(key().scale[(S.sel+d)%7])).join('&ensp;')}:{t:note(key().tonic),s:MODES[S.mode].label};
  const html=`<strong style="--n:${h.t.replace(/&[^;]+;/g,'x').length}"${h.c?` class="${h.c}"`:''}>${h.t}</strong><span>${h.s||''}</span>`;
  if(el.hub._h!==html){el.hub._h=html;el.hub.innerHTML=html;el.hub.classList.remove('in');void el.hub.offsetWidth;el.hub.classList.add('in');}
  document.body.classList.toggle('has-path',!!S.path);document.body.classList.toggle('is-ring',S.ring);
  vis.poke();
}
const wave=(c=.1)=>{if(!reduced.matches){vis.wave.push({t:0,c},{t:-.16,c:c+.25});vis.poke(1600);}};
const reset=()=>{Object.assign(S,{path:null,at:-1,fam:false,glow:{},dim:null,ring:false,hub:null,mystery:null,loop:true});};
const setKey=(m,k)=>{S.mode=m;S.key=(k+12)%12;};
const sel=i=>{S.sel=i;paint();};
const hear=(i,x)=>B.acorde(chord(i),S.inst||'piano',x);

/* Tocar en cualquier punto de la rueda; al deslizar suenan los acordes seguidos */
let onPick=null,onMark=null,onHub=null;
(()=>{
  let drag=null,tapped=0;
  const at=e=>{const dx=e.clientX-place.x,dy=e.clientY-place.y,r=Math.hypot(dx,dy)/place.L,a=(Math.atan2(dy,dx)+TAU/4+TAU)%TAU;
    if(S.ring)return r>.54&&r<1.42?(r<.893?12:0)+Math.round(a/(TAU/12))%12:-1;return r>.76&&r<1.52?Math.round(a/(TAU/7))%7:-1;};
  const go=(i,slide)=>{idle();S.ring?(!slide&&onMark?.(i)):onPick?.(i,slide);};
  el.wheel.addEventListener('pointerdown',e=>{if(e.button>0)return;const i=at(e);if(i<0)return;e.preventDefault();tapped=Date.now();drag={id:e.pointerId,i};try{el.wheel.setPointerCapture(e.pointerId);}catch(x){}go(i,false);});
  el.wheel.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||S.noSlide)return;const i=at(e);if(i<0||i===drag.i)return;drag.i=i;go(i,true);});
  ['pointerup','pointercancel'].forEach(t=>el.wheel.addEventListener(t,e=>{if(drag&&e.pointerId===drag.id)drag=null;}));
  el.wheel.addEventListener('click',e=>{if(e.target.closest('.hub')){idle();onHub?onHub():S.sel>=0&&!S.ring&&hear(S.sel);return;}if(Date.now()-tapped<900)return;const b=e.target.closest('[data-degree],[data-slot]');if(b)go(Number(b.dataset.slot??b.dataset.degree),false);});
})();

/* ───────── La mano: muestra qué tocar y se aparta cuando la persona toca ───────── */
el.hand.innerHTML=`<i></i><svg viewBox="-3 -2 60 68" aria-hidden="true"><defs><g id="apHand"><rect x="12" y="3" width="12" height="36" rx="6"/><rect x="23" y="22" width="11" height="26" rx="5.5"/><rect x="33" y="25" width="10.5" height="24" rx="5.25"/><rect x="42.5" y="29" width="9" height="20" rx="4.5"/><rect x="12" y="32" width="39.5" height="29" rx="13"/><rect x="3" y="34" width="12" height="25" rx="6" transform="rotate(-24 9 46)"/></g></defs><g fill="#171817" stroke="#171817" stroke-width="4" stroke-linejoin="round"><use href="#apHand"/></g><g fill="#fff"><use href="#apHand"/></g><path d="M23.5 30v8M33.5 32v7M42.5 35v6" fill="none" stroke="#171817" stroke-opacity=".38" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const hand={list:null,t:0,off:0};
function guide(list,ring=false){hand.list=list&&list.length?list:null;hand.ring=ring;hand.t=0;hand.off=0;}
function idle(){hand.off=performance.now()+5200;}
(function loop(now){
  requestAnimationFrame(loop);const h=hand.list,show=!!h&&now>hand.off&&place.L>0&&!B.on;el.hand.classList.toggle('on',show);if(!show){hand.t=now;return;}
  const n=h.length,u=reduced.matches?.55:((now-hand.t)/1000/1.25)%n,k=u|0,f=u-k,a0=h[k],a1=h[(k+1)%n],step=TAU/(hand.ring?12:7);
  let d=(a1%12-a0%12)*step;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;const m=f<.62?0:(f-.62)/.38,e=m*m*(3-2*m),a=(a0%12)*step-TAU/4+(n>1?d*e:0),r=place.L*(hand.ring?(a0>11?.72:1.07):1.02);
  el.hand.style.transform=`translate(${(Math.cos(a)*r).toFixed(1)}px,${(Math.sin(a)*r).toFixed(1)}px)`;el.hand.style.setProperty('--p',f<.12?f/.12:f<.4?1:Math.max(0,1-(f-.4)/.2));
})(0);

/* ───────── Tarjeta de cada paso ───────── */
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5Z"/></svg>',STOP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>',CHECK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const btn=(id,label,on)=>`<button type="button" class="ap-play${on?' on':''}" data-a="${id}">${on?STOP:PLAY}<span>${label}</span></button>`;
let cur=null,acts={},done=false,token=0;
const prog=store.get('circulos-aprende',{done:[]});if(!Array.isArray(prog.done))prog.done=[];
el.panel.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const f=acts[b.dataset.a];f&&f(b.dataset.v,b);});
function card({kicker='',title,text='',body='',foot=''}){el.panel.innerHTML=`${kicker?`<p class="ap-kicker">${kicker}</p>`:''}<h2>${title}</h2>${text?`<p class="ap-text">${text}</p>`:''}<div class="ap-body">${body}</div>${foot}`;el.panel.scrollTop=0;}
function renderStep(){
  const L=LESSONS[cur.l],st=L.steps[cur.s];
  card({kicker:`<span>${cur.s+1} de ${L.steps.length}</span>`,title:st.title,text:done&&st.ok?`<b>${typeof st.ok==='function'?st.ok():st.ok}</b>`:typeof st.text==='function'?st.text():st.text,body:st.body?st.body():'',
    foot:`<div class="ap-foot"><button type="button" class="ap-back" data-a="back"${cur.l||cur.s?'':' hidden'}>Anterior</button><button type="button" class="ap-next${done?' ready':''}" data-a="next">${cur.s<L.steps.length-1?'Siguiente':cur.l<LESSONS.length-1?'Siguiente lección':'Terminar'}</button></div>`});
}
const refresh=()=>{if(cur)renderStep();else tool?.render();};
function good(){if(done)return;done=true;guide(null);wave();navigator.vibrate?.(12);renderStep();}
function goStep(l,s){
  B.stop();token++;reset();onPick=onMark=onHub=null;tool=null;S.noSlide=false;S.inst='piano';done=false;cur={l,s};setKey('major',0);S.sel=-1;guide(null);
  const L=LESSONS[l],st=L.steps[s];el.name.textContent=L.name;title(false);
  acts={next(){const last=s===L.steps.length-1;if(last&&!prog.done.includes(l)){prog.done.push(l);store.set('circulos-aprende',prog);}if(!last)goStep(l,s+1);else if(l<LESSONS.length-1)goStep(l+1,0);else finish();},
    back(){if(s)goStep(l,s-1);else if(l)goStep(l-1,LESSONS[l-1].steps.length-1);}};
  st.enter?.();paint();renderStep();
}
const title=open=>{el.btn.setAttribute('aria-expanded',String(open));document.body.classList.toggle('ap-listing',open);};

/* Toca una progresión y mueve la rueda */
function song(list,{style='pop',inst='piano',loop=false,drums=true,bpm,path=true,onEnd,onBar}={}){
  S.path=path?list:null;S.at=-1;cam.t=0;paint();refresh();
  B.play(list.map(chord),{style,inst,loop,drums,bpm,onBar(k,c){S.at=k;S.sel=c.i;paint();onBar?.(k);},onStop(){S.at=-1;refresh();},onEnd(){onEnd?.();}});refresh();
}

/* ═════════ Lecciones ═════════ */
const LESSONS=[
{name:'Para qué sirve',steps:[
  {title:'Siete acordes que se llevan bien',text:'Desliza el dedo por la rueda y escúchalos.',ok:'Suenan bien juntos porque todos salen de las mismas siete notas.',
    enter(){const seen=new Set();guide([0,1,2,3,4]);onPick=i=>{sel(i);hear(i);seen.add(i);if(seen.size>=4)good();};}},
  {title:'Compáralo de oído',text:'La misma música, pero en la segunda un acorde no es del círculo.',ok:'Lo notaste: el de fuera desentona. Quédate en la rueda y casi todo combina.',
    body(){return btn('in','Todos del círculo',this.on==='in')+btn('out','Uno de fuera',this.on==='out');},
    enter(){const me=this,heard=new Set();me.on='';const L=[0,5,3,4];
      const run=(id,list)=>{if(me.on===id){B.stop();return;}B.stop();S.hub=null;B.play(list,{style:'balada',bpm:92,drums:false,
        onBar(k,c){if(c.i>=0){S.hub=null;sel(c.i);}else{S.sel=-1;S.hub=()=>({t:sym(c),s:'Fuera del círculo',c:'out'});paint();}},onStop(){me.on='';S.hub=null;paint();renderStep();},onEnd(){heard.add(id);if(heard.size>1)good();}});me.on=id;renderStep();};
      acts.in=()=>run('in',L.map(chord));acts.out=()=>run('out',[chord(0),chord(5),{i:-1,root:'F#',pc:6,q:'major'},chord(4)]);onPick=i=>{B.stop();sel(i);hear(i);};}}
]},
{name:'Casa, salida y tensión',steps:[
  {title:'Este acorde es la casa',text:()=>`Toca ${symI(0)}. Aquí la música descansa.`,ok:'Muchas canciones empiezan y terminan aquí.',
    enter(){S.fam=true;S.dim=[0];guide([0]);onPick=i=>{sel(i);hear(i);if(i===0)good();};}},
  {title:'Este crea tensión',text:()=>`Toca ${symI(4)} y espera un momento. ¿Sientes que pide algo?`,ok:()=>`Quiere volver a casa. Toca ${symI(0)} y escucha cómo descansa.`,
    enter(){S.fam=true;S.dim=[0,4];S.glow={4:1};S.loop=false;guide([4]);onPick=i=>{const was=S.sel;sel(i);hear(i,i===4?[53+12]:[]);if(i===4){S.glow={0:1};good();guide([0]);}if(i===0&&was===4){S.glow={};S.path=[4,0];cam.t=0;paint();wave(.6);guide(null);}};}},
  {title:'Este sale de paseo',text:()=>`Se aleja de casa con calma. Toca ${symI(3)}, ${symI(4)} y ${symI(0)}.`,ok:'Salida, tensión y casa: así se cuenta una historia con acordes.',
    enter(){S.fam=true;S.loop=false;const seq=[3,4,0];let k=0;const next=()=>{S.glow=k<3?{[seq[k]]:1}:{};S.path=k>1?seq.slice(0,k):null;cam.t=k>1?(k-2)/(k-1||1):0;guide(k<3?[seq[k]]:null);};next();onPick=i=>{sel(i);hear(i);if(done)return;if(i===seq[k]){k++;next();paint();if(k===3)good();}else if(i===seq[0]){k=1;next();}};}},
  {title:'Tres familias',text:'Los del mismo color hacen un trabajo parecido, así que puedes cambiar uno por otro.',ok:'Mismo camino, otro color. Es la forma más fácil de que una canción suene distinta.',
    body(){return `<div class="ap-legend">${FAMS.map((f,k)=>`<span style="--c:var(--f${k})"><b>${f}</b>${[0,1,2,3,4,5,6].filter(i=>fam(i)===k).map(symI).join(' ')}</span>`).join('')}</div>`+btn('x',[0,3,4,0].map(symI).join(' '),this.on==='x')+btn('y',[5,1,4,0].map(symI).join(' '),this.on==='y');},
    enter(){const me=this,h=new Set();me.on='';S.fam=true;const run=(id,l)=>{if(me.on===id){B.stop();return;}B.stop();me.on=id;song(l,{style:'balada',bpm:88,onEnd(){h.add(id);if(h.size>1)good();}});};
      const st=B.stop;acts.x=()=>run('x',[0,3,4,0]);acts.y=()=>run('y',[5,1,4,0]);onPick=i=>{B.stop();S.path=null;sel(i);hear(i);};me.stopped=()=>{me.on='';};}},
  {title:'¿Terminó en casa?',text(){return this.msg||'Escucha con los ojos cerrados y decide.';},ok:'Ese oído ya reconoce la casa. Es la clave para sacar canciones.',
    body(){return btn('play','Escuchar',B.on)+`<div class="ap-two"><button type="button" data-a="si" ${this.q?'':'disabled'}>Sí</button><button type="button" data-a="no" ${this.q?'':'disabled'}>Todavía no</button></div><div class="ap-score">${[0,1,2].map(i=>`<i${i<this.n?' class="on"':''}></i>`).join('')}</div>`;},
    enter(){const me=this;me.n=0;me.q=null;me.msg='';const Y=[[0,3,4,0],[0,5,4,0],[3,4,0,0]],N=[[0,5,3,4],[0,3,0,4],[5,3,0,4]];const order=[1,0,1].sort(()=>Math.random()-.5);S.hub=()=>me.show?null:{t:'?',s:''};
      S.hub=()=>({t:'?',s:''});const make=()=>{const y=order[me.n%3];me.q={y,l:(y?Y:N)[Math.random()*3|0]};};
      acts.play=()=>{if(B.on){B.stop();return;}if(!me.q)make();me.msg='';S.sel=-1;paint();B.play(me.q.l.map(chord),{style:'balada',bpm:104,drums:false,onStop(){renderStep();}});renderStep();};
      const say=v=>{if(!me.q)return;const ok=v===!!me.q.y,q=me.q;B.stop();if(ok){me.n++;me.q=null;me.msg=`Sí. ${q.y?'Terminó en casa':`Quedó en ${symI(q.l[3])}, con ganas de seguir`}.`;wave(.3);if(me.n>=3){S.hub=null;good();return;}}else me.msg='Escúchala otra vez. Si te deja esperando, no terminó en casa.';renderStep();};
      acts.si=()=>say(true);acts.no=()=>say(false);onPick=i=>{B.stop();hear(i);};}}
]},
{name:'Qué combinar',steps:[
  {title:'Cuatro acordes bastan',text:'Este camino se usa en muchísimas canciones. Escúchalo y mira el dibujo que forma.',ok:'Cada progresión es un camino en la rueda. Tiene su propio dibujo.',
    body(){return btn('p',[0,4,5,3].map(symI).join(' '),B.on);},
    enter(){S.path=[0,4,5,3];cam.t=0;acts.p=()=>{if(B.on){B.stop();return;}song([0,4,5,3],{style:'pop',onEnd:good});};onPick=i=>{B.stop();sel(i);hear(i);};}},
  {title:'Cambia el orden, cambia la emoción',text:'Son casi los mismos acordes. Prueba al menos dos.',ok:'El orden, el ritmo y el acorde donde empiezas le dan el carácter.',
    body(){return `<div class="ap-chips">${CAM.map((c,i)=>`<button type="button" data-a="c" data-v="${i}" class="${this.on===i?'on':''}">${this.on===i?STOP:PLAY}<b>${c.n}</b><small>${c.d.map(symI).join(' ')}</small></button>`).join('')}</div>`;},
    enter(){const me=this,h=new Set();me.on=-1;S.path=CAM[0].d;acts.c=v=>{v=Number(v);if(me.on===v&&B.on){B.stop();return;}B.stop();me.on=v;h.add(v);song(CAM[v].d,{style:CAM[v].s,inst:CAM[v].g||'piano',loop:true});if(h.size>1)setTimeout(()=>{if(cur&&LESSONS[cur.l].steps[cur.s]===me)good();},2600);};me.stopped=()=>{me.on=-1;};onPick=i=>{B.stop();sel(i);hear(i);};}},
  {title:'¿Muy alto para tu voz?',text:'Cambia de tonalidad mientras suena. Los nombres cambian, el dibujo es el mismo.',ok:'Por eso los músicos piensan en el camino y no en los nombres. Así cantas cualquier canción en tu tono.',
    body(){return `<div class="ap-key"><button type="button" data-a="k" data-v="-1" aria-label="Más bajo">−</button><strong>${keyName()}</strong><button type="button" data-a="k" data-v="1" aria-label="Más alto">+</button></div>`+btn('p','Escuchar',B.on);},
    enter(){let n=0;const L=[0,4,5,3];S.path=L;const semi=d=>{const pc=(PC[key().tonic]+d+12)%12;setKey('major',KEYSETS.major.findIndex(k=>PC[k.tonic]===pc));};
      acts.p=()=>{if(B.on){B.stop();return;}song(L,{style:'pop',inst:'guitar',loop:true});};acts.k=v=>{semi(Number(v));n++;if(B.on)B.set({lista:L.map(chord)});else hear(0);paint();renderStep();if(n>=2)good();};onPick=i=>{B.stop();sel(i);hear(i);};}}
]},
{name:'Crea tu canción',steps:[
  {title:'Toca cuatro acordes',text(){const n=song4.length;return n?(n<4?hint(song4[n-1]):''):'Empieza en casa. Después, los que brillan son buenos para seguir.';},ok:'Ya tienes una progresión tuya.',
    body(){return slots(song4,4);},
    enter(){song4=[];S.glow={0:1};guide([0]);S.noSlide=true;acts.slot=v=>{const i=song4[v];if(i!==undefined){sel(i);hear(i);}};
      onPick=i=>{sel(i);hear(i);if(done)return;song4.push(i);const n=song4.length;S.path=n>1?song4.slice():null;S.loop=n>3;cam.t=n>1?1-1/n:0;S.glow=n<4?NEXT.major[i]:{};guide(null);paint();if(n>=4)good();else renderStep();};}},
  {title:'Dale ritmo',text:'Escúchala con una banda y cambia el estilo mientras suena.',ok:'El mismo camino puede ser una balada o algo para bailar.',
    body(){return slots(song4,4,S.at)+styles(this.st)+btn('p','Escuchar mi canción',B.on);},
    enter(){const me=this;if(song4.length<4)song4=[0,4,5,3];me.st=me.st||'pop';S.path=song4;acts.slot=()=>{};const go=()=>song(song4,{style:me.st,loop:true,onBar(k){mark(k);}});
      acts.p=()=>{if(B.on)B.stop();else{go();setTimeout(()=>{if(B.on&&cur&&LESSONS[cur.l].steps[cur.s]===me)good();},3500);}};acts.st=v=>{me.st=v;go();setTimeout(()=>{if(B.on&&cur&&LESSONS[cur.l].steps[cur.s]===me)good();},3500);};onPick=i=>{if(!B.on){sel(i);hear(i);}};}},
  {title:'Encuentra la melodía',text:'Pon la banda y toca encima. Estas cinco notas casi siempre quedan bien.',ok:'Eso que acabas de tocar ya es una melodía. Repite un trozo que te guste y tendrás el coro.',
    body(){return pads()+btn('p','Poner la banda',B.on);},
    enter(){let n=0;const st=LESSONS[3].steps[1].st||'pop';if(song4.length<4)song4=[0,4,5,3];S.path=song4;acts.p=()=>{if(B.on)B.stop();else song(song4,{style:st,loop:true});};acts.pad=(v,b)=>{pad(v,b);if(++n>=6)good();};onPick=i=>{if(!B.on){sel(i);hear(i);}};}}
]},
{name:'Saca una canción',steps:[
  {title:'Primero, busca la casa',text(){return this.msg||'Escucha hasta el final. Después toca en la rueda el acorde donde descansaría.';},ok:()=>`Es ${symI(0)}. Si encuentras la casa, ya sabes en qué círculo está la canción.`,
    body(){return btn('p','Escuchar',B.on);},
    enter(){const me=this;me.msg='';setKey('major',1);S.noSlide=true;S.dim=[0,3,4];S.hub=()=>done?null:{t:'?',s:''};S.hub=()=>done?{t:symI(0),s:'Casa'}:{t:'?',s:''};
      acts.p=()=>{if(B.on){B.stop();return;}S.sel=-1;paint();B.play([0,3,0,4].map(chord),{style:'pop',inst:'guitar',onStop:()=>renderStep()});renderStep();};
      onPick=i=>{B.stop();hear(i);S.sel=i;if(i===0){good();paint();return;}vis.shake[i]=1;me.msg='Todavía pide seguir. Prueba otro.';paint();if(!done)renderStep();setTimeout(()=>{if(!done&&S.sel===i)sel(-1);},700);};}},
  {title:'Ahora, los demás',text(){return ear.msg||'Escucha cada compás y búscalo en la rueda. La casa ya está puesta.';},ok:'Sacaste tu primera canción de oído.',
    body(){return earBody();},enter(){earStart(0,()=>good());}},
  {title:'Descubre el círculo',text(){return finderText();},ok:null,
    body(){return finderBody();},enter(){finderStart([2,3,14],()=>{if(!done)good();});}}
]}
];
const CAM=[{n:'Alegre',d:[0,4,5,3],s:'pop'},{n:'Nostálgico',d:[5,3,0,4],s:'balada'},{n:'Rockero',d:[0,3,4,3],s:'rock',g:'guitar'},{n:'Para bailar',d:[5,3,4,5],s:'urbano'}];
/* Al parar la música, cada paso deja sus botones como estaban */
const stopBand=B.stop;B.stop=()=>{const st=cur&&LESSONS[cur.l].steps[cur.s];stopBand();st?.stopped?.();};

/* ───────── Piezas que comparten lecciones y herramientas ───────── */
let song4=[];
const why=(a,b)=>{const f=fam(b);return b===0?(fam(a)===2?'vuelve a casa':'descansa en casa'):f===2?'crea tensión':f===1?'sale de paseo':'sigue cerca de casa';};
const hint=i=>{const b=Object.entries(NEXT[S.mode][i]).sort((x,y)=>y[1]-x[1]).slice(0,2).map(x=>Number(x[0]));return `Después de ${symI(i)}: ${b.map(k=>`<b>${symI(k)}</b> ${why(i,k)}`).join(', ')}.`;};
const slots=(l,n,at=-1,pick=-1)=>`<div class="ap-slots">${Array.from({length:n},(_,k)=>{const i=l[k],f=i!==undefined&&i!==null;return `<button type="button" data-a="slot" data-v="${k}" class="${f?'full':''}${k===at?' at':''}${k===pick?' pick':''}"${f?` style="--c:var(--n${i})"`:''} aria-label="Compás ${k+1}">${f?symI(i):''}</button>`;}).join('')}</div>`;
const mark=k=>el.panel.querySelectorAll('.ap-slots button').forEach((b,i)=>b.classList.toggle('at',i===k));
const styles=v=>`<div class="seg seg-wide ap-styles" role="group" aria-label="Estilo">${Object.entries(B.ESTILOS).map(([k,e])=>`<button type="button" data-a="st" data-v="${k}" class="${k===v?'active':''}">${e.n}</button>`).join('')}</div>`;
/* Cinco notas (pentatónica) que combinan con los acordes del círculo */
const penta=()=>{const d=S.mode==='major'?[0,1,2,4,5]:[0,2,3,4,6],r=PC[key().tonic],s=key().scale;return[...d,0].map((x,k)=>{let m=72+(PC[s[x]]-r+12)%12+(r>6?r-12:r);if(k===5)m+=12;return{m,n:note(s[x])};});};
const pads=()=>`<div class="ap-pads" role="group" aria-label="Notas para la melodía">${penta().map((p,k)=>`<button type="button" data-pad="${p.m}" style="--c:var(--n${k})">${p.n}</button>`).join('')}</div>`;
const pad=(m)=>window.CirculosPiano?.play(Number(m),{velocity:.95});
el.panel.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-pad]');if(!b)return;e.preventDefault();b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),180);(acts.pad||pad)(b.dataset.pad,b);wavePad();});
el.panel.addEventListener('keydown',e=>{const b=e.target.closest?.('[data-pad]');if(b&&(e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();(acts.pad||pad)(b.dataset.pad,b);}});
const wavePad=()=>{if(!reduced.matches&&vis.wave.length<5){vis.wave.push({t:.35,c:Math.random()});vis.poke(900);}};

/* ───────── Oído: descubrir los cuatro acordes ───────── */
const ear={};
function earStart(level,onDone){
  const pool=[[3,4],[3,4,5],[1,3,4,5]][Math.min(2,level)],k=level?[0,1,2,3,11,9][Math.random()*6|0]:1;setKey('major',k);let l;
  do{l=[0];for(let i=1;i<4;i++){let x;do{x=[0,...pool][Math.random()*(pool.length+1)|0];}while(x===l[i-1]);l.push(x);}}while(new Set(l).size<3||(level===1&&!l.includes(5)));
  Object.assign(ear,{l,got:[0,null,null,null],at:1,bad:0,msg:'',level,onDone});S.noSlide=true;S.inst='guitar';S.dim=[0,...pool];S.path=null;S.sel=-1;S.glow={};S.hub=()=>({t:ear.at<4?'?':symI(S.sel<0?0:S.sel),s:ear.at<4?`Compás ${ear.at+1}`:''});
  acts.p=()=>{if(B.on){B.stop();return;}B.play(ear.l.map(chord),{style:'pop',inst:'guitar',drums:false,bpm:96,onBar(k){mark(k);},onStop:()=>refresh()});refresh();};
  acts.slot=v=>{B.stop();v=Number(v);if(ear.got[v]===null&&v!==ear.at)return;hear(ear.l[v]);};
  onPick=i=>{B.stop();hear(i);if(ear.at>3){sel(i);return;}
    if(i===ear.l[ear.at]){ear.got[ear.at]=i;ear.at++;ear.bad=0;S.glow={};S.fam=false;wave(.2);
      if(ear.at>3){ear.msg='¡Completa! Así suena tu camino.';S.path=ear.l;cam.t=0;S.hub=null;S.sel=i;paint();refresh();const t=token;setTimeout(()=>{if(t!==token)return;song(ear.l,{style:'pop',inst:'guitar',onBar:mark});onDone?.();},900);}
      else{ear.msg='¡Ese es! Ahora el siguiente.';paint();refresh();const t=token,a=ear.at;setTimeout(()=>{if(t===token&&ear.at===a&&!B.on)hear(ear.l[a]);},950);}
    }else{vis.shake[i]=1;vis.poke(900);ear.bad++;const w=ear.l[ear.at];if(ear.bad>1)S.glow={[w]:1};ear.msg=ear.bad>1?'Mira la que brilla y compárala.':w===0?'No es ese. El que buscas descansa: es la casa.':fam(w)===2?'No es ese. El que buscas crea tensión.':fam(w)===1?'No es ese. El que buscas sale de paseo.':'No es ese. El que buscas suena más triste, cerca de casa.';refresh();}
  };paint();
}
const earBody=()=>slots(ear.got,4,-1,ear.at)+`<div class="ap-two">${btn('p','Toda',B.on)}<button type="button" class="ap-play" data-a="slot" data-v="${Math.min(3,ear.at)}">${PLAY}<span>Compás ${Math.min(4,ear.at+1)}</span></button></div>`;

/* ───────── Buscador: de los acordes sueltos al círculo ───────── */
const fd={};
function finderStart(marks,onFound){S.marks.clear();marks.forEach(m=>S.marks.add(m));Object.assign(fd,{open:null,onFound,first:marks[0]??null,example:marks.length>0});S.noSlide=true;S.inst='guitar';finderRing();
  acts.fk=v=>{fd.open=Number(v);const r=results()[fd.open];if(!r)return;setKey('major',r.k);S.ring=false;S.sel=-1;S.fam=false;const have=r.have;S.glow=Object.fromEntries([0,1,2,3,4,5].filter(i=>!have.includes(i)).map(i=>[i,.75]));S.hub=()=>S.sel>=0?{t:symI(S.sel),s:FAMS[fam(S.sel)]}:{t:symI(0),s:'mayor'};onPick=i=>{sel(i);hear(i);};paint();refresh();fd.onFound?.();};
  acts.fb=()=>{fd.open=null;finderRing();paint();refresh();};acts.fc=()=>{S.marks.clear();fd.first=null;fd.open=null;finderRing();paint();refresh();};}
function finderRing(){S.ring=true;S.glow={};S.dim=null;S.path=null;S.sel=-1;S.hub=()=>{const n=S.marks.size;return{t:String(n),s:n===1?'acorde':'acordes'};};
  onMark=s=>{if(fd.example){fd.example=false;}if(S.marks.has(s)){S.marks.delete(s);if(fd.first===s)fd.first=[...S.marks][0]??null;}else{S.marks.add(s);if(fd.first===null)fd.first=s;B.acorde(slotChord(s),'guitar');}paint();refresh();};}
function results(){
  const M=[...S.marks].map(s=>({s,...slotChord(s)}));if(M.length<2)return[];
  return KEYSETS.major.map((k,i)=>{const t=PC[k.tonic],deg=[0,2,4,5,7,9].map((d,j)=>({pc:(t+d)%12,q:[0,3,4].includes(j)?'major':'minor',j})),have=[],out=[];
    M.forEach(m=>{const d=deg.find(x=>x.pc===m.pc&&x.q===m.q);d?have.push(d.j):out.push(m);});
    let sc=have.length*10+(have.includes(0)?3:0)+(have.includes(4)?2:0)+(have.includes(3)?1.5:0)+(have.includes(5)?1:0);const f=M.find(m=>m.s===fd.first);if(f&&((f.pc===t&&f.q==='major')||(f.pc===(t+9)%12&&f.q==='minor')))sc+=1.2;
    return{k:i,have,out,sc};}).sort((a,b)=>b.sc-a.sc).filter((r,_,a)=>r.have.length===a[0].have.length).slice(0,2);
}
const finderText=()=>{const r=fd.open!==null&&results()[fd.open];if(r){const m=(r.k+3-3+12)%12,mi=KEYSETS.minor.findIndex(x=>PC[x.tonic]===(PC[KEYSETS.major[r.k].tonic]+9)%12),miss=[0,1,2,3,4,5].filter(i=>!r.have.includes(i));
    return `${miss.length?`Prueba también ${miss.map(i=>`<b>${symI(i)}</b>`).join(', ')}.`:'Ya los tienes todos.'} Si la canción descansa en ${symI(5)}, está en ${keyName('minor',mi)}: son los mismos acordes.`;}
  const q=results();if(S.marks.size<2)return 'Marca los acordes que ya sabes de la canción, dos o más.';
  return `${fd.example?'Por ejemplo, una canción con estos tres. ':''}${q[0].out.length?`${q[0].out.map(sym).join(' y ')} viene de otro círculo, algo que también se usa.`:'Todos caben en este círculo.'}`;};
const finderBody=()=>{const q=results();if(fd.open!==null)return `<button type="button" class="ap-soft" data-a="fb">Cambiar los acordes</button>`;
  return q.length?`<div class="ap-res">${q.map((r,i)=>`<button type="button" data-a="fk" data-v="${i}"><b>${keyName('major',r.k)}</b><small>${r.have.length} de ${S.marks.size}</small></button>`).join('')}</div><button type="button" class="ap-soft" data-a="fc">Empezar con los míos</button>`:S.marks.size?`<button type="button" class="ap-soft" data-a="fc">Borrar</button>`:'';};

/* ═════════ Herramientas ═════════ */
let tool=null;
function openTool(n){B.stop();token++;reset();cur=null;acts={};onPick=onMark=onHub=null;S.noSlide=false;done=false;guide(null);S.sel=-1;title(false);tool=TOOLS[n];el.name.textContent=tool.name;tool.enter();paint();tool.render();}
const saved=store.get('circulos-cancion',null)||{};
const My={mode:saved.mode==='minor'?'minor':'major',key:Number.isInteger(saved.key)&&saved.key>=0&&saved.key<12?saved.key:0,style:B.ESTILOS[saved.style]?saved.style:'pop',inst:saved.inst==='guitar'?'guitar':'piano',bpm:Math.min(180,Math.max(50,Number(saved.bpm)||B.ESTILOS.pop.bpm)),part:0,
  parts:[0,1].map(p=>{const a=saved.parts?.[p];return Array.isArray(a)?[0,1,2,3].map(i=>Number.isInteger(a[i])&&a[i]>=0&&a[i]<7?a[i]:null):[null,null,null,null];}),pick:0};
const keep=()=>store.set('circulos-cancion',{mode:My.mode,key:My.key,style:My.style,inst:My.inst,bpm:My.bpm,parts:My.parts});
const PARTS=['Estrofa','Coro'];
const TOOLS={
crear:{name:'Crea una canción',
  enter(){const me=this;setKey(My.mode,My.key);S.inst=My.inst;S.noSlide=true;const P=()=>My.parts[My.part],seq=()=>My.parts.flatMap((p,k)=>p.map((i,j)=>({i,k,j}))).filter(x=>x.i!==null);
    const look=()=>{const p=P(),f=p.filter(x=>x!==null),prev=My.pick>0?p[My.pick-1]:My.part?My.parts[0][3]:null;S.path=f.length>1?f:null;S.loop=f.length>3;S.glow=B.on||My.pick<0?{}:prev===null||prev===undefined?{0:1}:NEXT[S.mode][prev];cam.t=1;};me.look=look;
    const change=()=>{keep();look();paint();if(B.on){const q=seq();if(q.length)B.set({lista:q.map(x=>Object.assign(chord(x.i),x))});else B.stop();}me.render();};
    onPick=i=>{if(My.pick<0){sel(i);if(!B.on)hear(i);return;}P()[My.pick]=i;S.sel=i;if(!B.on)hear(i);const e=P().indexOf(null);My.pick=e;change();};
    acts={slot(v){v=Number(v);My.pick=My.pick===v&&P()[v]!==null?-1:v;const i=P()[v];if(i!==null&&!B.on){S.sel=i;hear(i);}look();paint();me.render();},
      part(v){My.part=Number(v);My.pick=P().indexOf(null);look();paint();me.render();},
      st(v){My.style=v;My.bpm=B.ESTILOS[v].bpm;B.set({style:v,bpm:My.bpm});change();},inst(v){My.inst=S.inst=v;B.set({inst:v});change();},
      bpm(v){My.bpm=Math.min(180,Math.max(50,My.bpm+Number(v)));B.set({bpm:My.bpm});change();},
      key(v){const pc=(PC[key().tonic]+Number(v)+12)%12;My.key=KEYSETS[My.mode].findIndex(k=>PC[k.tonic]===pc);setKey(My.mode,My.key);if(!B.on)hear(0);change();},
      mode(v){My.mode=v;const pc=PC[key().tonic];My.key=KEYSETS[v].findIndex(k=>PC[k.tonic]===pc);setKey(v,My.key);if(!B.on)hear(0);change();},
      luck(){const J=JOYAS[S.mode],a=J[Math.random()*J.length|0];let b=J[Math.random()*J.length|0];while(b===a)b=J[Math.random()*J.length|0];My.parts=[a.slice(),b.slice()];My.pick=-1;change();if(!B.on)acts.p();},
      clear(){B.stop();My.parts[My.part]=[null,null,null,null];My.pick=0;S.sel=-1;change();},
      p(){if(B.on){B.stop();return;}const q=seq();if(!q.length)return;S.glow={};B.play(q.map(x=>Object.assign(chord(x.i),x)),{style:My.style,inst:My.inst,bpm:My.bpm,loop:true,onBar(k,c){if(c.k!==My.part){My.part=c.k;My.pick=P().indexOf(null);}S.sel=c.i;look();const f=P();S.at=f.slice(0,c.j).filter(x=>x!==null).length;paint();me.render();mark(c.j);},onStop(){S.at=-1;look();paint();me.render();}});look();paint();me.render();},
      async copy(){const t=`${keyName()} · ${B.ESTILOS[My.style].n} · ${My.bpm} bpm\n${My.parts.map((p,k)=>p.some(x=>x!==null)?`${PARTS[k]}: ${p.map(i=>i===null?'–':symI(i)).join('  ')}`:'').filter(Boolean).join('\n')}`;let ok=false;try{await navigator.clipboard.writeText(t);ok=true;}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy');}catch(x){}a.remove();}window.CirculosShell?.toast?.(ok?'Acordes copiados':'No se pudo copiar');}};
    My.pick=P().indexOf(null);look();},
  render(){const any=My.parts.some(p=>p.some(x=>x!==null)),p=My.parts[My.part],prev=My.pick>0?p[My.pick-1]:null;
    card({title:'Tu canción',text:any?(!B.on&&My.pick>0&&prev!==null?hint(prev):''):'Toca los acordes que brillan para armar la estrofa.',
      body:`<div class="ap-line"><div class="seg" role="group" aria-label="Parte">${PARTS.map((n,k)=>`<button type="button" data-a="part" data-v="${k}" class="${k===My.part?'active':''}">${n}</button>`).join('')}</div><button type="button" class="ap-soft" data-a="luck">Sorpréndeme</button></div>
      ${slots(p.map(x=>x===null?undefined:x),4,-1,My.pick)}
      <div class="ap-line ap-go"><button type="button" class="ap-play main${B.on?' on':''}" data-a="p"${any?'':' disabled'}>${B.on?STOP:PLAY}<span>${B.on?'Parar':'Escuchar'}</span></button><div class="seg" role="group" aria-label="Instrumento"><button type="button" data-a="inst" data-v="piano" class="${My.inst==='piano'?'active':''}">Piano</button><button type="button" data-a="inst" data-v="guitar" class="${My.inst==='guitar'?'active':''}">Guitarra</button></div></div>
      ${styles(My.style)}
      <p class="ap-label">Toca una melodía encima</p>${pads()}
      <div class="ap-line ap-nums"><div class="ap-num" role="group" aria-label="Tonalidad"><button type="button" data-a="key" data-v="-1" aria-label="Más bajo">−</button><strong>${note(key().tonic)}</strong><button type="button" data-a="key" data-v="1" aria-label="Más alto">+</button></div><div class="seg" role="group" aria-label="Modo"><button type="button" data-a="mode" data-v="major" class="${S.mode==='major'?'active':''}">Mayor</button><button type="button" data-a="mode" data-v="minor" class="${S.mode==='minor'?'active':''}">Menor</button></div></div>
      <div class="ap-line ap-nums"><div class="ap-num" role="group" aria-label="Velocidad"><button type="button" data-a="bpm" data-v="-4" aria-label="Más lento">−</button><strong>${My.bpm} <small>bpm</small></strong><button type="button" data-a="bpm" data-v="4" aria-label="Más rápido">+</button></div><button type="button" class="ap-soft" data-a="clear">Borrar parte</button><button type="button" class="ap-soft" data-a="copy"${any?'':' disabled'}>Copiar</button></div>`},);}},
oido:{name:'Saca una de oído',level:0,
  enter(){const me=this;acts.again=()=>{token++;B.stop();reset();earStart(me.level,()=>{me.level=Math.min(2,me.level+1);me.won=true;me.render();});me.won=false;paint();me.render();};acts.again();},
  render(){const keepTop=el.panel.scrollTop;card({title:'¿Qué acordes suenan?',text:ear.msg||'El primero es la casa. Busca los otros tres en la rueda.',body:earBody()+(ear.at>3?`<button type="button" class="ap-next ready wide" data-a="again">Otra canción</button>`:'')});el.panel.scrollTop=keepTop;}},
circulo:{name:'Encuentra el círculo',enter(){finderStart([],null);guide([2,3,14],true);},render(){card({title:fd.open!==null?keyName('major',S.key):'¿Qué acordes tiene?',text:finderText(),body:finderBody()});}}
};
/* Mientras suena, no se reinicia el desplazamiento del panel */
const render0=TOOLS.crear.render;TOOLS.crear.render=function(){const y=el.panel.scrollTop;render0.call(this);el.panel.scrollTop=y;};

/* ───────── Lista de lecciones ───────── */
function list(){
  B.stop();token++;guide(null);title(true);const at=cur?.l;
  card({title:'Aprende',body:`<div class="ap-list">${LESSONS.map((L,i)=>`<button type="button" data-a="l" data-v="${i}" class="${i===at?'here':''}"><i>${prog.done.includes(i)?CHECK:i+1}</i><span>${L.name}</span></button>`).join('')}</div><p class="ap-label">Practica</p><div class="ap-list tools">${Object.entries(TOOLS).map(([k,t])=>`<button type="button" data-a="t" data-v="${k}"><span>${t.name}</span></button>`).join('')}</div>`});
  back={cur,tool};acts={l:v=>goStep(Number(v),0),t:openTool};
}
let back=null;
el.btn.addEventListener('click',()=>{if(el.btn.getAttribute('aria-expanded')==='true'){const b=back;if(b?.cur)goStep(b.cur.l,b.cur.s);else if(b?.tool)openTool(Object.keys(TOOLS).find(k=>TOOLS[k]===b.tool));else goStep(0,0);}else list();});
function finish(){
  B.stop();token++;reset();cur=null;tool=null;guide(null);S.path=[0,4,5,3];S.sel=0;paint();wave();setTimeout(()=>wave(.5),420);hear(0);el.name.textContent='Aprende';
  card({title:'Ya sabes usar el círculo',text:'Casa, salida y tensión. Con eso puedes crear una canción o sacar la que quieras.',body:Object.entries(TOOLS).map(([k,t],i)=>`<button type="button" class="ap-next${i?' soft':' ready'} wide" data-a="t" data-v="${k}">${t.name}</button>`).join('')});acts={t:openTool};
}

/* ───────── Menú, notas y teclado ───────── */
document.addEventListener('circulos:notation',e=>{latin=e.detail==='latin';paint();if(document.body.classList.contains('ap-listing'))return;refresh();});
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||''))return;if(e.key>='1'&&e.key<='7'&&!S.ring){idle();onPick?.(e.key-1,false);}});
(()=>{const p=document.querySelector('.app-picker');if(!p)return;const b=document.createElement('button');b.type='button';b.className='app-choice tuto-menu-item';b.innerHTML='<span class="app-choice-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.6 2.6c-.8.4-1.2.9-1.2 1.8M12 16.9v.1"/></svg></span><strong>Ver tutorial</strong>';b.addEventListener('click',()=>{window.CirculosShell?.toggleMenu(false);goStep(0,0);});p.appendChild(b);})();
window.Aprende={goStep,openTool,list,S,ear,LESSONS};
const h=/^#(crear|oido|circulo)$/.exec(location.hash);
if(h)openTool(h[1]);else{const i=[0,1,2,3,4].find(x=>!prog.done.includes(x));goStep(i??0,0);}
layout();
})();
