/* Círculos Music · modelo C · página Círculos
   Tres pasteles, siempre en el mismo lugar: cada color junta un acorde mayor con su relativo menor.
   En el centro vibran las tres notas del acorde elegido: sus ondas siguen la proporción real de frecuencias. */
(()=>{
'use strict';
/* ───────── Teoría ───────── */
const KEYSETS={
  major:[['C','C D E F G A B'],['G','G A B C D E F#'],['D','D E F# G A B C#'],['A','A B C# D E F# G#'],['E','E F# G# A B C# D#'],['B','B C# D# E F# G# A#'],['F#','F# G# A# B C# D# E#'],['Db','Db Eb F Gb Ab Bb C'],['Ab','Ab Bb C Db Eb F G'],['Eb','Eb F G Ab Bb C D'],['Bb','Bb C D Eb F G A'],['F','F G A Bb C D E']],
  minor:[['C','C D Eb F G Ab Bb'],['G','G A Bb C D Eb F'],['D','D E F G A Bb C'],['A','A B C D E F G'],['E','E F# G A B C D'],['B','B C# D E F# G A'],['F#','F# G# A B C# D E'],['C#','C# D# E F# G# A B'],['G#','G# A# B C# D# E F#'],['Eb','Eb F Gb Ab Bb Cb Db'],['Bb','Bb C Db Eb F Gb Ab'],['F','F G Ab Bb C Db Eb']]
};
for(const m in KEYSETS)KEYSETS[m]=KEYSETS[m].map(([tonic,scale])=>({tonic,scale:scale.split(' ')}));
const MODES={
  major:{qualities:['major','minor','minor','major','major','minor','diminished'],degrees:['I','ii','iii','IV','V','vi','vii°'],functions:['Tónica','Supertónica','Mediante','Subdominante','Dominante','Superdominante','Sensible'],label:'mayor'},
  minor:{qualities:['minor','diminished','major','minor','minor','major','major'],degrees:['i','ii°','III','iv','v','VI','VII'],functions:['Tónica','Supertónica','Mediante','Subdominante','Dominante menor','Submediante','Subtónica'],label:'menor'}
};
const PROGS={
  major:[{n:'Pop',d:[0,4,5,3]},{n:'Clásica',d:[0,3,4,0]},{n:'Años 50',d:[0,5,3,4]},{n:'Jazz',d:[1,4,0]},{n:'Balada',d:[5,3,0,4]},{n:'Canon',d:[0,4,5,2,3,0,3,4]}],
  minor:[{n:'Clásica',d:[0,3,4,0]},{n:'Épica',d:[0,5,2,6]},{n:'Rock',d:[0,6,5,6]},{n:'Folk',d:[0,3,6,2]},{n:'Bolero',d:[0,3,1,4]}]
};
const PC={C:0,'B#':0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,Fb:4,'E#':5,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11,Cb:11};
const LATIN={C:'DO',D:'RE',E:'MI',F:'FA',G:'SOL',A:'LA',B:'SI'};
const INTERVALS={major:[0,4,7],minor:[0,3,7],diminished:[0,3,6]};
const QUALITY={major:'mayor',minor:'menor',diminished:'disminuido'};
const fifth=pc=>(pc*7)%12;

/* ───────── Estado ───────── */
const store={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
const NOTATION_KEY='circulos-notation',KEY_KEY='circulos-key';
const state={mode:'major',keyIndex:0,degree:0,inversion:0,pos:0,instrument:'guitar',notation:store.get(NOTATION_KEY)==='latin'?'latin':'english'};
(()=>{const s=(store.get(KEY_KEY)||'').split(':');if(s[0]==='minor'||s[0]==='major'){state.mode=s[0];const i=Number(s[1]);if(i>=0&&i<12)state.keyIndex=i;}})();
let fromLink=false;
(()=>{
  const q=new URLSearchParams(location.search);
  if(q.get('escala')==='menor')state.mode='minor';else if(q.get('tono'))state.mode='major';
  const tono=(q.get('tono')||'').replace('♯','#').replace('♭','b');
  if(tono){const pc=PC[tono.charAt(0).toUpperCase()+tono.slice(1)],i=KEYSETS[state.mode].findIndex(k=>PC[k.tonic]===pc);if(i>=0)state.keyIndex=i;}
  const d=Number(q.get('acorde'));if(d>=1&&d<=7){state.degree=d-1;fromLink=true;}
  if(q.get('inst')==='piano')state.instrument='piano';
})();
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const el={stage:$('estudio'),panel:$('instrumento'),fn:$('chordFn'),wheel:$('rueda'),row:$('chordRow'),progs:$('progList'),keyNote:$('keyNote'),sig:$('keySig'),piano:$('pianoKeyboard'),pianoNotes:$('pianoVoicingText'),pianoPanel:$('pianoPanel'),guitarPanel:$('guitarPanel'),
  title:$('circleChordTitle'),notes:$('chordNotes'),inst:$('instrumento'),neck:$('neck'),pick:$('posPick'),posLabel:$('posLabel'),posActions:$('posActions')};

const key=()=>KEYSETS[state.mode][state.keyIndex],mode=()=>MODES[state.mode];
function note(n){const acc=n.slice(1).replace(/#/g,'♯').replace(/b/g,'♭');return (state.notation==='english'?n[0]:LATIN[n[0]])+acc;}
function chords(){const k=key(),m=mode();return k.scale.map((root,i)=>({index:i,root,rootPc:PC[root],quality:m.qualities[i],degree:m.degrees[i],functionName:m.functions[i],notes:[k.scale[i],k.scale[(i+2)%7],k.scale[(i+4)%7]]}));}
const selected=()=>chords()[state.degree];
const symbol=c=>note(c.root)+(c.quality==='minor'?'m':c.quality==='diminished'?'°':'');
const longName=c=>`${note(c.root)} ${QUALITY[c.quality]}`;
const tonicPc=()=>PC[key().tonic];
/* Columna del acorde dentro de la ventana de 7: a = tónica y su relativo, b = a la izquierda, c = a la derecha, d = el disminuido */
const TONE={major:['a','b','c','b','c','a','d'],minor:['a','d','a','b','c','b','c']};
const tone=i=>`var(--p-${TONE[state.mode][i]})`;
const posOfKey=()=>state.mode==='major'?state.keyIndex:(state.keyIndex+9)%12;
function signature(){
  const s=key().scale,sh=s.filter(n=>n.includes('#')).length,fl=s.filter(n=>n.includes('b')).length;
  return sh?`${sh} ${sh===1?'sostenido':'sostenidos'}`:fl?`${fl} ${fl===1?'bemol':'bemoles'}`:'Sin alteraciones';
}
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5Z"/></svg>',STOP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>';

/* ───────── Sonido ───────── */
const piano=()=>window.CirculosPiano;
const pianoOpen=()=>state.instrument==='piano';
function triadMidis(c,inv=0){
  const n=INTERVALS[c.quality].map(i=>60+c.rootPc+i);
  for(let i=0;i<inv;i++)n.push(n.shift()+12);
  return n;
}
function sound(c,{inv=0,onlyBass=false}={}){
  const bass=36+c.rootPc+(c.rootPc<4?12:0);
  piano()?.play(onlyBass?[bass]:[bass,...triadMidis(c,inv)],{roll:.028,velocity:.78});
}

/* ═════════ El círculo: mayores afuera, menores adentro ═════════ */
const NS='http://www.w3.org/2000/svg';
const S=(n,a={},kids=[])=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);kids.forEach(c=>e.appendChild(c));return e;};
const C=200,R_OUT=200,R_MID=133,R_IN=80,EDGE=9;
let rot=0;const segs={out:[],in:[]};
function arc(r0,r1,a0,a1,g=EDGE/2+1.6){       // el borde redondeado lo da el trazo del mismo color
  r0+=EDGE/2;r1-=EDGE/2;
  const o=r=>Math.asin(g/r)*180/Math.PI,p=(r,a)=>[C+r*Math.cos(a*Math.PI/180),C+r*Math.sin(a*Math.PI/180)].map(v=>v.toFixed(2)).join(' ');
  return `M${p(r1,a0+o(r1))}A${r1} ${r1} 0 0 1 ${p(r1,a1-o(r1))}L${p(r0,a1-o(r0))}A${r0} ${r0} 0 0 0 ${p(r0,a0+o(r0))}Z`;
}
function buildWheel(){
  const g=S('g',{class:'dial-rot'});
  for(let p=0;p<12;p++)for(const ring of ['out','in']){
    const [r0,r1]=ring==='out'?[R_MID+1.6,R_OUT]:[R_IN,R_MID-1.6],mid=(-90+p*30)*Math.PI/180,rm=(r0+r1)/2;
    const x=C+rm*Math.cos(mid),y=C+rm*Math.sin(mid),t=S('text',{x,y});
    const lg=S('g',{class:'dial-lbl'},[t]);lg.style.transformOrigin=`${x}px ${y}px`;
    const s=S('g',{class:`sector ${ring}`,style:`--d:${p}`,'data-pos':p,'data-ring':ring},[S('path',{d:arc(r0,r1,-105+p*30,-75+p*30)}),lg]);
    g.appendChild(s);segs[ring][p]={g:s,t,lg};
  }
  const w=waves;w.echo=S('g',{class:'w-echo'});w.paths=[0,1,2].map(i=>S('path',{class:'w w'+i}));
  const hub=document.createElement('button');hub.type='button';hub.className='hub';hub.id='rcPlay';hub.setAttribute('aria-label','Escuchar el acorde');hub.innerHTML=PLAY;
  el.wheel.replaceChildren(S('svg',{viewBox:'0 0 400 400','aria-hidden':'true'},[S('g',{class:'waves'},w.paths),g,w.echo]),hub);
}
/* El corazón del círculo: tres ondas, una por nota. Sus ondulaciones son la proporción real de frecuencias del acorde */
const LOBES={major:[4,5,6],minor:[10,12,15],diminished:[5,6,7]},RAD=[63,49,35];
const waves={amp:[0,0,0],n:[4,5,6],e:0,t:0,raf:0,last:0};
function wavePath(i,t){
  const n=waves.n[i],a=(2.1+9*waves.e)*Math.sqrt(5/n)*(i===2?.75:1),R=RAD[i]+2*waves.e,v=(i%2?-1:1)*(.9+i*.25);let d='';
  for(let k=0;k<180;k++){const q=k*Math.PI/90,r=R+a*Math.sin(n*q+t*v*3);d+=(k?'L':'M')+(C+r*Math.cos(q)).toFixed(1)+' '+(C+r*Math.sin(q)).toFixed(1);}
  return d+'Z';
}
const drawWaves=()=>waves.paths.forEach((p,i)=>p.setAttribute('d',wavePath(i,waves.t)));
function waveLoop(now){
  const dt=Math.min(.05,(now-waves.last)/1000||.016);waves.last=now;waves.t+=dt*(.35+1.5*waves.e);waves.e*=Math.exp(-dt*1.7);
  drawWaves();waves.raf=waves.e>.004&&!document.hidden?requestAnimationFrame(waveLoop):0;
}
function setWaves(c){waves.n=LOBES[c.quality];el.wheel.style.setProperty('--note',tone(c.index));drawWaves();}
function ring(c){                              // al sonar, las tres ondas vibran y una se abre hasta el borde
  setWaves(c);if(reduced.matches)return;
  waves.e=1;waves.last=performance.now();if(!waves.raf)waves.raf=requestAnimationFrame(waveLoop);
  for(let k=0;k<3;k++){const p=S('path',{d:wavePath(0,waves.t+k)});waves.echo.appendChild(p);
    p.animate([{transform:'scale(1)',opacity:.9},{transform:'scale(3.4)',opacity:0}],{duration:1700,delay:k*190,easing:'cubic-bezier(.2,.65,.3,1)',fill:'both'}).finished.then(()=>p.remove(),()=>p.remove());}
}
function applyRotation(animate=true){
  el.wheel.classList.toggle('no-anim',!animate);
  el.wheel.querySelector('.dial-rot').style.transform=`rotate(${rot}deg)`;
  for(const r of ['out','in'])segs[r].forEach(s=>s.lg.style.transform=`rotate(${-rot}deg)`);
}
function rotateTo(t,animate=true){while(t-rot>180)t-=360;while(t-rot<-180)t+=360;rot=t;applyRotation(animate);}
const segOf=c=>c.quality==='major'?segs.out[fifth(c.rootPc)]:segs.in[(fifth(c.rootPc)+9)%12];
function paintWheel(){
  const win=new Map(chords().map(c=>[segOf(c),c]));
  for(const ring of ['out','in'])segs[ring].forEach((s,pos)=>{
    const c=win.get(s);
    s.t.textContent=c?symbol(c):ring==='out'?note(KEYSETS.major[pos].tonic):note(KEYSETS.minor[(pos+3)%12].tonic)+'m';
    s.t.classList.toggle('long',s.t.textContent.length>3);
    s.g.classList.toggle('lit',!!c);s.g.classList.toggle('tonic',c?.index===0);s.g.classList.toggle('sel',c?.index===state.degree);
    if(c)s.g.style.setProperty('--note',tone(c.index));
  });
}
function lightSeg(c,ms=320){const s=segOf(c);if(!s)return;s.g.classList.add('sounding');clearTimeout(s.off);s.off=setTimeout(()=>s.g.classList.remove('sounding'),ms);}

function setKeyAt(pos,ring,{quiet=false}={}){
  stopProg();
  if(ring)state.mode=ring==='in'?'minor':'major';
  state.keyIndex=state.mode==='major'?pos:(pos+3)%12;
  state.degree=0;state.inversion=0;state.pos=0;store.set(KEY_KEY,`${state.mode}:${state.keyIndex}`);
  render();
  if(!quiet){const c=selected();sound(c);hit(c);}
}
(()=>{                                     // tocar o girar con el dedo
  const w=el.wheel;let drag=null;
  const angle=e=>{const r=w.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI;};
  const near=()=>((Math.round(-rot/30)%12)+12)%12;
  const preview=n=>{state.keyIndex=state.mode==='major'?n:(n+3)%12;state.degree=0;paintKey();paintWheel();setWaves(selected());renderRow();};   // la ventana de color se queda arriba mientras gira
  w.addEventListener('pointerdown',e=>{
    if(e.button>0||e.target.closest('.hub')||!e.target.closest('.sector'))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:angle(e),moved:false,seg:e.target.closest('.sector'),near:near()};w.setPointerCapture(e.pointerId);
  });
  w.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(!drag.moved){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;drag.moved=true;w.classList.add('is-drag');stopProg();}
    let d=angle(e)-drag.a;while(d>180)d-=360;while(d<-180)d+=360;drag.a=angle(e);rot+=d;applyRotation(false);
    const n=near();if(n!==drag.near){drag.near=n;preview(n);navigator.vibrate?.(4);piano()?.play(60+tonicPc(),{velocity:.35});}
  });
  const end=e=>{
    if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;
    w.classList.remove('is-drag');
    if(d.moved){setKeyAt(near(),null);return;}
    if(e.type==='pointerup')setKeyAt(Number(d.seg.dataset.pos),d.seg.dataset.ring);
  };
  w.addEventListener('pointerup',end);w.addEventListener('pointercancel',end);
  w.tabIndex=0;
  w.addEventListener('keydown',e=>{
    const d={ArrowRight:1,ArrowDown:1,ArrowLeft:11,ArrowUp:11}[e.key];if(!d||e.target!==w)return;
    e.preventDefault();setKeyAt((posOfKey()+d)%12,null);
  });
})();

