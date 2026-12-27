/* Círculos Music · v2 · página Círculos
   Rueda de las 12 tonalidades (círculo de quintas): mayores afuera, menores adentro.
   Los 7 acordes de la tonalidad se iluminan en la rueda; tocarlos los hace sonar.
   Progresiones para practicar, posiciones en carrusel y teclado de piano. */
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
const SHARP=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],FLAT=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const LATIN={C:'DO',D:'RE',E:'MI',F:'FA',G:'SOL',A:'LA',B:'SI'};
const INTERVALS={major:[0,4,7],minor:[0,3,7],diminished:[0,3,6]};
const QUALITY={major:'mayor',minor:'menor',diminished:'disminuido'};
/* Color de cada nota: la rueda de quintas recorre el círculo cromático */
const hue=pc=>(20+((pc*7)%12)*30)%360;
const fifth=pc=>(pc*7)%12;

/* ───────── Estado (la nomenclatura se comparte con la página Acordes) ───────── */
const store={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
const NOTATION_KEY='circulos-notation',KEY_KEY='circulos-key';
const state={mode:'major',keyIndex:0,degree:0,inversion:0,instrument:'guitar',notation:store.get(NOTATION_KEY)==='latin'?'latin':'english'};
/* La última tonalidad elegida se recuerda */
(()=>{const s=(store.get(KEY_KEY)||'').split(':');if(s[0]==='minor'||s[0]==='major'){state.mode=s[0];const i=Number(s[1]);if(i>=0&&i<12)state.keyIndex=i;}})();
/* Enlace compartido: ?tono=A&escala=menor&acorde=1&inst=piano */
let fromLink=false;
(function readLink(){
  const q=new URLSearchParams(location.search);
  if(q.get('tono')||q.get('escala'))fromLink=true;
  if(q.get('escala')==='menor')state.mode='minor';else if(q.get('tono'))state.mode='major';
  const tono=(q.get('tono')||'').replace('♯','#').replace('♭','b');
  if(tono){const pc=PC[tono.charAt(0).toUpperCase()+tono.slice(1)];const i=KEYSETS[state.mode].findIndex(k=>PC[k.tonic]===pc);if(i>=0)state.keyIndex=i;}
  const d=Number(q.get('acorde'));if(d>=1&&d<=7){state.degree=d-1;fromLink=true;}
  if(q.get('inst')==='piano')state.instrument='piano';
})();

const $=id=>document.getElementById(id);
const el={wheel:$('rueda'),row:$('chordRow'),progs:$('progList'),keyName:$('keyName'),piano:$('pianoKeyboard'),pianoNotes:$('pianoVoicingText'),pianoPanel:$('pianoPanel'),guitarPanel:$('guitarPanel'),
  title:$('circleChordTitle'),kicker:$('chordKicker'),notes:$('chordNotes'),play:$('chordPlay'),pos:$('circleChordPositions'),dots:$('carDots'),count:$('carCount'),carNav:$('carNav')};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

const key=()=>KEYSETS[state.mode][state.keyIndex];
const mode=()=>MODES[state.mode];
function note(n){
  const acc=n.slice(1).replace('#','♯').replace('b','♭');
  return state.notation==='english'?n[0]+acc:(LATIN[n[0]]||n[0])+acc;
}
function chords(){
  const k=key(),m=mode();
  return k.scale.map((root,i)=>({index:i,root,rootPc:PC[root],quality:m.qualities[i],degree:m.degrees[i],functionName:m.functions[i],notes:[k.scale[i],k.scale[(i+2)%7],k.scale[(i+4)%7]]}));
}
const selected=()=>chords()[state.degree];
const symbol=c=>note(c.root)+(c.quality==='minor'?'m':c.quality==='diminished'?'°':'');
const longName=c=>`${note(c.root)} ${QUALITY[c.quality]}`;
const keyLabel=()=>`${note(key().tonic)} ${mode().label}`;
const tonicPc=()=>PC[key().tonic];
/* Posición en la rueda (0 = arriba): mayores afuera, su relativa menor adentro */
const posOfKey=()=>state.mode==='major'?state.keyIndex:(state.keyIndex+9)%12;
function signature(){
  const s=key().scale,sh=s.filter(n=>n.includes('#')).length,fl=s.filter(n=>n.includes('b')).length;
  return sh?`${sh} ${sh===1?'sostenido':'sostenidos'}`:fl?`${fl} ${fl===1?'bemol':'bemoles'}`:'sin alteraciones';
}

/* ───────── Sonido ───────── */
const piano=()=>window.CirculosPiano;
function triadMidis(c,inv=0,base=60){
  const n=INTERVALS[c.quality].map(i=>base+c.rootPc+i);
  while(n[0]>=base+12)n.forEach((_,i)=>n[i]-=12);
  for(let i=0;i<inv;i++)n.push(n.shift()+12);
  return n;
}
function playChord(c,{inv=0,bass=true,velocity=.78}={}){
  const m=triadMidis(c,inv);
  if(bass)m.unshift(36+c.rootPc+(c.rootPc<4?12:0));
  piano()?.play(m,{roll:.028,velocity});
}

/* ───────── La rueda ───────── */
const NS='http://www.w3.org/2000/svg';
const svgEl=(n,a={})=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e;};
const C=200,R_OUT=196,R_MID=132,R_IN=86,GAP=1.2;
let rot=0;                         // giro acumulado de la rueda (grados)
const segs={out:[],in:[]};
function arc(r0,r1,a0,a1){
  const p=(r,a)=>[C+r*Math.cos(a*Math.PI/180),C+r*Math.sin(a*Math.PI/180)];
  const [x0,y0]=p(r1,a0),[x1,y1]=p(r1,a1),[x2,y2]=p(r0,a1),[x3,y3]=p(r0,a0);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r1} ${r1} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}A${r0} ${r0} 0 0 0 ${x3.toFixed(2)} ${y3.toFixed(2)}Z`;
}
function buildWheel(){
  const svg=svgEl('svg',{viewBox:'0 0 400 400','aria-hidden':'true'});
  const g=svgEl('g',{class:'rueda-rot'});g.style.transformOrigin='200px 200px';
  for(let p=0;p<12;p++){
    const a0=-90-15+p*30+GAP/2,a1=-90+15+p*30-GAP/2,mid=(-90+p*30)*Math.PI/180;
    ['out','in'].forEach(ring=>{
      const [r0,r1]=ring==='out'?[R_MID,R_OUT]:[R_IN,R_MID];
      const pc=ring==='out'?PC[KEYSETS.major[p].tonic]:PC[KEYSETS.minor[(p+3)%12].tonic];
      const s=svgEl('g',{class:`seg ${ring}`,'data-pos':p,'data-ring':ring});s.style.setProperty('--h',hue(pc));
      s.appendChild(svgEl('path',{class:'seg-bg',d:arc(r0,r1,a0,a1)}));
      const rm=(r0+r1)/2,lx=C+rm*Math.cos(mid),ly=C+rm*Math.sin(mid);
      const lg=svgEl('g',{class:'seg-lbl'});lg.style.transformOrigin=`${lx}px ${ly}px`;
      const t=svgEl('text',{x:lx,y:ly});lg.appendChild(t);s.appendChild(lg);
      g.appendChild(s);segs[ring][p]={g:s,t,lg,pc};
    });
  }
  svg.appendChild(g);
  // marcador fijo arriba
  svg.appendChild(svgEl('path',{class:'rueda-marker',d:`M${C-7} 0 L${C+7} 0 L${C} 9 Z`,transform:'translate(0,-12)'}));
  const center=document.createElement('div');center.className='rueda-center';
  center.innerHTML='<div class="rc-in"><div class="rc-key" id="rcKey"></div><div class="rc-mode" id="rcMode"></div><div class="rc-sig" id="rcSig"></div></div><button class="rc-play" id="rcPlay" type="button" aria-label="Escuchar la escala"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5Z"/></svg>Escala</button>';
  el.wheel.replaceChildren(svg,center);
  el.wheel.classList.add('no-anim');
  requestAnimationFrame(()=>requestAnimationFrame(()=>el.wheel.classList.remove('no-anim')));
}
function setRotation(target,animate=true){
  // el camino más corto
  let t=target;while(t-rot>180)t-=360;while(t-rot<-180)t+=360;rot=t;
  applyRotation(animate);
}
function applyRotation(animate){
  if(!animate)el.wheel.classList.add('no-anim');
  el.wheel.querySelector('.rueda-rot').style.transform=`rotate(${rot}deg)`;
  for(const ring of ['out','in'])segs[ring].forEach(s=>{s.lg.style.transform=`rotate(${-rot}deg)`;});
  if(!animate)requestAnimationFrame(()=>requestAnimationFrame(()=>el.wheel.classList.remove('no-anim')));
}
function paintWheel(){
  const p=posOfKey(),list=chords(),sel=selected();
  const win=new Map();     // "out:3" -> acorde
  list.forEach(c=>{
    const f=fifth(c.rootPc);
    const k=c.quality==='major'?`out:${f}`:`in:${(f+9)%12}`;
    win.set(k,c);
  });
  for(const ring of ['out','in'])segs[ring].forEach((s,pos)=>{
    const c=win.get(`${ring}:${pos}`);
    const base=ring==='out'?note(KEYSETS.major[pos].tonic):note(KEYSETS.minor[(pos+3)%12].tonic)+'m';
    s.t.textContent=c?symbol(c):base;
    s.g.classList.toggle('win',!!c);
    s.g.classList.toggle('dim',!!c&&c.quality==='diminished');
    s.g.classList.toggle('tonic',!!c&&c.index===0);
    s.g.classList.toggle('sel',!!c&&c.index===sel.index);
    s.g.setAttribute('aria-label',c?`${c.degree}, ${longName(c)}`:base);
    if(c)s.g.dataset.degree=c.index;else delete s.g.dataset.degree;
  });
  el.wheel.classList.add('has-key');
  setRotation(-p*30);
  const k=$('rcKey'),m=$('rcMode'),sg=$('rcSig');
  const changed=k.dataset.v!==keyLabel();
  k.textContent=note(key().tonic);m.textContent=mode().label;sg.textContent=signature();k.dataset.v=keyLabel();
  if(changed&&!reduced.matches){const box=el.wheel.querySelector('.rc-in');box.classList.remove('rc-swap');void box.offsetWidth;box.classList.add('rc-swap');}
}
function pulseSeg(c){
  const f=fifth(c.rootPc),s=c.quality==='major'?segs.out[f]:segs.in[(f+9)%12];
  if(!s)return;s.g.classList.remove('pulse');void s.g.getBBox();s.g.classList.add('pulse');
}
/* Elegir por toque o girando con el dedo */
function setKeyAt(pos,ring){
  stopProg();
  if(ring==='in'){state.mode='minor';state.keyIndex=(pos+3)%12;}
  else if(ring==='out'){state.mode='major';state.keyIndex=pos;}
  else state.keyIndex=state.mode==='major'?pos:(pos+3)%12;
  state.degree=0;state.inversion=0;store.set(KEY_KEY,`${state.mode}:${state.keyIndex}`);
  render();
}
(()=>{
  const w=el.wheel;let drag=null;
  const angle=e=>{const r=w.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI;};
  w.addEventListener('pointerdown',e=>{
    if(e.button>0||e.target.closest('.rueda-center'))return;
    const r=w.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
    if(Math.hypot(dx,dy)>r.width/2+6)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:angle(e),rot0:rot,moved:false,seg:e.target.closest('.seg')};
    w.setPointerCapture(e.pointerId);
  });
  w.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
    if(!drag.moved){drag.moved=true;w.classList.add('is-drag');}
    let d=angle(e)-drag.a;while(d>180)d-=360;while(d<-180)d+=360;
    drag.a=angle(e);rot+=d;applyRotation(false);
    const near=((Math.round(-rot/30)%12)+12)%12;
    if(near!==drag.near){drag.near=near;if(drag.near!==undefined&&navigator.vibrate)navigator.vibrate(4);}
  });
  const end=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    w.classList.remove('is-drag');
    const d=drag;drag=null;
    if(d.moved){const pos=((Math.round(-rot/30)%12)+12)%12;rot=-Math.round(-rot/30)*30;setKeyAt(pos,null);return;}
    if(d.seg){
      const pos=Number(d.seg.dataset.pos),ring=d.seg.dataset.ring;
      const same=(ring==='out'&&state.mode==='major'&&pos===state.keyIndex)||(ring==='in'&&state.mode==='minor'&&(pos+3)%12===state.keyIndex);
      if(same){pickDegree(0,true);return;}       // la tónica otra vez: suena
      setKeyAt(pos,ring);
    }
  };
  w.addEventListener('pointerup',end);w.addEventListener('pointercancel',end);
  // teclado: flechas giran la rueda
  w.tabIndex=0;
  w.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();setKeyAt((posOfKey()+1)%12,state.mode==='major'?'out':'in');}
    if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();setKeyAt((posOfKey()+11)%12,state.mode==='major'?'out':'in');}
  });
})();

/* ───────── Los 7 acordes ───────── */
function renderRow(){
  const list=chords();
  el.row.innerHTML=list.map((c,i)=>`<button class="cchip ${c.quality}${c.index===state.degree?' active':''}" type="button" data-degree="${i}" style="--h:${hue(c.rootPc)};--i:${i}" aria-pressed="${c.index===state.degree}" aria-label="${c.degree}, ${longName(c)}, ${c.functionName}">
    <span class="cc-deg">${c.degree}</span><span class="cc-name">${symbol(c)}</span><span class="cc-fn">${c.functionName}</span></button>`).join('');
}
function syncRow(){
  el.row.querySelectorAll('.cchip').forEach(b=>{const on=Number(b.dataset.degree)===state.degree;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
}
el.row.addEventListener('click',e=>{const b=e.target.closest('.cchip');if(b){stopProg();pickDegree(Number(b.dataset.degree),true);}});
function flash(i){
  const b=el.row.querySelector(`[data-degree="${i}"]`);if(!b)return;
  b.classList.remove('is-playing');void b.offsetWidth;b.classList.add('is-playing');
}
function pickDegree(i,sound){
  const changed=i!==state.degree;
  state.degree=i;if(changed)state.inversion=0;
  const c=selected();
  if(sound){playChord(c);flash(i);pulseSeg(c);}
  syncRow();paintWheel();renderChordInfo();renderPiano();publish();
}

/* ───────── Progresiones ───────── */
let prog=null;
function renderScale(){
  const box=$('scaleNotes');if(!box)return;
  box.innerHTML=key().scale.map((n,i)=>`<span style="--h:${hue(PC[n])}" data-i="${i}">${note(n)}</span>`).join('');
  $('scaleSig').textContent=signature();
}
document.addEventListener('click',e=>{const s=e.target.closest?.('#scaleNotes span');if(!s)return;const n=key().scale[Number(s.dataset.i)];let m=60+PC[n];if(m<60+tonicPc())m+=12;piano()?.play(m,{velocity:.75});lightScale(Number(s.dataset.i));setTimeout(()=>lightScale(-1),500);});
function lightScale(i){const box=$('scaleNotes');box?.querySelectorAll('span').forEach(s=>s.classList.toggle('on',Number(s.dataset.i)===i));}
function renderProgs(){
  const list=chords();
  el.progs.innerHTML=PROGS[state.mode].map((p,i)=>`<button class="prog-btn" type="button" data-prog="${i}" aria-label="Escuchar progresión ${p.n}: ${p.d.map(d=>symbol(list[d])).join(', ')}">
    <span class="prog-ic"><svg class="p-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5Z"/></svg><svg class="p-stop" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2"/></svg></span>
    <span><strong>${p.n} · ${p.d.map(d=>list[d].degree).join('–')}</strong><small>${p.d.map((d,k)=>`<b data-k="${k}">${symbol(list[d])}</b>`).join(' ')}</small></span><i class="prog-bar"></i></button>`).join('');
}
function stopProg(){
  if(!prog)return;
  prog.timers.forEach(clearTimeout);prog.btn.classList.remove('is-playing');
  const bar=prog.btn.querySelector('.prog-bar');bar.getAnimations?.().forEach(a=>a.cancel());
  prog.btn.querySelectorAll('small b').forEach(b=>b.classList.remove('on'));
  prog=null;
}
el.progs.addEventListener('click',async e=>{
  const btn=e.target.closest('.prog-btn');if(!btn)return;
  const same=prog&&prog.btn===btn;stopProg();if(same)return;
  const p=PROGS[state.mode][Number(btn.dataset.prog)],beat=reduced.matches?1100:1000;
  prog={btn,timers:[]};btn.classList.add('is-playing');
  await piano()?.ready?.();
  if(!prog||prog.btn!==btn)return;
  btn.querySelector('.prog-bar').animate?.([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:beat*p.d.length,easing:'linear',fill:'forwards'});
  p.d.forEach((deg,k)=>{
    prog.timers.push(setTimeout(()=>{
      btn.querySelectorAll('small b').forEach(b=>b.classList.toggle('on',Number(b.dataset.k)===k));
      pickDegree(deg,true);
    },k*beat));
  });
  prog.timers.push(setTimeout(()=>stopProg(),p.d.length*beat+200));
});

/* ───────── Información del acorde elegido ───────── */
function renderChordInfo(){
  const c=selected();
  el.title.textContent=longName(c);
  el.kicker.innerHTML=`<b>${c.degree}</b> ${c.functionName} de ${keyLabel()}`;
  el.notes.innerHTML=`Notas: <b>${c.notes.map(note).join(' · ')}</b>`;
  $('instrumento').style.setProperty('--h',hue(c.rootPc));
}
el.play.addEventListener('click',()=>{const c=selected();playChord(c,{inv:state.inversion});flash(state.degree);pulseSeg(c);
  el.piano.querySelectorAll('.pk-on,.pk-root').forEach((k,i)=>setTimeout(()=>{k.classList.add('performance-playing');setTimeout(()=>k.classList.remove('performance-playing'),240);},i*30));
});

/* Escala de la tonalidad */
document.addEventListener('click',async e=>{
  if(!e.target.closest('#rcPlay'))return;
  await piano()?.ready?.();
  const s=key().scale,start=48+tonicPc()+(tonicPc()>6?0:12);let prev=start-1;
  const midis=s.map(n=>{let m=prev+1;while(m%12!==PC[n])m++;prev=m;return m;});midis.push(midis[0]+12);
  midis.forEach((m,i)=>setTimeout(()=>{piano()?.play(m,{velocity:.7});lightScale(i%7);},i*230));
  setTimeout(()=>lightScale(-1),midis.length*230+250);
});

/* ───────── Piano: teclas de DO 48 a DO 84, en orden cromático ───────── */
function cssPx(name,fallback){const v=parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));return Number.isFinite(v)&&v>0?v:fallback;}
function renderPiano(){
  const c=selected(),v=triadMidis(c,state.inversion),vs=new Set(v),pcs=new Set(c.notes.map(n=>PC[n])),labels=state.notation==='english'?['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B']:['DO','DO♯','RE','RE♯','MI','FA','FA♯','SOL','SOL♯','LA','LA♯','SI'];
  const w=cssPx('--key-w',52)+(innerWidth<=560?2:3),frag=document.createDocumentFragment();
  let whites=0;
  for(let midi=48;midi<=84;midi++){
    const pc=midi%12,black=[1,3,6,8,10].includes(pc),k=document.createElement('span');
    k.className=`${black?'black-key':'white-key'}${pcs.has(pc)?' chord-tone':''}${vs.has(midi)?' voicing-tone':''}${pc===c.rootPc?' root-tone':''}`;
    k.textContent=labels[pc];
    if(black)k.style.left=`${whites*w}px`;else whites++;
    frag.appendChild(k);
  }
  el.piano.replaceChildren(frag);
  el.piano.style.minWidth=`${whites*w}px`;
  const flat=key().tonic.includes('b')||(state.mode==='minor'&&['F','Bb','Eb','C','G','D'].includes(key().tonic));
  el.pianoNotes.textContent=v.map(m=>note((flat?FLAT:SHARP)[m%12])).join(' · ');
  document.querySelectorAll('[data-inversion]').forEach(b=>b.classList.toggle('active',Number(b.dataset.inversion)===state.inversion));
}
document.querySelectorAll('[data-inversion]').forEach(b=>b.addEventListener('click',()=>{state.inversion=Number(b.dataset.inversion);renderPiano();playChord(selected(),{inv:state.inversion,bass:false});}));

/* ───────── Instrumento ───────── */
function setInstrument(inst){
  state.instrument=inst==='piano'?'piano':'guitar';
  document.querySelectorAll('[data-instrument]').forEach(b=>b.classList.toggle('active',b.dataset.instrument===state.instrument));
  el.pianoPanel.classList.toggle('hidden',state.instrument!=='piano');
  el.guitarPanel.classList.toggle('hidden',state.instrument!=='guitar');
  el.carNav.style.visibility=state.instrument==='guitar'?'':'hidden';
}
document.querySelectorAll('[data-instrument]').forEach(b=>b.addEventListener('click',()=>setInstrument(b.dataset.instrument)));

/* ───────── Carrusel de posiciones ───────── */
const cards=()=>[...el.pos.querySelectorAll('.chord-position-card')];
function carIndex(){const list=cards();if(!list.length)return 0;const x=el.pos.scrollLeft;let best=0,bd=1e9;list.forEach((c,i)=>{const d=Math.abs(c.offsetLeft-el.pos.offsetLeft-x);if(d<bd){bd=d;best=i;}});return best;}
function syncCar(){
  const list=cards(),i=carIndex(),n=list.length;
  el.count.textContent=n?`${i+1} / ${n}`:'–';
  if(el.dots.childElementCount!==n)el.dots.innerHTML=list.map(()=>'<i></i>').join('');
  [...el.dots.children].forEach((d,k)=>d.classList.toggle('on',k===i));
  el.carNav.querySelector('[data-car="-1"]').disabled=i<=0;
  const atEnd=el.pos.scrollLeft+el.pos.clientWidth>=el.pos.scrollWidth-4;
  el.carNav.querySelector('[data-car="1"]').disabled=atEnd||i>=n-1;
}
el.pos.addEventListener('scroll',()=>requestAnimationFrame(syncCar),{passive:true});
el.carNav.addEventListener('click',e=>{
  const b=e.target.closest('[data-car]');if(!b)return;
  const list=cards(),i=Math.max(0,Math.min(list.length-1,carIndex()+Number(b.dataset.car)));
  list[i]&&el.pos.scrollTo({left:list[i].offsetLeft-el.pos.offsetLeft,behavior:reduced.matches?'auto':'smooth'});
});
new MutationObserver(()=>{el.pos.scrollLeft=0;syncCar();}).observe(el.pos,{childList:true});

/* ───────── Nomenclatura (misma elección en Círculos y Acordes) ───────── */
function syncNotationButtons(){document.querySelectorAll('[data-nomenclature]').forEach(b=>b.classList.toggle('active',b.dataset.nomenclature===state.notation));}
document.querySelectorAll('[data-nomenclature]').forEach(b=>b.addEventListener('click',()=>{
  state.notation=b.dataset.nomenclature==='latin'?'latin':'english';store.set(NOTATION_KEY,state.notation);render();document.dispatchEvent(new CustomEvent('circulos:notation',{detail:state.notation}));
}));
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{
  if(b.dataset.mode===state.mode)return;
  // al cambiar de modo se pasa a la relativa (misma posición en la rueda): C mayor ↔ A menor
  const pos=posOfKey();setKeyAt(pos,b.dataset.mode==='minor'?'in':'out');
}));

/* ───────── Todo junto ───────── */
function publish(){
  const c=selected();
  window.circulosChord={name:longName(c),rootPc:c.rootPc,quality:c.quality,degree:c.index};
  document.dispatchEvent(new CustomEvent('circulos:chord'));
}
function render(){
  document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===state.mode));
  document.documentElement.style.setProperty('--h',hue(tonicPc()));
  el.keyName.textContent=keyLabel();
  syncNotationButtons();renderRow();renderProgs();renderScale();paintWheel();renderChordInfo();renderPiano();publish();
}

/* Datos para compartir el acorde elegido (los usa share.js) */
window.Circulos={
  share(){
    const c=selected(),url=new URL(location.pathname,location.origin);
    url.searchParams.set('tono',key().tonic);
    if(state.mode==='minor')url.searchParams.set('escala','menor');
    url.searchParams.set('acorde',String(c.index+1));
    if(state.instrument==='piano')url.searchParams.set('inst','piano');
    const L=LATIN[c.root[0]]||c.root[0],acc=c.root.slice(1).replace('#','♯').replace('b','♭');
    return{text:`Mira el ${L[0]+L.slice(1).toLowerCase()+acc} ${QUALITY[c.quality]}`,url:url.toString(),title:'Círculos Music'};
  },
  hue
};

buildWheel();
setInstrument(state.instrument);
render();
applyRotation(false);
if(fromLink)setTimeout(()=>document.getElementById('estudio')?.scrollIntoView({behavior:'auto'}),60);
})();
