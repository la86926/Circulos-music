/* Círculos Music · v2 · lo común a todas las páginas
   Arma la cabecera, el menú (el mismo en todas las páginas) y el pie; tema claro/oscuro;
   sin zoom; animaciones de entrada; cursor; introducción; aviso breve; modo sin internet e instalar. */
(()=>{
'use strict';
const VERSION='2.0.1';
const root=document.documentElement,media=matchMedia('(prefers-color-scheme: dark)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(hover: hover) and (pointer: fine)');
const store={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
const LOGO={light:'logo.svg?v=4',dark:'logo-dark.svg?v=4'};
const here=(location.pathname.split('/').pop()||'index.html');

/* ───────── Sin zoom: se siente como app y no se recarga por accidente ───────── */
for(const type of ['gesturestart','gesturechange','gestureend'])document.addEventListener(type,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches&&e.touches.length>1&&!e.target.closest?.('[data-pinch]'))e.preventDefault();},{passive:false});
document.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)e.preventDefault();},{passive:false});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['+','-','=','0'].includes(e.key))e.preventDefault();});
let lastTouchEnd=0;
document.addEventListener('touchend',e=>{const now=Date.now();if(now-lastTouchEnd<320&&!e.target.closest?.('#pianoKeyboard,input,textarea,select'))e.preventDefault();lastTouchEnd=now;},{passive:false});
if(/CriOS/i.test(navigator.userAgent))root.classList.add('chrome-ios');

/* ───────── Iconos ───────── */
const I={
  sun:'<svg class="t-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></svg>',
  moon:'<svg class="t-moon" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/></svg>',
  auto:'<svg class="t-auto" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17A8.5 8.5 0 0 0 12 3.5Z" fill="currentColor"/></svg>',
  close:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  circles:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.4" stroke-opacity=".35"/><circle cx="12" cy="12" r="2.6"/><circle cx="12" cy="3.6" r="1.6" class="dot"/><circle cx="19.3" cy="7.8" r="1.6" class="dot"/><circle cx="19.3" cy="16.2" r="1.6" class="dot"/><circle cx="12" cy="20.4" r="1.6" class="dot"/><circle cx="4.7" cy="16.2" r="1.6" class="dot"/><circle cx="4.7" cy="7.8" r="1.6" class="dot"/></svg>',
  chords:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4v16M10.67 4v16M15.33 4v16M20 4v16" stroke-opacity=".5"/><path d="M6 4h14" stroke-width="2.4"/><path d="M6 9h14M6 14h14M6 19h14" stroke-opacity=".3"/><circle class="dot" cx="10.67" cy="11.5" r="2"/><circle class="dot" cx="15.33" cy="16.5" r="2"/><circle class="dot" cx="20" cy="6.5" r="2"/></svg>',
  install:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M12 8v6.5M9.2 11.8 12 14.6l2.8-2.8"/></svg>'
};

/* ───────── Cabecera, menú y pie (iguales en todas las páginas) ───────── */
const SECTIONS=[
  {href:'index.html',title:'Círculos',icon:I.circles},
  {href:'acordes.html',title:'Acordes',icon:I.chords}
];
function buildChrome(){
  if(document.getElementById('appHeader'))return;
  const header=document.createElement('header');
  header.className='app-header';header.id='appHeader';
  header.innerHTML=`<div class="header-inner">
    <button class="icon-btn" id="menuBtn" type="button" aria-label="Abrir menú" aria-controls="sideMenu" aria-expanded="false"><span class="menu-lines" aria-hidden="true"><i></i><i></i></span></button>
    <a class="brand-wrap" href="index.html" aria-label="Círculos Music, ir al inicio"><img data-logo src="${LOGO.light}" alt="" class="brand-icon" width="30" height="30"><span class="brand">Círculos <span class="brand-sub">Music</span></span></a>
    <button class="icon-btn theme-toggle" id="themeBtn" type="button" aria-label="Cambiar apariencia">${I.sun}${I.moon}${I.auto}</button>
  </div>`;
  const backdrop=document.createElement('div');backdrop.className='menu-backdrop';backdrop.id='menuBackdrop';backdrop.setAttribute('aria-hidden','true');
  const menu=document.createElement('aside');menu.className='side-menu';menu.id='sideMenu';menu.setAttribute('aria-hidden','true');menu.setAttribute('aria-label','Menú');
  menu.innerHTML=`<div class="side-menu-head"><div class="side-menu-brand"><img data-logo src="${LOGO.light}" alt="" width="34" height="34"><strong>Círculos</strong></div>
      <button class="icon-btn" id="menuCloseBtn" type="button" aria-label="Cerrar menú">${I.close}</button></div>
    <nav class="app-picker" aria-label="Secciones">${SECTIONS.map(s=>`<a class="app-choice${s.href===here?' active':''}" href="${s.href}"${s.href===here?' aria-current="page"':''}><span class="app-choice-icon">${s.icon}</span><strong>${s.title}</strong></a>`).join('')}</nav>
    <div class="menu-foot">
      <div class="menu-theme" role="group" aria-label="Apariencia">
        <button type="button" data-theme-choice="light">${I.sun.replace('t-sun','')}Claro</button>
        <button type="button" data-theme-choice="dark">${I.moon.replace('t-moon','')}Oscuro</button>
        <button type="button" data-theme-choice="system">${I.auto.replace('t-auto','')}Auto</button>
      </div>
      <gift-card-widget></gift-card-widget>
      <div class="menu-version"><span>Círculos Music</span><b>v${VERSION}</b></div>
    </div>`;
  document.body.prepend(header,backdrop,menu);
}
buildChrome();