/* ═════════ Las siete barras: los acordes ═════════ */
function renderRow(){
  el.row.innerHTML=chords().map((c,i)=>`<button class="bar" type="button" data-degree="${i}" style="--note:${tone(i)};--i:${i}" aria-label="${c.degree}, ${longName(c)}, ${c.functionName}"><span class="bar-deg">${c.degree}</span><span class="bar-name" style="--len:${symbol(c).length}">${symbol(c)}</span></button>`).join('');
  syncRow();
}
function syncRow(){el.row.querySelectorAll('.bar').forEach(b=>{const on=Number(b.dataset.degree)===state.degree;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});}
/* Se elige al apoyar el dedo: suena al instante, como una tecla */
let tapped=0;
el.row.addEventListener('pointerdown',e=>{const b=e.target.closest('.bar');if(!b||e.button>0)return;tapped=Date.now();stopProg();pickDegree(Number(b.dataset.degree));});
el.row.addEventListener('click',e=>{const b=e.target.closest('.bar');if(!b||Date.now()-tapped<800)return;stopProg();pickDegree(Number(b.dataset.degree));});
function hit(c){
  ring(c);lightSeg(c);
  const b=el.row.querySelector(`[data-degree="${c.index}"]`);
  if(b&&!reduced.matches)b.animate([{transform:'scale(1)'},{transform:'scale(.93)',offset:.2},{transform:'scale(1.03)',offset:.55},{transform:'none'}],{duration:420,easing:'ease-out'});
}
function pickDegree(i){
  const same=i===state.degree;state.degree=i;if(!same){state.inversion=0;state.pos=0;}
  const c=selected();sound(c,{onlyBass:pianoOpen()&&!same});hit(c);        // con el piano abierto, el teclado toca las demás notas
  syncRow();paintWheel();renderChord();
}

