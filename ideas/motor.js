/* Círculos Music · ideas de diseño: lo común a las tres (teoría, sonido, mástil, piano, menú) */
(()=>{
'use strict';
const KEYS={
  major:['C D E F G A B','G A B C D E F#','D E F# G A B C#','A B C# D E F# G#','E F# G# A B C# D#','B C# D# E F# G# A#','F# G# A# B C# D# E#','Db Eb F Gb Ab Bb C','Ab Bb C Db Eb F G','Eb F G Ab Bb C D','Bb C D Eb F G A','F G A Bb C D E'],
  minor:['A B C D E F G','E F# G A B C D','B C# D E F# G A','F# G# A B C# D E','C# D# E F# G# A B','G# A# B C# D# E F#','Eb F Gb Ab Bb Cb Db','Bb C Db Eb F Gb Ab','F G Ab Bb C Db Eb','C D Eb F G Ab Bb','G A Bb C D Eb F','D E F G A Bb C']};
const QUAL={major:['major','minor','minor','major','major','minor','dim'],minor:['minor','dim','major','minor','minor','major','major']};
const DEG={major:['I','ii','iii','IV','V','vi','vii°'],minor:['i','ii°','III','iv','v','VI','VII']};
const INT={major:[0,4,7],minor:[0,3,7],dim:[0,3,6]},RATIO={major:[4,5,6],minor:[10,12,15],dim:[5,6,7]},QN={major:'mayor',minor:'menor',dim:'disminuido'};
const PC={C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,'E#':5,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11,Cb:11};
const nice=n=>n.replace('#','♯').replace(/(.)b/,'$1♭');
const S={mode:'major',k:0,i:0,inst:null,pos:0};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const chords=()=>KEYS[S.mode][S.k].split(' ').map((n,i,a)=>{const q=QUAL[S.mode][i];return{i,n,pc:PC[n],q,deg:DEG[S.mode][i],sym:nice(n)+(q==='minor'?'m':q==='dim'?'°':''),name:nice(n)+' '+QN[q],notes:[a[i],a[(i+2)%7],a[(i+4)%7]],ratio:RATIO[q]};});
const $=(s,r=document)=>r.querySelector(s);
const cur=()=>chords()[S.i];
const emit=(t,d)=>document.dispatchEvent(new CustomEvent('idea:'+t,{detail:d}));

/* sin zoom */
for(const t of ['gesturestart','gesturechange'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault();},{passive:false});
document.addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault();},{passive:false});
document.addEventListener('dblclick',e=>e.preventDefault());

/* sonido */
function midis(c){return INT[c.q].map(x=>60+c.pc+x);}
function sound(c){
  if(S.inst==='guitar'&&shape){const O=[64,59,55,50,45,40];window.CirculosGuitarra?.play(shape.map((f,i)=>f===null?null:{m:O[i]+f,s:i}).filter(Boolean).reverse(),{roll:.045,velocity:.85});return;}
  window.CirculosPiano?.play([36+c.pc+(c.pc<4?12:0),...midis(c)],{roll:.03,velocity:.8});
}
function pick(i,o={}){S.i=i;S.pos=0;paint();const c=cur();if(!o.quiet){sound(c);emit('hit',{c,x:o.x,y:o.y});}}

/* dibujo de los botones */
const row=$('#acordes'),big=$('#actual'),key=$('#tonal');
key.innerHTML='<button type="button" data-k="-1" aria-label="Tonalidad anterior"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="k-name" aria-label="Cambiar entre mayor y menor"></button><button type="button" data-k="1" aria-label="Tonalidad siguiente"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>';
key.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.k)S.k=(S.k+Number(b.dataset.k)+12)%12;else S.mode=S.mode==='major'?'minor':'major';
  S.i=0;S.pos=0;paint();const c=cur();emit('key',{c});sound(c);emit('hit',{c});});
function paint(){
  const l=chords(),c=l[S.i];
  $('.k-name',key).innerHTML=`${nice(l[0].n)} <i>${S.mode==='major'?'mayor':'menor'}</i>`;
  if(row.children.length!==7)row.innerHTML=l.map((_,i)=>`<button type="button" data-i="${i}" style="--i:${i}"><b></b></button>`).join('');
  [...row.children].forEach((b,i)=>{b.firstChild.textContent=l[i].sym;b.setAttribute('aria-label',l[i].name);b.classList.toggle('on',i===S.i);b.setAttribute('aria-pressed',String(i===S.i));});
  if(big){big.innerHTML=`<strong style="--n:${c.sym.length}">${c.sym}</strong><span>${c.notes.map(nice).join('&ensp;')}</span>`;big.classList.remove('in');void big.offsetWidth;big.classList.add('in');}
  emit('chord',{c});if(S.inst)panel();
}
let t0=0;
row.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-i]');if(!b||e.button>0)return;t0=Date.now();pick(+b.dataset.i,{x:e.clientX,y:e.clientY});});
row.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b||Date.now()-t0<700)return;const r=b.getBoundingClientRect();pick(+b.dataset.i,{x:r.left+r.width/2,y:r.top+r.height/2});});
addEventListener('keydown',e=>{if(e.key>='1'&&e.key<='7')pick(e.key-1);else if(e.key===' '&&!e.target.closest('button')){e.preventDefault();pick(S.i);}else if(e.key==='Escape'){open(null);menu(false);}});