function buildFooter(){
  if(document.querySelector('.site-foot')||document.body.dataset.foot==='no')return;
  const f=document.createElement('footer');f.className='site-foot';
  f.innerHTML=`<div class="site-foot-in">
      <div><p class="site-foot-big" data-split>La armonía, <em>en círculos</em></p></div>
      <div><h3>Secciones</h3><ul><li><a href="index.html">Círculos</a></li><li><a href="acordes.html">Acordes</a></li><li><a href="favoritos.html">Favoritos</a></li><li><a href="mi-id.html">Mi ID</a></li></ul></div>
      <div><h3>Créditos</h3><ul><li><span>Sonido de piano: Salamander Grand Piano V3, de Alexander Holm (CC BY 3.0)</span></li><li><span>Tipografías: Fraunces e Inter</span></li></ul></div>
    </div>
    <div class="site-foot-base"><span>© ${new Date().getFullYear()} Círculos Music</span><b>v${VERSION}</b></div>`;
  const toast=document.getElementById('toast');
  toast?toast.before(f):document.body.appendChild(f);
}

/* ───────── Tema ───────── */
const currentTheme=()=>store.get('circulos-theme')||'system';
function paintTheme(choice=currentTheme()){
  const resolved=choice==='system'?(media.matches?'dark':'light'):choice;
  root.dataset.theme=resolved;
  const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=resolved==='dark'?'#0e0d0c':'#f6f3ee';
  document.querySelectorAll('img[data-logo]').forEach(img=>{const src=LOGO[resolved];if(!img.getAttribute('src').endsWith(src))img.src=src;});
  document.querySelectorAll('[data-theme-choice]').forEach(b=>b.classList.toggle('active',b.dataset.themeChoice===choice));
  const t=document.getElementById('themeBtn');if(t)t.dataset.mode=choice;
}
function setTheme(choice){store.set('circulos-theme',choice);paintTheme(choice);}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-theme-choice]');if(b)setTheme(b.dataset.themeChoice);});
document.getElementById('themeBtn')?.addEventListener('click',()=>{
  const order=['light','dark','system'],next=order[(order.indexOf(currentTheme())+1)%3];
  setTheme(next);toast({light:'Apariencia: clara',dark:'Apariencia: oscura',system:'Apariencia: automática'}[next]);
});
media.addEventListener?.('change',()=>{if(currentTheme()==='system')paintTheme('system');});
paintTheme();

/* ───────── Menú ───────── */
const menu=document.getElementById('sideMenu'),backdrop=document.getElementById('menuBackdrop'),menuBtn=document.getElementById('menuBtn'),closeBtn=document.getElementById('menuCloseBtn');
function toggleMenu(open){
  if(open)stagger();
  document.body.classList.toggle('menu-open',open);
  menu?.classList.toggle('open',open);backdrop?.classList.toggle('open',open);
  menu?.setAttribute('aria-hidden',String(!open));backdrop?.setAttribute('aria-hidden',String(!open));
  menuBtn?.setAttribute('aria-expanded',String(open));
  if(open)setTimeout(()=>closeBtn?.focus({preventScroll:true}),80);
}
menuBtn?.addEventListener('click',()=>toggleMenu(true));
closeBtn?.addEventListener('click',()=>toggleMenu(false));
backdrop?.addEventListener('click',()=>toggleMenu(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false);});
function stagger(){document.querySelectorAll('.app-picker>.app-choice').forEach((el,i)=>el.style.setProperty('--i',i));}