/* ═════════ Escala y progresiones: filas que se recorren ═════════ */
let run=null;
function renderProgs(){
  const list=chords(),cell=(txt,sub,col,attr)=>`<button class="cell" type="button" style="--note:${col}" ${attr}><b>${txt}</b><small>${sub}</small></button>`;
  const scale=`<div class="prog is-scale" data-run="scale"><button class="prog-play" type="button" aria-label="Escuchar la escala">${PLAY}</button><h3>Escala</h3><div class="cells">${key().scale.map((n,i)=>cell(note(n),i+1,'var(--p-a)',`data-note="${i}" aria-label="Nota ${note(n)}"`)).join('')}</div></div>`;
  el.progs.innerHTML=scale+PROGS[state.mode].map((p,i)=>`<div class="prog" data-run="${i}"><button class="prog-play" type="button" aria-label="Escuchar la progresión ${p.n}">${PLAY}</button><h3>${p.n}</h3><div class="cells">${p.d.map(d=>cell(symbol(list[d]),list[d].degree,tone(d),`data-chord="${d}" aria-label="${longName(list[d])}"`)).join('')}</div></div>`).join('');
}
function stopProg(){
  if(!run)return;run.timers.forEach(clearTimeout);const r=run;run=null;
  document.querySelectorAll('.cell.on').forEach(c=>c.classList.remove('on'));
  const b=r.row?.querySelector('.prog-play');if(b)b.innerHTML=PLAY;r.row?.classList.remove('is-playing');
}
function scaleMidis(){
  const s=key().scale,start=48+tonicPc()+(tonicPc()>6?0:12);let prev=start-1;
  const m=s.map(n=>{let x=prev+1;while(x%12!==PC[n])x++;prev=x;return x;});return [...m,m[0]+12];
}
async function playRow(row){
  const same=run&&run.row===row;stopProg();if(same)return;
  const me=run={row,timers:[]};row.classList.add('is-playing');row.querySelector('.prog-play').innerHTML=STOP;
  await piano()?.ready?.();if(run!==me)return;
  const cells=[...row.querySelectorAll('.cell')],at=(ms,f)=>me.timers.push(setTimeout(f,ms));
  const on=i=>{cells.forEach((c,k)=>c.classList.toggle('on',k===i));};
  if(row.dataset.run==='scale'){const m=scaleMidis();m.forEach((x,i)=>at(i*300,()=>{piano().play(x,{velocity:.72});on(i%7);}));at(m.length*300+300,stopProg);}
  else{const d=PROGS[state.mode][Number(row.dataset.run)].d;d.forEach((deg,i)=>at(i*1000,()=>{on(i);pickDegree(deg);}));at(d.length*1000+250,stopProg);}
}
el.progs.addEventListener('click',e=>{
  if(e.target.closest('.prog-play')){playRow(e.target.closest('.prog'));return;}
  const c=e.target.closest('.cell');if(!c)return;stopProg();
  c.classList.add('on');setTimeout(()=>c.classList.remove('on'),600);
  if(c.dataset.note!==undefined)piano()?.play(scaleMidis()[Number(c.dataset.note)],{velocity:.75});else pickDegree(Number(c.dataset.chord));
});
el.wheel.addEventListener('click',e=>{if(e.target.closest('.hub')){stopProg();const c=selected();sound(c);hit(c);}});