/* guitarra y piano */
let data=null,shape=null;const P=document.createElement('section');P.className='panel';P.setAttribute('aria-label','Cómo se toca');P.inert=true;
P.innerHTML='<div class="p-top"><h2></h2><button type="button" class="p-x" aria-label="Cerrar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="p-body"></div><div class="p-pos"></div>';
document.body.appendChild(P);
const tools=$('#ver');tools.innerHTML='<button type="button" data-v="guitar">Guitarra</button><button type="button" data-v="piano">Piano</button>';
tools.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)open(S.inst===b.dataset.v?null:b.dataset.v);});
$('.p-x',P).addEventListener('click',()=>open(null));
P.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b){S.pos=+b.dataset.p;panel();sound(cur());emit('hit',{c:cur()});return;}if(e.target.closest('.p-body')){sound(cur());emit('hit',{c:cur()});}});
const alto=()=>document.body.style.setProperty('--ph',P.offsetHeight+'px');addEventListener('resize',alto);
async function open(v){
  S.inst=v;document.body.classList.toggle('with-panel',!!v);P.inert=!v;[...tools.children].forEach(b=>{b.classList.toggle('on',b.dataset.v===v);b.setAttribute('aria-pressed',String(b.dataset.v===v));});
  emit('panel',{open:!!v});if(!v)return;S.pos=0;
  if(v==='guitar'&&!data)data=await fetch('../chords-data.json').then(r=>r.json()).catch(()=>null);
  panel();
}
function panel(){
  const c=cur();$('h2',P).textContent=c.name;const pos=$('.p-pos',P),body=$('.p-body',P);shape=null;
  if(S.inst==='piano'){pos.innerHTML='';body.innerHTML=piano(c);alto();return;}
  const f={major:'mayor',minor:'m',dim:'dim'}[c.q],e=data?.entries.find(x=>x.f===f&&x.r.split('/').some(n=>PC[n]===c.pc));
  if(!e){body.innerHTML='<p>No se pudieron cargar las posiciones</p>';return;}
  S.pos=Math.min(S.pos,e.p.length-1);shape=e.p[S.pos].x.split(/\s+/).map(v=>v==='x'?null:+v);
  body.innerHTML=neck(c,shape);pos.innerHTML=e.p.map((_,i)=>`<button type="button" data-p="${i}" class="${i===S.pos?'on':''}" aria-label="Posición ${i+1}">${i+1}</button>`).join('');alto();
}
/* A la izquierda solo ○ (cuerda al aire) y × (no se toca): los números de traste van debajo */
function neck(c,fr){
  const on=fr.filter(f=>f>0),lo=Math.min(...on),hi=Math.max(...on),st=hi<=5?1:lo,N=Math.max(5,hi-st+1),W=360,G=32,T=20,L=30,fw=(W-L-10)/N,O=[4,11,7,2,9,4],nm=new Map(c.notes.map(n=>[PC[n],nice(n)]));
  let s=`<svg viewBox="0 0 ${W} ${T*2+G*5+24}" role="img" aria-label="${c.name} en guitarra">`;
  for(let k=st===1?1:0;k<=N;k++)s+=`<path class="fr" d="M${L+k*fw} ${T}V${T+G*5}"/>`;
  for(let k=0;k<N;k++)s+=`<text class="num" x="${L+(k+.5)*fw}" y="${T+G*5+34}">${st+k}</text>`;
  if(st===1)s+=`<path class="nut" d="M${L} ${T-1}V${T+G*5+1}"/>`;
  fr.forEach((f,i)=>{const y=T+i*G;s+=`<path class="st${f===null?' off':''}" style="stroke-width:${1+i*.32}" d="M${L} ${y}H${W-4}"/>`;
    if(f===null)s+=`<path class="mk" d="M9 ${y-5}l10 10m0-10l-10 10"/>`;else if(f===0)s+=`<circle class="mk" cx="14" cy="${y}" r="6"/>`;});
  fr.forEach((f,i)=>{if(!f)return;const y=T+i*G,x=L+(f-st+.5)*fw,pc=(O[i]+f)%12;s+=`<g class="dot${pc===c.pc?' root':''}"><circle cx="${x}" cy="${y}" r="14.5"/><text x="${x}" y="${y+5}">${nm.get(pc)||''}</text></g>`;});
  return s+'</svg>';
}
function piano(c){
  const on=new Map(midis(c).map((m,i)=>[m,nice(c.notes[i])])),lo=60,hi=83,B=[1,3,6,8,10];let w='',b='',t='',x=0;
  for(let m=lo;m<=hi;m++){const k=m%12,h=on.has(m),cl=h?(k===c.pc?' root':' on'):'';
    if(B.includes(k)){b+=`<rect class="bk${cl}" x="${x*26-8}" y="0" width="16" height="92" rx="5"/>`;if(h)t+=`<text class="${cl}" x="${x*26}" y="80" style="font-size:9.5px">${on.get(m)}</text>`;}
    else{w+=`<rect class="wk${cl}" x="${x*26+1}" y="0" width="24" height="150" rx="7"/>`;if(h)t+=`<text class="${cl}" x="${x*26+13}" y="134">${on.get(m)}</text>`;x++;}}
  return `<svg class="pi" viewBox="0 0 364 150" role="img" aria-label="${c.name} en piano">${w}${b}${t}</svg>`;
}