/* Mismo orden en todas las páginas */
const MENU_ORDER=['idMenuItem','index.html','acordes.html','convMenuItem','favMenuItem','installItem','tuto'];
function menuKey(el){return el.classList.contains('tuto-menu-item')?'tuto':(el.id||el.getAttribute('href')||'');}
function sortMenu(){
  const picker=document.querySelector('.app-picker');if(!picker)return;
  const items=[...picker.children];
  const rank=el=>{const i=MENU_ORDER.indexOf(menuKey(el));return i<0?MENU_ORDER.length:i;};
  const sorted=[...items].sort((a,b)=>rank(a)-rank(b));
  if(sorted.some((el,i)=>el!==items[i]))sorted.forEach(el=>picker.appendChild(el));
  stagger();
}
const picker=document.querySelector('.app-picker');
if(picker)new MutationObserver(sortMenu).observe(picker,{childList:true});

/* Agrega una opción al menú (la usan instalar y otras partes) */
function addMenuItem({id,icon,title,subtitle,onClick,before}){
  const p=document.querySelector('.app-picker');if(!p||document.getElementById(id))return null;
  const item=document.createElement('button');item.type='button';item.id=id;item.className='app-choice app-extra';
  item.innerHTML=`<span class="app-choice-icon">${icon}</span><strong>${title}</strong>${subtitle?`<small>${subtitle}</small>`:''}`;
  item.addEventListener('click',()=>{toggleMenu(false);setTimeout(onClick,320);});
  const ref=before?p.querySelector(before):null;
  ref?p.insertBefore(item,ref):p.appendChild(item);
  return item;
}

/* ───────── Cabecera: se vuelve de vidrio al bajar y se esconde al seguir bajando ───────── */
(()=>{
  const h=document.getElementById('appHeader');if(!h)return;
  let lastY=scrollY,ticking=false;
  const update=()=>{
    const y=scrollY;
    h.classList.toggle('scrolled',y>8);
    const down=y>lastY+4,up=y<lastY-4;
    if(down&&y>420&&!h.classList.contains('show-song')&&!document.body.classList.contains('menu-open'))h.classList.add('is-hidden');
    else if(up||y<120)h.classList.remove('is-hidden');
    if(down||up)lastY=y;
    ticking=false;
  };
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(update);}},{passive:true});
  update();
})();

/* ───────── Aviso breve ───────── */
let toastTimer=0;
function toast(message){
  let t=document.getElementById('toast');
  if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t);}
  t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2200);
}

/* ───────── Botones segmentados: una píldora que se desliza ───────── */
function thumbFor(seg){
  let th=seg.querySelector(':scope>.seg-thumb');
  if(!th){th=document.createElement('span');th.className='seg-thumb';th.setAttribute('aria-hidden','true');seg.prepend(th);seg.classList.add('has-thumb');}
  const a=seg.querySelector(':scope>.seg-btn.active');
  if(!a||!a.offsetWidth){th.style.opacity='0';return;}
  th.style.opacity='1';th.style.width=a.offsetWidth+'px';th.style.transform=`translateX(${a.offsetLeft}px)`;
}
function initSegmented(scope=document){
  scope.querySelectorAll('.segmented').forEach(seg=>{
    if(seg.__thumb)return;seg.__thumb=true;
    thumbFor(seg);
    new MutationObserver(()=>thumbFor(seg)).observe(seg,{subtree:true,attributes:true,attributeFilter:['class']});
  });
}
addEventListener('resize',()=>document.querySelectorAll('.segmented.has-thumb').forEach(thumbFor));

/* ───────── Entrada de textos y bloques al aparecer ───────── */
function split(el){
  if(el.__split)return;el.__split=true;
  let i=0;
  const walk=node=>{
    [...node.childNodes].forEach(n=>{
      if(n.nodeType===3){
        const parts=n.textContent.split(/(\s+)/);const frag=document.createDocumentFragment();
        parts.forEach(p=>{
          if(!p)return;
          if(/^\s+$/.test(p)){frag.appendChild(document.createTextNode(p));return;}
          const w=document.createElement('span');w.className='split-w';
          const s=document.createElement('span');s.textContent=p;s.style.setProperty('--i',i++);w.appendChild(s);frag.appendChild(w);
        });
        n.replaceWith(frag);
      }else if(n.nodeType===1&&!n.classList.contains('split-w'))walk(n);
    });
  };
  walk(el);
}
const io='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  entries.forEach(en=>{if(en.isIntersecting){en.target.classList.add('is-in');io.unobserve(en.target);}});
},{rootMargin:'0px 0px -8% 0px',threshold:.12}):null;
function reveal(scope=document){
  scope.querySelectorAll('[data-split]').forEach(split);
  scope.querySelectorAll('[data-split],[data-reveal]').forEach(el=>{
    if(el.__rv)return;el.__rv=true;
    if(!io||reduced.matches)el.classList.add('is-in');else io.observe(el);
  });
}