/* ═════════ El acorde elegido ═════════ */
function renderChord(){
  const c=selected();
  el.title.textContent=longName(c);el.fn.textContent=c.functionName;el.inst.style.setProperty('--note',tone(c.index));setWaves(c);
  el.notes.innerHTML=c.notes.map((n,i)=>`<button type="button"${i?'':' class="is-root"'} data-n="${i}" aria-label="Nota ${note(n)}">${note(n)}</button>`).join('');
  renderPiano();renderNeck();
  window.circulosChord={name:longName(c),rootPc:c.rootPc,quality:c.quality,degree:c.index};
  document.dispatchEvent(new CustomEvent('circulos:chord'));
}
el.notes.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;const m=triadMidis(selected())[Number(b.dataset.n)];piano()?.play(m,{velocity:.8});});
$('chordPlay').addEventListener('click',()=>{const c=selected();pianoOpen()?sound(c,{inv:state.inversion}):strum();hit(c);});

/* ═════════ El mástil: uno solo, y la posición se desliza por él ═════════ */
const OPEN=[64,59,55,50,45,40],FRETS=22;            // 1.ª a 6.ª cuerda
let neck=null;
const lib=()=>window.CirculosChords;
const triad=()=>{const c=selected();return lib()?.findTriad(c.rootPc,c.quality)||null;};
const tokens=p=>p.x.trim().split(/\s+/).map(v=>v.toLowerCase()==='x'?null:Number(v));
function buildNeck(){
  const box=el.neck,W=Math.round(box.clientWidth);if(!W)return;
  const small=W<820,L=small?34:52,FW=small?Math.max(56,(W-L)/5.4):Math.max(78,(W-L)/12.5),GAP=small?35:42,T=GAP*.62,H=GAP*5+T*2,V=W-L,NUT=small?20:28,NW=small?6:8;
  const board=S('g',{class:'n-move'}),fy=i=>T+i*GAP;
  board.appendChild(S('rect',{class:'n-nut',x:NUT-NW,y:0,width:NW,height:H}));
  for(let f=1;f<=FRETS;f++){
    board.appendChild(S('rect',{class:'n-fret',x:NUT+f*FW-1,y:0,width:2,height:H}));
    const cx=NUT+(f-.5)*FW;
    if([3,5,7,9,15,17,19,21].includes(f))board.appendChild(S('circle',{class:'n-inlay',cx,cy:H/2,r:GAP*.15}));
    if(f===12)[1.5,3.5].forEach(k=>board.appendChild(S('circle',{class:'n-inlay',cx,cy:fy(k),r:GAP*.15})));
    const t=S('text',{class:'n-num',x:cx,y:H+(small?22:28)});t.textContent=f;board.appendChild(t);
  }
  const strings=OPEN.map((_,i)=>S('path',{class:'n-string','stroke-width':1+i*.42,d:`M0 ${fy(i)}H${V}`}));
  const barre=S('rect',{class:'n-barre',width:GAP*.62,rx:GAP*.31});
  const dots=OPEN.map((_,i)=>{const t=S('text',{});const g=S('g',{class:'n-dot','data-s':i},[S('circle',{r:GAP*.43}),t]);g.style.transform=`translate(${NUT+FW/2}px,${fy(i)}px) scale(0)`;return{g,t};});
  const over=S('g',{class:'n-move'},[barre,...dots.map(d=>d.g)]);
  const hits=S('g',{},OPEN.map((_,i)=>S('rect',{class:'n-hit','data-s':i,x:0,y:fy(i)-GAP/2,width:V,height:GAP})));
  const win=S('svg',{x:L,y:0,width:V,height:H+(small?30:38),class:'n-win'},[S('rect',{class:'n-board',width:V,height:H,rx:18}),board,...strings,over,hits]);
  const left=OPEN.map((_,i)=>{const t=S('text',{class:'n-tab',x:L/2-2,y:fy(i)});return t;});
  const svg=S('svg',{width:W,height:H+(small?30:38),viewBox:`0 0 ${W} ${H+(small?30:38)}`,role:'img'},[...left,win]);
  box.replaceChildren(svg);
  neck={W,L,V,FW,GAP,T,H,NUT,fy,board,over,barre,dots,strings,left,svg,cam:0,frets:[]};
}
function renderNeck(animate=true){
  const entry=triad();
  if(!entry){lib()?.load().then(()=>{if(triad())renderNeck(false);}).catch(()=>{el.posLabel.textContent='No se pudieron cargar las posiciones, revisa tu conexión';});return;}
  if(!neck)buildNeck();if(!neck)return;
  state.pos=Math.min(state.pos,entry.p.length-1);
  const n=neck,p=entry.p[state.pos],fr=tokens(p),on=fr.filter(f=>f>0),lo=on.length?Math.min(...on):1,hi=on.length?Math.max(...on):1;
  const total=n.NUT+FRETS*n.FW;let cam=0;
  if(n.NUT+hi*n.FW>n.V)cam=n.NUT+(lo+hi-1)/2*n.FW-n.V/2;else if(n.V>800&&lo>6)cam=0;
  cam=Math.max(0,Math.min(total-n.V,cam));n.cam=cam;n.frets=fr;
  n.svg.classList.toggle('no-anim',!animate);
  [n.board,n.over].forEach(g=>g.style.transform=`translateX(${-cam}px)`);
  const c=selected(),byPc=new Map(c.notes.map(x=>[PC[x],x]));
  fr.forEach((f,i)=>{
    const d=n.dots[i],pc=(OPEN[i]+(f||0))%12,nm=byPc.get(pc);
    if(f>0){d.g.classList.toggle('root',pc===c.rootPc);d.t.textContent=nm?note(nm):'';d.t.classList.toggle('long',d.t.textContent.length>2);
      d.g.style.transform=`translate(${n.NUT+(f-.5)*n.FW}px,${n.fy(i)}px) scale(1)`;}
    else d.g.style.transform=`${(d.g.style.transform||'').replace(/scale\([^)]*\)/,'')} scale(0)`;
    n.left[i].textContent=f===null?'×':f===0?'○':'';n.left[i].classList.toggle('off',f===null);
    n.strings[i].classList.toggle('off',f===null);
  });
  const b=/cejilla/i.test(p.l),idx=fr.map((f,i)=>f>0?i:-1).filter(i=>i>=0),show=b&&idx.length>1;
  n.barre.style.opacity=show?1:0;
  if(show){const a=idx[0],z=idx[idx.length-1];n.barre.setAttribute('height',n.fy(z)-n.fy(a)+n.GAP*.62);n.barre.style.transform=`translate(${n.NUT+(lo-.5)*n.FW-n.GAP*.31}px,${n.fy(a)-n.GAP*.31}px)`;}
  n.svg.setAttribute('aria-label',`${longName(c)}, posición ${state.pos+1}: trastes de la 1.ª a la 6.ª cuerda ${fr.map(f=>f===null?'no se toca':f).join(', ')}`);
  el.posLabel.textContent=`Posición ${state.pos+1} de ${entry.p.length}`+(show?`, con cejilla en el traste ${lo}`:lo>3?`, desde el traste ${lo}`:', al inicio del mástil');
  if(el.pick.dataset.id!==entry.id){el.pick.dataset.id=entry.id;el.pick.innerHTML=entry.p.map((q,i)=>{const o=tokens(q).filter(f=>f>0);return `<button type="button" data-p="${i}" aria-label="Posición ${i+1}, traste ${Math.min(...o)}"><b>${i+1}</b><small>traste ${Math.min(...o)}</small></button>`;}).join('');}
  [...el.pick.children].forEach((x,i)=>{x.classList.toggle('active',i===state.pos);x.setAttribute('aria-pressed',String(i===state.pos));});
  const k=`${entry.id}:g${state.pos}`;if(el.posActions.dataset.k!==k){el.posActions.dataset.k=k;el.posActions.innerHTML=lib().actionsHtml(k,{small:false,what:'esta posición'});}
}
function setPos(i,play=true){
  const e=triad();if(!e)return;state.pos=(i+e.p.length)%e.p.length;renderNeck();
  const b=el.pick.children[state.pos];if(b)el.pick.scrollTo({left:b.offsetLeft-el.pick.clientWidth/2+b.offsetWidth/2,behavior:reduced.matches?'auto':'smooth'});
  if(play)setTimeout(strum,reduced.matches?0:260);
}
el.pick.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b)setPos(Number(b.dataset.p));});
$('posPlay').addEventListener('click',()=>strum());
/* Las cuerdas vibran de verdad: una onda entre el dedo y el puente */
const vib=[];
function shake(i,delay=0){
  if(!neck||reduced.matches)return;const f=neck.frets[i],x0=f>0?neck.NUT+(f-.5)*neck.FW-neck.cam:0,t0=performance.now()+delay,s=neck.strings[i],y=neck.fy(i),me={};vib[i]=me;
  s.setAttribute('d',`M0 ${y}H${neck.V}`);
  const step=t=>{
    if(vib[i]!==me||!neck)return;const p=(t-t0)/900;
    if(p>=1){s.setAttribute('d',`M0 ${y}H${neck.V}`);return;}
    if(p>0){const A=(4+i*.6)*Math.pow(1-p,2)*Math.sin((t-t0)*(.16-.012*i)),a=Math.max(0,x0),m=(neck.V-a)/4;s.setAttribute('d',`M0 ${y}H${a}q${m} ${A*2} ${m*2} 0t${m*2} 0`.replace(/t.*/,`q${m} ${A*2} ${m*2} 0`));}
    requestAnimationFrame(step);
  };requestAnimationFrame(step);
}
function strum(){
  if(!neck)return;const l=neck.frets.map((f,i)=>f===null?null:{m:OPEN[i]+f,s:i}).filter(Boolean).reverse();
  window.CirculosGuitarra?.play(l,{roll:.045,velocity:.85});l.forEach((x,k)=>shake(x.s,k*45));
}
function pluck(i){const f=neck.frets[i];if(f===null||f===undefined)return;window.CirculosGuitarra?.play([{m:OPEN[i]+f,s:i}],{velocity:.85,cut:false});shake(i);}
(()=>{                                     // tocar una cuerda, rasguear con el mouse o deslizar para cambiar de posición
  let d=null;const strAt=e=>{const r=el.neck.getBoundingClientRect(),i=Math.round((e.clientY-r.top-neck.T)/neck.GAP);return i>=0&&i<6?i:-1;};
  el.neck.addEventListener('pointerdown',e=>{if(!neck||e.button>0)return;d={x:e.clientX,y:e.clientY,t:e.pointerType,s:strAt(e)};if(d.t==='mouse'&&d.s>=0)pluck(d.s);});
  el.neck.addEventListener('pointermove',e=>{if(!d||d.t!=='mouse'||!(e.buttons&1))return;const s=strAt(e);if(s!==d.s){d.s=s;if(s>=0)pluck(s);}});
  el.neck.addEventListener('pointerup',e=>{if(!d)return;const dx=e.clientX-d.x,q=d;d=null;if(q.t==='mouse')return;
    if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(e.clientY-q.y)*1.4)setPos(state.pos+(dx<0?1:-1));else if(Math.hypot(dx,e.clientY-q.y)<12&&q.s>=0)pluck(q.s);});
  el.neck.addEventListener('pointercancel',()=>{d=null;});
})();
let neckW=0;new ResizeObserver(()=>{const w=el.neck.clientWidth;if(w&&Math.abs(w-neckW)>1){neckW=w;neck=null;renderNeck(false);}}).observe(el.neck);
let instW=el.inst.clientWidth;addEventListener('resize',()=>{if(Math.abs(el.inst.clientWidth-instW)>1){instW=el.inst.clientWidth;renderPiano();}});

