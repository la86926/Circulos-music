/* Círculos Music · Canciones
   Se arma una canción de principio a fin con un círculo de cuatro acordes (Crear),
   o se buscan los acordes de una que ya existe (Sacar). Todo queda guardado en el dispositivo. */
(()=>{
'use strict';
const {KEYSETS,MODES,PC,LATIN,QUALITY}=window.Teoria,B=window.Banda,U=window.Anillo.util,lib=()=>window.CirculosChords;
const TAU=Math.PI*2,$=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d;}catch(e){return d;}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
let latin=(()=>{try{return localStorage.getItem('circulos-notation')==='latin';}catch(e){return false;}})();
const el={wheel:$('rueda'),hub:$('hub'),row:$('chordRow'),panel:$('panel'),hand:$('hand'),flow:$('modoCancion')};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ───────── Los círculos ───────── */
const CIRC={major:[0,5,1,4],minor:[0,5,2,6]};                                         // DO LAm REm SOL7 · LAm FA DO SOL
const COROS={major:[[3,4,0,5],[5,3,0,4],[3,0,4,5]],minor:[[2,6,0,5],[5,6,0,2],[5,2,6,0]]};
const ORDENES={major:[[0,5,1,4],[0,5,3,4],[0,4,5,3],[5,3,0,4],[0,3,4,0]],minor:[[0,5,2,6],[0,6,5,6],[0,3,6,2],[0,3,0,6]]};
const CAMBIOS={major:[[5,2,3],[3,5],[5,0],[1,5],[3,1,2],[3,0,2],[4]],minor:[[2,5],[3,5],[0,6],[5,0],[6,2],[3,2],[4,2]]};   // por cuáles se puede cambiar cada uno
const nueva=()=>({mode:'major',pc:7,ef:null,ec:null,style:'pop',bpm:B.ESTILOS.pop.bpm,inst:'guitar',partes:['e','e','c','e','c'],letra:{e:'',c:''},titulo:'',paso:0});
const PARTE={e:'Estrofa',c:'Coro'};
const lista4=(a,m)=>Array.isArray(a)&&a.length===4&&a.every(i=>Number.isInteger(i)&&i>=0&&i<7)?a:null;
function limpia(o){const n=nueva();if(!o||typeof o!=='object')return n;
  if(o.mode==='minor')n.mode='minor';if(Number.isInteger(o.pc)&&o.pc>=0&&o.pc<12)n.pc=o.pc;n.ef=lista4(o.ef);n.ec=lista4(o.ec);if(B.ESTILOS[o.style])n.style=o.style;
  if(o.bpm>=40&&o.bpm<=200)n.bpm=Math.round(o.bpm);if(o.inst==='piano')n.inst='piano';if(Array.isArray(o.partes)){const p=o.partes.filter(x=>x==='e'||x==='c').slice(0,12);if(p.length)n.partes=p;}
  for(const k of ['e','c'])if(typeof o.letra?.[k]==='string')n.letra[k]=o.letra[k].slice(0,4000);if(typeof o.titulo==='string')n.titulo=o.titulo.slice(0,80);if(Number.isInteger(o.paso)&&o.paso>=0&&o.paso<8)n.paso=o.paso;return n;}
const todo=read('circulos-canciones',{})||{},SONG={crear:limpia(todo.crear),sacar:limpia(todo.sacar)};
let flow=todo.flow==='sacar'?'sacar':'crear',X=SONG[flow];
const keep=()=>write('circulos-canciones',{flow,...SONG});
const ks=()=>KEYSETS[X.mode].find(k=>PC[k.tonic]===X.pc);
const note=n=>(latin?LATIN[n[0]]:n[0])+n.slice(1).replace(/#/g,'♯').replace(/b/g,'♭');
const chord=i=>{const r=ks().scale[i],q=X.mode==='major'&&i===4?'seven':MODES[X.mode].qualities[i];return{i,root:r,pc:PC[r],q};};
const sym=i=>{const c=chord(i);return note(c.root)+({minor:'m',diminished:'°',seven:'7'}[c.q]||'');};
const say=i=>{const c=chord(i);return `${note(c.root)} ${c.q==='seven'?'siete':QUALITY[c.q]}`;};
const keyName=()=>note(ks().tonic)+(X.mode==='minor'?' menor':'');
const base=()=>CIRC[X.mode];
const es=()=>X.ef||base(),co=()=>X.ec||COROS[X.mode][0];

/* ───────── La rueda ───────── */
const S={sel:0,orden:null,at:-1,glow:{},hub:null};
const place={x:0,y:0,L:0,to:null};let homeX=0,vis=null;
function layout(){
  const W=innerWidth,H=innerHeight,x0=homeX=$('songView').getBoundingClientRect().left,side=W>=900||(W>H&&W>=640);document.body.classList.toggle('panel-side',side);
  const top=el.flow.getBoundingClientRect().bottom+(H<520?2:8),pw=side?el.panel.offsetWidth+28:0,bottom=side?H-22:H-el.panel.offsetHeight-14,w=W-x0-pw,h=bottom-top;
  place.to={x:x0+w/2,y:top+h/2,L:Math.max(46,Math.min(w/2-10,h/2-4,W>=900?400:330)/1.54)};if(!place.L||reduced.matches){Object.assign(place,place.to);stage();}vis?.poke();
}
function stage(){const s=el.wheel.style;s.setProperty('--x',(place.x-homeX).toFixed(1)+'px');s.setProperty('--y',place.y.toFixed(1)+'px');s.setProperty('--L',place.L.toFixed(2)+'px');}
/* Los números 1, 2, 3 y 4 junto a cada acorde: el orden en que se tocan */
function numeros(c,s,L,p){
  if(!S.orden)return;const n={},k={};S.orden.forEach(i=>{n[i]=(n[i]||0)+1;});
  S.orden.forEach((i,j)=>{k[i]=(k[i]||0)+1;const a=i*TAU/7-TAU/4+(k[i]-(n[i]+1)/2)*.36,on=j===S.at,r=L*(on?.105:.088),x=Math.cos(a)*L*.655,y=Math.sin(a)*L*.655;
    c.fillStyle=U.rgb(p.gl||p.on,on?1:.17);if(on)c.fillStyle=U.rgb(p.on);c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
    c.fillStyle=on?'#fff':U.rgb(p.gl||p.on);c.font=`700 ${(L*.115).toFixed(1)}px "Space Grotesk",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(j+1,x,y+L*.006);});
}
vis=window.Anillo($('vis'),{frame(dt){
    const t=place.to;if(t){const e=1-Math.exp(-dt*9);let m=false;for(const k of ['x','y','L']){const d=t[k]-place[k];if(Math.abs(d)>.05){place[k]+=d*e;m=true;}else place[k]=t[k];}if(m){stage();vis?.poke(300);}}
    if(Object.keys(S.glow).length)vis?.poke(500);const r=$('vis').getBoundingClientRect();return{x:place.x-r.left,y:place.y-r.top,L:place.L};},
  look:i=>({g:S.glow[i]||0}),over:numeros});
new ResizeObserver(layout).observe(el.panel);addEventListener('resize',layout);
el.row.innerHTML=Array.from({length:7},(_,i)=>`<button type="button" class="bar" data-degree="${i}" style="--i:${i}"><span class="bar-name"></span></button>`).join('');
function paint(){
  [...el.row.children].forEach((b,i)=>{const t=sym(i);b.firstChild.textContent=t;b.style.setProperty('--n',t.length);b.classList.toggle('active',i===S.sel);b.setAttribute('aria-label',say(i));});
  vis.i=S.sel;if(S.sel>=0)vis.to=S.sel*TAU/7-TAU/4;const t=S.sel>=0?sym(S.sel):note(ks().tonic),h=`<strong style="--n:${Math.max(2,t.length)}">${t}</strong>`;
  if(el.hub._h!==h){el.hub._h=h;el.hub.innerHTML=h;el.hub.classList.remove('in');void el.hub.offsetWidth;el.hub.classList.add('in');}
  vis.poke();
}
const sel=i=>{S.sel=i;paint();},hear=i=>B.acorde(chord(i),X.inst);
let onPick=null;
(()=>{
  let drag=null,tapped=0;const at=e=>{const dx=e.clientX-place.x,dy=e.clientY-place.y,r=Math.hypot(dx,dy)/place.L;return r>.76&&r<1.52?Math.round(((Math.atan2(dy,dx)+TAU/4+TAU)%TAU)/(TAU/7))%7:-1;};
  const go=i=>{rest();if(B.on&&!X.vivo)B.stop();onPick?.(i);};
  el.wheel.addEventListener('pointerdown',e=>{if(e.button>0)return;const i=at(e);if(i<0)return;e.preventDefault();tapped=Date.now();drag={id:e.pointerId,i};try{el.wheel.setPointerCapture(e.pointerId);}catch(x){}go(i);});
  el.wheel.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||!S.slide)return;const i=at(e);if(i<0||i===drag.i)return;drag.i=i;go(i);});
  ['pointerup','pointercancel'].forEach(t=>el.wheel.addEventListener(t,e=>{if(drag&&e.pointerId===drag.id)drag=null;}));
  el.wheel.addEventListener('click',e=>{if(e.target.closest('.hub')){rest();if(!B.on&&S.sel>=0)hear(S.sel);return;}if(Date.now()-tapped<900)return;const b=e.target.closest('[data-degree]');if(b)go(Number(b.dataset.degree));});
})();

/* ───────── La mano ───────── */
el.hand.innerHTML=`<i></i><svg viewBox="-3 -2 60 68" aria-hidden="true"><defs><g id="apHand"><rect x="12" y="3" width="12" height="36" rx="6"/><rect x="23" y="22" width="11" height="26" rx="5.5"/><rect x="33" y="25" width="10.5" height="24" rx="5.25"/><rect x="42.5" y="29" width="9" height="20" rx="4.5"/><rect x="12" y="32" width="39.5" height="29" rx="13"/><rect x="3" y="34" width="12" height="25" rx="6" transform="rotate(-24 9 46)"/></g></defs><g fill="#171817" stroke="#171817" stroke-width="4" stroke-linejoin="round"><use href="#apHand"/></g><g fill="#fff"><use href="#apHand"/></g><path d="M23.5 30v8M33.5 32v7M42.5 35v6" fill="none" stroke="#171817" stroke-opacity=".38" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const hand={i:null,off:0};const guide=i=>{hand.i=i;hand.off=0;},rest=()=>{hand.off=performance.now()+2600;};
(function loop(now){requestAnimationFrame(loop);const on=hand.i!==null&&now>hand.off&&place.L>0&&!B.on;el.hand.classList.toggle('on',on);if(!on)return;
  const a=hand.i*TAU/7-TAU/4,r=place.L*1.03,f=reduced.matches?.3:(now/1300)%1;el.hand.style.transform=`translate(${(Math.cos(a)*r).toFixed(1)}px,${(Math.sin(a)*r).toFixed(1)}px)`;el.hand.style.setProperty('--p',f<.15?f/.15:f<.45?1:Math.max(0,1-(f-.45)/.25));})(0);

/* ───────── Piezas del panel ───────── */
const I={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5Z"/></svg>',stop:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>',
  down:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M6 13.5l6 6 6-6"/></svg>',up:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5M6 10.5l6-6 6 6"/></svg>',x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>'};
let acts={},sonando='';
const play=(id,label,v='')=>{const on=B.on&&sonando===id+v;return `<button type="button" class="ap-play${on?' on':''}" data-a="${id}" data-v="${v}" data-t="${label}">${on?I.stop:I.play}<span>${on?'Parar':label}</span></button>`;};
const cuadros=(l,{pick=-1,a='slot'}={})=>`<div class="ap-slots" data-l>${[0,1,2,3].map(k=>{const i=l[k],f=i!==undefined;return `<button type="button" data-a="${a}" data-v="${k}" class="${f?'full':''}${k===S.at?' at':''}${k===pick?' pick':''}"${f?` style="--c:var(--n${i})" aria-label="${k+1}, ${say(i)}"`:` aria-label="${k+1}, vacío"`}><small>${k+1}</small>${f?sym(i):''}</button>`;}).join('')}</div>`;
const marca=k=>el.panel.querySelectorAll('[data-l]>button').forEach((b,j)=>b.classList.toggle('at',j===k));
const ritmos=()=>`<div class="seg seg-wide ap-styles" role="group" aria-label="Ritmo">${Object.entries(B.ESTILOS).map(([k,e])=>`<button type="button" data-a="st" data-v="${k}" class="${k===X.style?'active':''}">${e.n}</button>`).join('')}</div>`;
const inst=()=>`<div class="seg" role="group" aria-label="Instrumento"><button type="button" data-a="inst" data-v="guitar" class="${X.inst==='guitar'?'active':''}">Guitarra</button><button type="button" data-a="inst" data-v="piano" class="${X.inst==='piano'?'active':''}">Piano</button></div>`;
const vel=()=>`<div class="ap-num" role="group" aria-label="Velocidad"><button type="button" data-a="bpm" data-v="-4" aria-label="Más lento">−</button><strong>${X.bpm}</strong><button type="button" data-a="bpm" data-v="4" aria-label="Más rápido">+</button></div>`;
/* Cómo va la mano derecha en un compás */
const rasgueo=()=>{const E=B.ESTILOS[X.style],p=E.arp?[0,2,4,6,8,10,12,14]:E.a;return `<div class="ap-rasgueo${E.arp?' dedos':''}" role="img" aria-label="${E.arp?'Cuerda por cuerda':`Rasgueo: ${p.map(s=>s%4===2?'arriba':'abajo').join(', ')}`}"><b></b>${p.map(s=>`<i style="left:${(s+.5)/16*100}%">${E.arp?'':s%4===2?I.up:I.down}</i>`).join('')}${[1,2,3,4].map(n=>`<small style="left:${((n-1)*4+.5)/16*100}%">${n}</small>`).join('')}</div>`;};
const barrido=()=>{const b=el.panel.querySelector('.ap-rasgueo b');if(b&&!reduced.matches){b.style.animation='none';void b.offsetWidth;b.style.animation=`barrido ${B.compas()}s linear`;}};
/* Dónde van los dedos */
const FAM={major:'mayor',minor:'m',diminished:'dim',seven:'7'};
const dibujo=i=>{const c=chord(i),e=lib()?.find(c.pc,FAM[c.q]),d=e&&lib().mini(e);if(!d)return null;
  const n=Math.max(3,Math.ceil((Math.max(...[...d.svg.matchAll(/cx="([\d.]+)"/g)].map(m=>+m[1]))-50)/25));d.svg=d.svg.replace(/viewBox="[^"]+"/,`viewBox="24 13 ${n*25+29} 112"`);   // solo los trastes que se usan, para que se vea grande
  return{e,...d};};
const pinta1=d=>(d?.svg||'<svg viewBox="0 0 104 112"></svg>')+(d?.desde>1?`<em>Traste ${d.desde}</em>`:'');
const digitos=l=>`<div class="ap-dedos" data-l>${l.map((i,k)=>`<button type="button" data-a="dedo" data-v="${k}" class="${k===S.at?'at':''}" aria-label="${k+1}, ${say(i)}"><span><small>${k+1}</small>${sym(i)}</span>${pinta1(dibujo(i))}</button>`).join('')}</div>`;
const penta=()=>{const d=X.mode==='major'?[0,1,2,4,5]:[0,2,3,4,6],s=ks().scale,b=60+X.pc-(X.pc>6?12:0)+12;return[...d,0].map((x,k)=>({m:b+(PC[s[x]]-X.pc+12)%12+(k===5?12:0),n:note(s[x])}));};
const tarareo=()=>`<div class="ap-pads" role="group" aria-label="Notas para tararear">${penta().map((p,k)=>`<button type="button" data-pad="${p.m}" style="--c:var(--n${k})">${p.n}</button>`).join('')}</div>`;
el.panel.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-pad]');if(!b)return;e.preventDefault();b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),170);window.CirculosPiano?.play(Number(b.dataset.pad),{velocity:.95});});
el.panel.addEventListener('keydown',e=>{const b=e.target.closest?.('[data-pad]');if(b&&!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();window.CirculosPiano?.play(Number(b.dataset.pad),{velocity:.95});}});
el.panel.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)acts[b.dataset.a]?.(b.dataset.v,b);});

/* ───────── Tocar ───────── */
/* partes: [{l:[grados], p:'e'|'c', n:índice}] · una sola función para un círculo o la canción entera */
function toca(id,partes,{loop=true,onBar,drums=true}={}){
  if(B.on&&sonando===id){B.stop();return;}
  B.stop();sonando=id;const seq=partes.flatMap(x=>x.l.map((i,k)=>({...chord(i),k,x})));
  B.play(seq,{style:X.style,inst:X.inst,bpm:X.bpm,loop,drums,onBar(_,c){S.at=c.k;S.sel=c.i;if(onBar)onBar(c);paint();marca(c.k);barrido();},onStop(){sonando='';S.at=-1;pinta();paint();}});
  pinta();
}
const sigue=()=>{if(B.on)B.set({bpm:X.bpm,style:X.style,inst:X.inst});};
const comunes={
  st(v){X.style=v;X.bpm=flow==='sacar'?X.bpm:B.ESTILOS[v].bpm;keep();sigue();if(!B.on)acts.p?.('');else pinta();},
  inst(v){X.inst=v;keep();sigue();if(!B.on&&S.sel>=0)hear(S.sel);pinta();},
  bpm(v){X.bpm=Math.min(200,Math.max(40,X.bpm+Number(v)));keep();sigue();pinta();},
  slot(v){v=Number(v);const i=P().ver?.()[v];if(i!==undefined&&!B.on){sel(i);hear(i);}},
  dedo(v){const i=P().ver()[Number(v)],d=dibujo(i);B.stop();sel(i);if(d&&X.inst==='guitar')lib().strum(d.e,d.i);else hear(i);}
};

/* ═════════ Los pasos ═════════ */
const cambia={titulo:'Cambia un acorde',texto:()=>S.pick>=0?`En lugar de ${sym(es()[S.pick])} prueba uno de los marcados en la rueda.`:flow==='crear'?'¿Alguno no te convence? Tócalo y en la rueda se marcan los que quedan bien ahí.':'¿Alguno suena mal con la canción? Tócalo y cámbialo por uno de los marcados en la rueda.',
  ver:()=>es(),cuerpo(){return cuadros(es(),{pick:S.pick})+`<div class="ap-line">${play('p','Escuchar')}<button type="button" class="ap-soft" data-a="base"${X.ef?'':' disabled'}>Como estaba</button></div>`;},
  entra(){S.pick=-1;S.orden=es();const marcas=()=>{S.glow={};if(S.pick<0)return;const l=es(),i=l[S.pick],a=l[(S.pick+3)%4],b=l[(S.pick+1)%4],c=CAMBIOS[X.mode][i];(c.some(x=>x!==a&&x!==b)?c.filter(x=>x!==a&&x!==b):c).forEach(x=>{S.glow[x]=1;});};
    acts.slot=v=>{v=Number(v);S.pick=S.pick===v?-1:v;marcas();if(!B.on){sel(es()[v]);if(S.pick>=0)hear(es()[v]);}paint();pinta();};
    const pon=l=>{X.ef=l;keep();S.orden=es();marcas();if(B.on)B.set({lista:es().map((i,k)=>({...chord(i),k}))});paint();pinta();};
    acts.p=()=>toca('p',[{l:es()}]);acts.base=()=>{S.pick=-1;pon(X.orig&&flow==='sacar'?X.orig.slice():null);};X.vivo=true;
    onPick=i=>{if(S.pick<0){if(!B.on){sel(i);hear(i);}return;}const l=es().slice();l[S.pick]=i;S.sel=i;if(!B.on)hear(i);pon(l);};}};
const nota=(titulo,texto)=>({titulo,texto,cuerpo:()=>'<div class="seg" id="modo" role="group" aria-label="Mayor o menor"></div><div class="notas" id="notas" role="group" aria-label="Nota"></div>',
  monta(){const f=window.Notas($('notas'),$('modo'),{name:pc=>note(KEYSETS[X.mode].find(k=>PC[k.tonic]===pc).tonic),pick:pc=>pon(pc,X.mode),mode:m=>pon(X.pc,m)});
    const pon=(pc,m)=>{if(m!==X.mode){X.ef=X.ec=X.orig=null;}X.pc=pc;X.mode=m;keep();S.orden=es();S.sel=0;f(pc,m);paint();if(B.on)B.set({lista:es().map((i,k)=>({...chord(i),k}))});else hear(0);};f(X.pc,X.mode);},
  entra(){S.orden=es();S.sel=0;onPick=i=>{sel(i);hear(i);};S.slide=true;}});
const hoja={titulo:()=>'',fin:true,ver:()=>es(),
  cuerpo(){const par=k=>`<div class="ap-verso"><h3>${PARTE[k]}</h3><p class="ap-cifra">${(k==='e'?es():co()).map(i=>`<b>${sym(i)}</b>`).join('')}</p>${X.letra[k].trim()?`<p class="ap-letra">${esc(X.letra[k].trim())}</p>`:''}</div>`;
    return `<input id="titulo" class="ap-titulo" type="text" maxlength="80" autocomplete="off" placeholder="Ponle nombre" aria-label="Nombre de la canción" value="${esc(X.titulo)}">
      <p class="ap-datos">Círculo de ${keyName()} · ${B.ESTILOS[X.style].n} · ${X.bpm} golpes por minuto</p>
      ${flow==='crear'?`<div class="ap-orden">${X.partes.map((k,n)=>`<span class="${k}${n===S.parte?' at':''}">${PARTE[k]}</span>`).join('')}</div>${par('e')}${par('c')}`:digitos(es())}
      <div class="ap-line ap-go">${play('p',flow==='crear'?'Escuchar completa':'Escuchar')}<button type="button" class="ap-soft" data-a="copia">Copiar</button></div>
      <button type="button" class="ap-plano" data-a="otra">Empezar otra</button>`;},
  monta(){$('titulo').addEventListener('input',e=>{X.titulo=e.target.value;keep();});},
  entra(){S.parte=-1;S.orden=es();acts.p=()=>completa();
    acts.otra=()=>{if(!acts.otra.ok){acts.otra.ok=true;const b=el.panel.querySelector('[data-a=otra]');b.textContent='¿Borrar esta y empezar otra? Toca de nuevo';setTimeout(()=>{acts.otra&&(acts.otra.ok=false);if(b.isConnected)b.textContent='Empezar otra';},4000);return;}B.stop();SONG[flow]=nueva();X=SONG[flow];keep();ir(0);};
    acts.copia=async()=>{const L=[X.titulo||'Sin nombre',`Círculo de ${keyName()} · ${B.ESTILOS[X.style].n} · ${X.bpm}`,''];if(flow==='crear'){L.push(X.partes.map(k=>PARTE[k]).join(', '),'');for(const k of ['e','c'])L.push(PARTE[k],(k==='e'?es():co()).map(sym).join('  '),...(X.letra[k].trim()?[X.letra[k].trim()]:[]),'');}else L.push(es().map(sym).join('  '));
      const t=L.join('\n').trim();let ok=false;try{await navigator.clipboard.writeText(t);ok=true;}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy');}catch(x){}a.remove();}window.CirculosShell?.toast?.(ok?'Canción copiada':'No se pudo copiar');};
    onPick=i=>{sel(i);hear(i);};}};
const completa=()=>{const pp=flow==='crear'?X.partes.map((k,n)=>({l:k==='e'?es():co(),p:k,n})):[{l:es(),n:0}];
  toca('p',pp,{loop:flow!=='crear',onBar(c){S.orden=c.x.l;if(S.parte!==c.x.n){S.parte=c.x.n;el.panel.querySelectorAll('.ap-orden>*').forEach((b,j)=>b.classList.toggle('at',j===S.parte));el.panel.querySelector('.ap-orden .at')?.scrollIntoView?.({block:'nearest',inline:'nearest'});}}});};
const PASOS={
crear:[
  nota('Elige una nota',()=>`Será el círculo de tu canción. Si recién empiezas en guitarra, ${note('G')} es cómodo porque sus cuatro acordes no llevan cejilla.`),
  {titulo:()=>`El círculo de ${keyName()}`,texto(){return this.ok?'Eso es el círculo. En la estrofa se repite una y otra vez mientras cantas.':'Son cuatro acordes. Tócalos siguiendo los números y, después del 4, vuelve al 1.';},ver:()=>es(),
    cuerpo(){return digitos(es())+play('p','Escuchar cómo suena');},
    entra(){const me=this;me.ok=false;let k=0;S.orden=es();S.sel=-1;guide(es()[0]);acts.p=()=>{guide(null);toca('p',[{l:es()}],{drums:false});};
      onPick=i=>{sel(i);hear(i);const l=es();if(i===l[k%4])k++;else if(i===l[0])k=1;else return;S.at=(k-1)%4;marca(S.at);guide(k<5?l[k%4]:null);if(k===5&&!me.ok){me.ok=true;brilla();pinta();}};}},
  {titulo:'Ponle ritmo',texto:'Cada acorde dura cuatro golpes del pie. Prueba los ritmos y quédate con uno.',ver:()=>es(),
    cuerpo(){return ritmos()+(X.inst==='guitar'?rasgueo():'')+`<div class="ap-line ap-go">${play('p','Escuchar')}${vel()}</div>${inst().replace('class="seg"','class="seg seg-wide"')}`;},
    entra(){S.orden=es();acts.p=()=>toca('p',[{l:es()}]);onPick=i=>{sel(i);hear(i);};}},
  cambia,
  {titulo:'Ahora el coro',texto:'Empieza por otro acorde de la rueda, así se nota que llegó. Escucha estos tres o toca cuatro acordes y arma el tuyo.',ver:()=>co(),
    cuerpo(){return `${this.mio?cuadros(this.mio):''}<div class="ap-chips">${COROS[X.mode].map((l,k)=>{const on=B.on&&sonando==='c'+k,es1=String(co())===String(l);return `<button type="button" data-a="c" data-v="${k}" class="${es1?'si':''}">${on?I.stop:I.play}<b>${l.map(sym).join(' ')}</b></button>`;}).join('')}</div><div class="ap-line">${play('ec','Estrofa y coro juntos')}</div>`;},
    entra(){const me=this;const fijo=X.ec&&!COROS[X.mode].some(l=>String(l)===String(X.ec));me.mio=fijo?X.ec.slice():null;S.orden=co();
      acts.c=k=>{const l=COROS[X.mode][k];X.ec=l.slice();keep();me.mio=null;S.orden=l;toca('c'+k,[{l}]);paint();};
      acts.ec=()=>toca('ec',[{l:es()},{l:co()}],{onBar(c){S.orden=c.x.l;}});
      acts.slot=v=>{const i=me.mio?.[v];if(i!==undefined&&!B.on){sel(i);hear(i);}};
      onPick=i=>{B.stop();sel(i);hear(i);if(!me.mio||me.mio.length>3)me.mio=[];me.mio.push(i);S.orden=me.mio.slice();if(me.mio.length===4){X.ec=me.mio.slice();keep();}paint();pinta();};}},
  {titulo:'Ordena la canción',texto:'Muchas canciones van así. Quita o agrega partes hasta que te guste.',
    cuerpo(){return `<div class="ap-orden toca">${X.partes.map((k,n)=>`<button type="button" class="${k}${n===S.parte?' at':''}" data-a="quita" data-v="${n}" aria-label="Quitar ${PARTE[k].toLowerCase()} ${n+1}">${PARTE[k]}${I.x}</button>`).join('')}</div>
      <div class="ap-two"><button type="button" class="ap-soft" data-a="mas" data-v="e">+ Estrofa</button><button type="button" class="ap-soft" data-a="mas" data-v="c">+ Coro</button></div>${play('p','Escuchar completa')}`;},
    entra(){S.parte=-1;S.orden=es();acts.p=completa;acts.quita=v=>{if(X.partes.length<2)return;B.stop();X.partes.splice(Number(v),1);keep();pinta();};acts.mas=v=>{if(X.partes.length>11)return;B.stop();X.partes.push(v);keep();pinta();};onPick=i=>{sel(i);hear(i);};}},
  {titulo:'Escribe la letra',texto:'Pon la música y tararea. Cuando te salga una frase, anótala, aunque después la cambies.',ver(){return this.k==='c'?co():es();},
    cuerpo(){const k=this.k||'e';return `<div class="ap-line"><div class="seg" role="group" aria-label="Parte"><button type="button" data-a="k" data-v="e" class="${k==='e'?'active':''}">Estrofa</button><button type="button" data-a="k" data-v="c" class="${k==='c'?'active':''}">Coro</button></div>${play('p','Música')}</div>
      <textarea id="letra" rows="3" maxlength="4000" placeholder="Letra" aria-label="Letra: ${PARTE[k].toLowerCase()}">${esc(X.letra[k])}</textarea><p class="ap-label">Si no te sale la melodía, prueba con estas notas</p>${tarareo()}`;},
    monta(){const k=this.k||'e';$('letra').addEventListener('input',e=>{X.letra[k]=e.target.value;keep();});},
    entra(){const me=this;me.k=me.k||'e';S.orden=me.ver();acts.p=()=>toca('p',[{l:me.ver()}]);acts.k=v=>{document.activeElement?.blur?.();const on=B.on;B.stop();me.k=v;S.orden=me.ver();S.sel=S.orden[0];paint();pinta();if(on)acts.p();};onPick=i=>{sel(i);hear(i);};}},
  hoja],
sacar:[
  {titulo:'Marca el ritmo',texto:'Pon la canción en otro aparato y toca el botón cada vez que moverías el pie.',cuerpo(){return `<button type="button" class="ap-tap" id="tap">${this.n>3?`<b>${X.bpm}</b><span>golpes por minuto</span>`:`<b>Toca aquí</b><span>${this.n?`${this.n} de 4`:'al ritmo de la canción'}</span>`}</button>`;},
    monta(){$('tap').addEventListener('pointerdown',e=>{e.preventDefault();this.golpe();});$('tap').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();this.golpe();}});},
    golpe(){const t=performance.now(),T=this.T;if(T.length&&t-T[T.length-1]>2200)T.length=0;T.push(t);if(T.length>9)T.shift();this.n=T.length;if(T.length>3){X.bpm=Math.min(200,Math.max(40,Math.round(60000*(T.length-1)/(t-T[0]))));keep();}
      const b=$('tap');b.innerHTML=this.n>3?`<b>${X.bpm}</b><span>golpes por minuto</span>`:`<b>Toca aquí</b><span>${this.n} de 4</span>`;b.classList.remove('pum');void b.offsetWidth;b.classList.add('pum');vis.wave.push({t:.1,c:Math.random()});vis.poke(900);},
    entra(){this.T=[];this.n=0;S.orden=null;S.sel=-1;onPick=i=>{sel(i);hear(i);};}},
  nota('Busca la nota','Ve tocando notas mientras suena la canción. La que encaja cuando termina el coro suele ser la buena. Si suena triste, prueba en menor.'),
  {titulo:'Prueba el círculo',texto:'Escucha estos junto con la canción y quédate con el que calce. Hay canciones que usan más de uno.',ver:()=>es(),
    cuerpo(){return `<div class="ap-chips largo">${ORDENES[X.mode].map((l,k)=>{const on=B.on&&sonando==='o'+k;return `<button type="button" data-a="o" data-v="${k}" class="${String(l)===String(es())?'si':''}">${on?I.stop:I.play}<b>${l.map(sym).join(' ')}</b></button>`;}).join('')}</div><div class="ap-line">${inst()}${vel()}</div>`;},
    entra(){S.orden=es();acts.o=k=>{const l=ORDENES[X.mode][k];X.ef=l.slice();X.orig=l.slice();keep();S.orden=l;toca('o'+k,[{l}],{drums:false});paint();};onPick=i=>{sel(i);hear(i);};}},
  cambia,hoja]
};
let paso=0;const P=()=>PASOS[flow][paso];
const val=(f)=>typeof f==='function'?f.call(P()):f;
function brilla(){if(!reduced.matches){vis.wave.push({t:0,c:.1},{t:-.16,c:.4});vis.poke(1600);}navigator.vibrate?.(12);}
function pinta(){
  const p=P(),n=PASOS[flow].length-1,y=el.panel.scrollTop,t=val(p.titulo),x=val(p.texto),activo=document.activeElement?.id;
  if(activo==='letra'||activo==='titulo'){                            // mientras se escribe no se toca el panel
    const b=el.panel.querySelector('.ap-play');if(b){const h=document.createElement('div');h.innerHTML=play(b.dataset.a,b.dataset.t,b.dataset.v);b.className=h.firstChild.className;b.innerHTML=h.firstChild.innerHTML;}return;}
  el.panel.innerHTML=`${p.fin?'':`<p class="ap-kicker">${paso+1} de ${n}</p>`}${t?`<h2>${t}</h2>`:''}${x?`<p class="ap-text">${x}</p>`:''}<div class="ap-body">${p.cuerpo?.()||''}</div>
    <div class="ap-foot"><button type="button" class="ap-back" data-a="atras"${paso?'':' hidden'}>Atrás</button>${p.fin?'':`<button type="button" class="ap-next ready" data-a="sigue">${paso===n-1?'Ver la canción':'Siguiente'}</button>`}</div>`;
  el.panel.scrollTop=y;p.monta?.();
}
function ir(n){
  B.stop();X.vivo=false;paso=Math.max(0,Math.min(PASOS[flow].length-1,n));X.paso=paso;keep();Object.assign(S,{orden:null,at:-1,glow:{},pick:-1,parte:-1,slide:false,sel:es()[0]});guide(null);onPick=null;
  acts={...comunes,sigue:()=>ir(paso+1),atras:()=>ir(paso-1)};P().entra?.();el.panel.scrollTop=0;document.activeElement?.blur?.();pinta();paint();
  el.flow.querySelectorAll('button').forEach(b=>{const on=b.dataset.flow===flow;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
}
el.flow.addEventListener('click',e=>{const b=e.target.closest('[data-flow]');if(!b||b.dataset.flow===flow)return;B.stop();flow=b.dataset.flow;X=SONG[flow];ir(X.paso);});
document.addEventListener('circulos:notation',e=>{latin=e.detail==='latin';paint();pinta();});
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||''))return;if(e.key>='1'&&e.key<='7'){rest();onPick?.(e.key-1);}});
(()=>{const p=document.querySelector('.app-picker');if(!p)return;const b=document.createElement('button');b.type='button';b.className='app-choice tuto-menu-item';b.innerHTML='<span class="app-choice-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.6 2.6c-.8.4-1.2.9-1.2 1.8M12 16.9v.1"/></svg></span><strong>Ver tutorial</strong>';b.addEventListener('click',()=>{window.CirculosShell?.toggleMenu(false);ir(0);});p.appendChild(b);})();
window.Canciones={ir,get X(){return X;},S,get paso(){return paso;}};
ir(X.paso);layout();
lib()?.load().then(()=>{if(P().ver)pinta();}).catch(()=>{});
})();