/* ───────── Cursor y botones magnéticos (solo con mouse) ───────── */
function initCursor(){
  if(!fine.matches||reduced.matches)return;
  const ring=document.createElement('div'),dot=document.createElement('div');
  ring.className='cursor';dot.className='cursor-dot';document.body.append(ring,dot);
  let x=innerWidth/2,y=innerHeight/2,rx=x,ry=y,shown=false;
  addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;x=e.clientX;y=e.clientY;
    if(!shown){shown=true;rx=x;ry=y;root.classList.add('has-cursor');}
    dot.style.transform=`translate(${x}px,${y}px)`;
    const t=e.target.closest?.('a,button,[role=button],.seg,.chord-catalog-card,.chord-position-card[data-var^="g"],input,select,label');
    ring.classList.toggle('is-hover',!!t);
  },{passive:true});
  addEventListener('pointerdown',()=>ring.classList.add('is-down'));
  addEventListener('pointerup',()=>ring.classList.remove('is-down'));
  document.addEventListener('mouseleave',()=>{root.classList.remove('has-cursor');shown=false;});
  const loop=()=>{rx+=(x-rx)*.2;ry+=(y-ry)*.2;ring.style.transform=`translate(${rx}px,${ry}px)`;requestAnimationFrame(loop);};
  loop();
  document.addEventListener('pointermove',e=>{
    const m=e.target.closest?.('[data-magnetic]');
    document.querySelectorAll('[data-magnetic].mag-on').forEach(el=>{if(el!==m){el.classList.remove('mag-on');el.style.transform='';}});
    if(!m)return;
    const r=m.getBoundingClientRect(),dx=(e.clientX-(r.left+r.width/2))/r.width,dy=(e.clientY-(r.top+r.height/2))/r.height;
    m.classList.add('mag-on');m.style.transform=`translate(${dx*10}px,${dy*8}px)`;
  },{passive:true});
}


/* ───────── Profundidad: la imagen de portada flota con el scroll y el mouse ───────── */
function initParallax(){
  const els=[...document.querySelectorAll('[data-parallax]')];if(!els.length||reduced.matches)return;
  let mx=0,my=0,tx=0,ty=0;
  if(fine.matches)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;},{passive:true});
  const loop=()=>{
    tx+=(mx-tx)*.06;ty+=(my-ty)*.06;
    const y=scrollY;
    els.forEach(el=>{if(y>innerHeight*1.5)return;el.style.transform=`translate3d(${tx*-18}px,${y*.12+ty*-14}px,0) rotate(${tx*-2}deg)`;});
    requestAnimationFrame(loop);
  };
  loop();
}