/* ═════════ Piano: teclas de DO 48 a DO 84 ═════════ */
function renderPiano(){
  const c=selected(),v=triadMidis(c,state.inversion),vs=new Set(v),pcs=new Map(c.notes.map(n=>[PC[n],n]));
  const labels=(state.notation==='english'?['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B']:['DO','DO♯','RE','RE♯','MI','FA','FA♯','SOL','SOL♯','LA','LA♯','SI']);
  const kw=Math.max(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--key-w'))||48,(el.piano.parentElement.clientWidth||0)/24),frag=document.createDocumentFragment();let w=0;
  for(let m=48;m<=88;m++){
    const pc=m%12,black=[1,3,6,8,10].includes(pc),k=document.createElement('span');
    k.className=`${black?'black-key':'white-key'}${pcs.has(pc)?' chord-tone':''}${vs.has(m)?' voicing-tone':''}${pc===c.rootPc?' root-tone':''}`;
    k.textContent=pcs.has(pc)?note(pcs.get(pc)):labels[pc];
    if(black)k.style.left=`${w*kw}px`;else w++;
    frag.appendChild(k);
  }
  el.piano.replaceChildren(frag);el.piano.style.minWidth=`${w*kw}px`;el.piano.style.setProperty('--key-w',kw+'px');
  el.pianoNotes.textContent=`Notas: ${v.map(m=>note(pcs.get(m%12))).join(', ')}`;
  document.querySelectorAll('[data-inversion]').forEach(b=>b.classList.toggle('active',Number(b.dataset.inversion)===state.inversion));
}
document.querySelectorAll('[data-inversion]').forEach(b=>b.addEventListener('click',()=>{state.inversion=Number(b.dataset.inversion);renderPiano();}));

/* ───────── Instrumento, nombre de las notas y modo ───────── */
function setInstrument(i){
  state.instrument=i==='piano'?'piano':'guitar';
  document.querySelectorAll('[data-instrument]').forEach(b=>{const on=b.dataset.instrument===state.instrument;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
  el.pianoPanel.classList.toggle('hidden',state.instrument!=='piano');el.guitarPanel.classList.toggle('hidden',state.instrument!=='guitar');
}
document.querySelectorAll('[data-instrument]').forEach(b=>b.addEventListener('click',()=>{setInstrument(b.dataset.instrument);if(pianoOpen())renderPiano();}));
document.querySelectorAll('[data-nomenclature]').forEach(b=>b.addEventListener('click',()=>{
  state.notation=b.dataset.nomenclature==='latin'?'latin':'english';store.set(NOTATION_KEY,state.notation);const d=state.degree,p=state.pos;render();state.pos=p;renderNeck(false);document.dispatchEvent(new CustomEvent('circulos:notation',{detail:state.notation}));
}));
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.mode!==state.mode)setKeyAt(posOfKey(),b.dataset.mode==='minor'?'in':'out');}));