/* menú a la izquierda */
const M=document.createElement('aside');M.className='menu';M.inert=true;M.setAttribute('aria-label','Menú');
M.innerHTML='<button type="button" class="m-x" aria-label="Cerrar menú"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button><nav>'+['Círculos','Acordes','Favoritos','Mi ID','Tutorial'].map((n,i)=>`<button type="button" class="${i?'':'on'}">${n}</button>`).join('')+'</nav>';
const V=document.createElement('div');V.className='veil';document.body.append(V,M);
const mb=$('#menu');mb.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 8h18M3 16h12"/></svg>';mb.setAttribute('aria-label','Abrir menú');
function menu(o){document.body.classList.toggle('with-menu',o);M.inert=!o;}
mb.addEventListener('click',()=>menu(true));V.addEventListener('click',()=>menu(false));M.addEventListener('click',()=>menu(false));

window.Idea={chords,cur,S,reduced,start(){paint();setTimeout(()=>emit('hit',{c:cur(),soft:true}),700);}};
})();

/* Lienzo de hilos: miles de puntos unidos por líneas finas, calculados en la tarjeta gráfica */
window.Hilos=(cv,vs,fs,{filas,puntos,claro,capas=1})=>{
  const gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true});if(!gl)return null;
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x;};
  const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);gl.useProgram(p);
  const a=new Float32Array(filas*puntos*2);for(let i=0,k=0;i<filas;i++)for(let j=0;j<puntos;j++){a[k++]=j/(puntos-1);a[k++]=i/(filas-1);}
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);const l=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);claro?gl.blendFunc(gl.ZERO,gl.SRC_COLOR):gl.blendFunc(gl.ONE,gl.ONE);
  const U={},u=n=>U[n]??(U[n]=gl.getUniformLocation(p,n));let q=1;
  const size=()=>{q=Math.min(2,devicePixelRatio||1);cv.width=Math.round(cv.clientWidth*q);cv.height=Math.round(cv.clientHeight*q);gl.viewport(0,0,cv.width,cv.height);};
  size();new ResizeObserver(size).observe(cv);
  return{gl,u,get q(){return q;},draw(set){claro?gl.clearColor(1,1,1,1):gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);set(gl,u);for(let k=capas-1;k>=0;k--){if(capas>1)gl.uniform1f(u('K'),k);if(puntos===2)gl.drawArrays(gl.LINES,0,filas*2);else for(let i=0;i<filas;i++)gl.drawArrays(gl.LINE_STRIP,i*puntos,puntos);}}};
};
/* Reloj común: corre solo si la página está a la vista; con movimiento reducido dibuja un cuadro por cambio */
window.Reloj=f=>{
  let last=0,raf=0;const loop=n=>{raf=0;const dt=Math.min(.05,(n-last)/1000||.016);last=n;f(dt);if(!document.hidden&&!Idea.reduced.matches)raf=requestAnimationFrame(loop);};
  const go=()=>{if(!raf)raf=requestAnimationFrame(loop);};document.addEventListener('visibilitychange',go);['idea:hit','idea:chord','idea:panel'].forEach(t=>document.addEventListener(t,go));addEventListener('resize',go);go();
};