/* ───────── Introducción (solo la primera vez que se abre en la sesión) ───────── */
const INTRO_PATHS=`<path style="--i:0" d="M77.26 6.73A96 96 0 0 1 122.74 6.73L112.32 49.48A52 52 0 0 0 87.68 49.48Z" fill="#fa7b7f"/><path style="--i:1" d="M126.94 7.86A96 96 0 0 1 166.32 30.60L135.93 62.41A52 52 0 0 0 114.59 50.09Z" fill="#f38743"/><path style="--i:2" d="M169.40 33.68A96 96 0 0 1 192.14 73.06L149.91 85.41A52 52 0 0 0 137.59 64.07Z" fill="#da9a00"/><path style="--i:3" d="M193.27 77.26A96 96 0 0 1 193.27 122.74L150.52 112.32A52 52 0 0 0 150.52 87.68Z" fill="#aeaf15"/><path style="--i:4" d="M192.14 126.94A96 96 0 0 1 169.40 166.32L137.59 135.93A52 52 0 0 0 149.91 114.59Z" fill="#6fbf5d"/><path style="--i:5" d="M166.32 169.40A96 96 0 0 1 126.94 192.14L114.59 149.91A52 52 0 0 0 135.93 137.59Z" fill="#00c699"/><path style="--i:6" d="M122.74 193.27A96 96 0 0 1 77.26 193.27L87.68 150.52A52 52 0 0 0 112.32 150.52Z" fill="#00c3ce"/><path style="--i:7" d="M73.06 192.14A96 96 0 0 1 33.68 169.40L64.07 137.59A52 52 0 0 0 85.41 149.91Z" fill="#00b8f5"/><path style="--i:8" d="M30.60 166.32A96 96 0 0 1 7.86 126.94L50.09 114.59A52 52 0 0 0 62.41 135.93Z" fill="#6ca7ff"/><path style="--i:9" d="M6.73 122.74A96 96 0 0 1 6.73 77.26L49.48 87.68A52 52 0 0 0 49.48 112.32Z" fill="#a794ff"/><path style="--i:10" d="M7.86 73.06A96 96 0 0 1 30.60 33.68L62.41 64.07A52 52 0 0 0 50.09 85.41Z" fill="#d285e4"/><path style="--i:11" d="M33.68 30.60A96 96 0 0 1 73.06 7.86L85.41 50.09A52 52 0 0 0 64.07 62.41Z" fill="#ee7bb5"/>`;
let introDone=Promise.resolve();
function intro(){
  if(document.body.dataset.intro!=='yes'||reduced.matches)return;
  let seen=false;try{seen=sessionStorage.getItem('circulos-intro')==='1';}catch(e){}
  if(seen)return;
  try{sessionStorage.setItem('circulos-intro','1');}catch(e){}
  const el=document.createElement('div');el.className='intro';el.setAttribute('aria-hidden','true');
  const word='Círculos'.split('').map((ch,i)=>`<span style="--i:${i}">${ch}</span>`).join('');
  el.innerHTML=`<div class="intro-in"><svg viewBox="0 0 200 200">${INTRO_PATHS}<circle class="intro-dot" cx="100" cy="100" r="22" fill="currentColor"/></svg><div class="intro-word">${word}</div></div>`;
  el.style.color='var(--text)';
  document.body.appendChild(el);document.body.classList.add('intro-on');
  introDone=new Promise(res=>{
    let gone=false;
    const out=()=>{if(gone)return;gone=true;el.classList.add('out');document.body.classList.remove('intro-on');setTimeout(()=>{el.remove();res();},1100);};
    setTimeout(out,2100);el.addEventListener('click',out);
  });
}

/* ───────── Sin internet: la web queda guardada en el dispositivo ───────── */
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}

/* ───────── Instalar como app (solo si la persona quiere) ───────── */
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let deferredPrompt=null;
addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();deferredPrompt=e;
  addMenuItem({id:'installItem',icon:I.install,title:'Instalar app',onClick:async()=>{
    if(!deferredPrompt)return;deferredPrompt.prompt();const choice=await deferredPrompt.userChoice.catch(()=>null);
    if(choice?.outcome==='accepted')document.getElementById('installItem')?.remove();deferredPrompt=null;
  }});
});
addEventListener('appinstalled',()=>{document.getElementById('installItem')?.remove();toast('¡Listo! Ya está en tu pantalla de inicio.');});
const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function iosHelp(){
  let sheet=document.getElementById('installSheet');
  if(!sheet){
    sheet=document.createElement('div');sheet.id='installSheet';sheet.className='app-sheet';
    sheet.innerHTML=`<div class="app-sheet-backdrop" data-close></div><section class="app-sheet-card" role="dialog" aria-modal="true" aria-labelledby="installTitle">
      <button class="app-sheet-close" type="button" data-close aria-label="Cerrar">${I.close}</button>
      <h2 id="installTitle">Instalar en tu iPhone</h2>
      <ol class="install-steps"><li>Toca el botón <b>Compartir</b> <svg class="ios-share" viewBox="0 0 24 24"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8"/></svg> de Safari.</li><li>Elige <b>Agregar a inicio</b>.</li><li>Toca <b>Agregar</b>. Se abrirá como una app, también sin internet.</li></ol>
    </section>`;
    document.body.appendChild(sheet);
    sheet.addEventListener('click',e=>{if(e.target.closest('[data-close]'))sheet.classList.remove('open');});
  }
  requestAnimationFrame(()=>sheet.classList.add('open'));
}

/* El logo de arriba: en el inicio sube al principio de la página */
document.querySelector('.app-header .brand-wrap')?.addEventListener('click',e=>{
  if(/(^|\/)(index\.html)?$/.test(location.pathname)){e.preventDefault();scrollTo({top:0,behavior:reduced.matches?'auto':'smooth'});}
});

function ready(){
  buildFooter();
  initSegmented();reveal();initCursor();initParallax();sortMenu();
  if(isIOS&&!standalone)addMenuItem({id:'installItem',icon:I.install,title:'Instalar app',onClick:iosHelp});
}
intro();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();

window.CirculosShell={toast,addMenuItem,toggleMenu,paintTheme,reveal,initSegmented,thumbFor,version:VERSION,get introDone(){return introDone;}};
})();