function paintKey(){
  el.keyNote.innerHTML=`${note(key().tonic)} <span>${mode().label}</span>`;el.keyNote.style.setProperty('--len',el.keyNote.textContent.length);el.sig.textContent=signature();
}
function render(animate=true){
  document.querySelectorAll('[data-mode]').forEach(b=>{const on=b.dataset.mode===state.mode;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
  document.querySelectorAll('[data-nomenclature]').forEach(b=>{const on=b.dataset.nomenclature===state.notation;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
  paintKey();paintWheel();rotateTo(-posOfKey()*30,animate);renderRow();renderProgs();renderChord();
}
window.Circulos={share(){
  const c=selected(),url=new URL(location.pathname,location.origin);
  url.searchParams.set('tono',key().tonic);if(state.mode==='minor')url.searchParams.set('escala','menor');
  url.searchParams.set('acorde',String(c.index+1));if(pianoOpen())url.searchParams.set('inst','piano');
  const L=LATIN[c.root[0]],acc=c.root.slice(1).replace('#','♯').replace('b','♭');
  return{text:`Mira el ${L[0]+L.slice(1).toLowerCase()+acc} ${QUALITY[c.quality]}`,url:url.toString(),title:'Círculos Music'};
}};

/* ───────── Arranque: el círculo gira hasta su lugar ───────── */
buildWheel();setInstrument(state.instrument);render(false);
if(!reduced.matches&&!fromLink){
  rot-=120;applyRotation(false);el.stage.classList.add('boot');
  requestAnimationFrame(()=>requestAnimationFrame(()=>{el.stage.classList.add('boot-go');rotateTo(-posOfKey()*30,true);setTimeout(()=>el.stage.classList.remove('boot','boot-go'),1500);}));
}
if(fromLink)addEventListener('load',()=>el.inst.scrollIntoView());
})();
