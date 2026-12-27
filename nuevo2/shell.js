/* Círculos Music · modelo B · lo común a todas las páginas
   Dos tintas: el color de la nota y el negro. Arma cabecera, menú y pie (iguales en todas),
   tema claro/oscuro, sin zoom, entrada de títulos, aviso breve, modo sin internet e instalar. */
(()=>{
'use strict';
const VERSION='2.0.1-B';
const root=document.documentElement,media=matchMedia('(prefers-color-scheme: dark)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const store={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
const here=(location.pathname.split('/').pop()||'index.html');

/* ───────── Un color por nota, en el orden de la rueda de quintas ───────── */
const WHEEL=['#ff4d3d','#ff8a1f','#ffc21a','#c6db1e','#5fd068','#12c79a','#19c8d6','#3fa9ff','#6e8bff','#9c7bff','#d673f0','#ff6fae'];
const color=pc=>WHEEL[(((pc%12)+12)%12)*7%12];
const INK='#0b0b0d';
const KEY_COLOR='circulos-b-color';
function setKeyColor(c,{save=true}={}){
  root.style.setProperty('--key',c);
  if(/^#/.test(c)){current=c;if(save)store.set(KEY_COLOR,c);paintBar();}
}
let current=root.dataset.key||store.get(KEY_COLOR)||WHEEL[0];
root.style.setProperty('--key',current);
function paintBar(){const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=root.dataset.theme==='dark'?INK:current;}
window.CirculosColor={of:color,wheel:WHEEL,set:setKeyColor};

/* ───────── Sin zoom: se siente como app y no se recarga por accidente ───────── */
for(const type of ['gesturestart','gesturechange','gestureend'])document.addEventListener(type,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches&&e.touches.length>1&&!e.target.closest?.('[data-pinch]'))e.preventDefault();},{passive:false});
document.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)e.preventDefault();},{passive:false});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['+','-','=','0'].includes(e.key))e.preventDefault();});
let lastTouchEnd=0;
document.addEventListener('touchend',e=>{const now=Date.now();if(now-lastTouchEnd<320&&!e.target.closest?.('#pianoKeyboard,#chordRow,#neck,.progs,input,textarea,select'))e.preventDefault();lastTouchEnd=now;},{passive:false});
if(/CriOS/i.test(navigator.userAgent))root.classList.add('chrome-ios');

/* ───────── Iconos ───────── */
const MARK='<svg class="mark" viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="M25.35 2.75A30 30 0 0 1 38.65 2.75L34.88 19.32A13 13 0 0 0 29.12 19.32ZM40.87 3.34A30 30 0 0 1 52.38 9.99L40.83 22.46A13 13 0 0 0 35.84 19.58ZM54.01 11.62A30 30 0 0 1 60.66 23.13L44.42 28.16A13 13 0 0 0 41.54 23.17ZM61.25 25.35A30 30 0 0 1 61.25 38.65L44.68 34.88A13 13 0 0 0 44.68 29.12ZM60.66 40.87A30 30 0 0 1 54.01 52.38L41.54 40.83A13 13 0 0 0 44.42 35.84ZM52.38 54.01A30 30 0 0 1 40.87 60.66L35.84 44.42A13 13 0 0 0 40.83 41.54ZM38.65 61.25A30 30 0 0 1 25.35 61.25L26.68 55.40A24 24 0 0 0 37.32 55.40ZM23.13 60.66A30 30 0 0 1 11.62 54.01L15.69 49.61A24 24 0 0 0 24.90 54.93ZM9.99 52.38A30 30 0 0 1 3.34 40.87L9.07 39.10A24 24 0 0 0 14.39 48.31ZM2.75 38.65A30 30 0 0 1 2.75 25.35L8.60 26.68A24 24 0 0 0 8.60 37.32ZM3.34 23.13A30 30 0 0 1 9.99 11.62L14.39 15.69A24 24 0 0 0 9.07 24.90ZM11.62 9.99A30 30 0 0 1 23.13 3.34L28.16 19.58A13 13 0 0 0 23.17 22.46Z"/></svg>';
const I={
  sun:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.4" fill="currentColor"/><path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>',
  moon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.5 14.6A8.6 8.6 0 1 1 9.4 3.5a7 7 0 0 0 11.1 11.1Z"/></svg>',
  auto:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M12 3.4v17.2A8.6 8.6 0 0 0 12 3.4Z" fill="currentColor"/></svg>',
  close:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>',
  circles:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle class="dot" cx="12" cy="12" r="3.4"/></svg>',
  chords:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16M4 12h16M4 19h16M4 5v14M12 5v14M20 5v14"/><circle class="dot" cx="8" cy="12" r="2.6"/><circle class="dot" cx="16" cy="5" r="2.6"/></svg>',
  install:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10.5l5 5 5-5M4 20.5h16"/></svg>'
};
const THEME={light:[I.sun,'Claro'],dark:[I.moon,'Oscuro'],system:[I.auto,'Auto']};

/* ───────── Cabecera, menú y pie ───────── */
const SECTIONS=[{href:'index.html',title:'Círculos',icon:I.circles},{href:'acordes.html',title:'Acordes',icon:I.chords}];
function buildChrome(){
  if(document.getElementById('appHeader'))return;
  const header=document.createElement('header');header.className='app-header';header.id='appHeader';
  header.innerHTML=`<a class="skip" href="#contenido">Saltar al contenido</a>
    <a class="brand-wrap" href="index.html" aria-label="Círculos Music, ir al inicio">${MARK}<span>Círculos</span></a>
    <div class="head-tools" id="headTools"><button class="head-btn" id="themeBtn" type="button" aria-label="Cambiar apariencia"></button>
    <button class="head-btn head-menu" id="menuBtn" type="button" aria-label="Abrir menú" aria-controls="sideMenu" aria-expanded="false"><span>Menú</span><i aria-hidden="true"></i></button></div>`;
  const backdrop=document.createElement('div');backdrop.className='menu-backdrop';backdrop.id='menuBackdrop';backdrop.setAttribute('aria-hidden','true');
  const menu=document.createElement('aside');menu.className='side-menu';menu.id='sideMenu';menu.setAttribute('aria-hidden','true');menu.setAttribute('aria-label','Menú');menu.inert=true;
  menu.innerHTML=`<div class="side-menu-head"><span class="side-menu-brand">${MARK}<strong>Círculos Music</strong></span>
      <button class="head-btn" id="menuCloseBtn" type="button" aria-label="Cerrar menú">${I.close}</button></div>
    <nav class="app-picker" aria-label="Secciones">${SECTIONS.map(s=>`<a class="app-choice${s.href===here?' active':''}" href="${s.href}"${s.href===here?' aria-current="page"':''}><span class="app-choice-icon">${s.icon}</span><strong>${s.title}</strong></a>`).join('')}</nav>
    <div class="menu-foot">
      <gift-card-widget></gift-card-widget>
      <div class="menu-theme" role="group" aria-label="Apariencia">${Object.entries(THEME).map(([k,[ic,t]])=>`<button type="button" data-theme-choice="${k}">${ic}${t}</button>`).join('')}</div>
      <div class="menu-version"><span>Modelo B</span><span>v${VERSION}</span></div>
    </div>`;
  document.body.prepend(header,backdrop,menu);
}
buildChrome();

function buildFooter(){
  if(document.querySelector('.site-foot'))return;
  const f=document.createElement('footer');f.className='site-foot';
  f.innerHTML=`<div class="site-foot-in"><ul><li><a href="index.html">Círculos</a></li><li><a href="acordes.html">Acordes</a></li><li><a href="favoritos.html">Favoritos</a></li><li><a href="mi-id.html">Mi ID</a></li></ul>
      <p>Sonido de piano: Salamander Grand Piano V3, de Alexander Holm (CC BY 3.0)<br>Tipografía: Archivo</p></div>
    <p class="site-foot-big" aria-hidden="true"><span data-fit>Círculos</span></p>`;
  const t=document.getElementById('toast');t?t.before(f):document.body.appendChild(f);
}

/* ───────── Tema ───────── */
const currentTheme=()=>store.get('circulos-theme')||'system';
function paintTheme(choice=currentTheme()){
  root.dataset.theme=choice==='system'?(media.matches?'dark':'light'):choice;
  paintBar();
  document.querySelectorAll('[data-theme-choice]').forEach(b=>{const on=b.dataset.themeChoice===choice;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
  const t=document.getElementById('themeBtn');if(t){t.innerHTML=THEME[choice][0];t.dataset.mode=choice;}
  document.dispatchEvent(new CustomEvent('circulos:theme'));
}
function setTheme(choice){store.set('circulos-theme',choice);paintTheme(choice);}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-theme-choice]');if(b)setTheme(b.dataset.themeChoice);});
document.getElementById('themeBtn')?.addEventListener('click',()=>{
  const order=['light','dark','system'],next=order[(order.indexOf(currentTheme())+1)%3];
  setTheme(next);toast({light:'Apariencia clara',dark:'Apariencia oscura',system:'Apariencia automática'}[next]);
});
media.addEventListener?.('change',()=>{if(currentTheme()==='system')paintTheme('system');});
paintTheme();

/* ───────── Menú ───────── */
const menu=document.getElementById('sideMenu'),backdrop=document.getElementById('menuBackdrop'),menuBtn=document.getElementById('menuBtn'),closeBtn=document.getElementById('menuCloseBtn');
function toggleMenu(open){
  const was=menu.classList.contains('open');
  stagger();
  document.body.classList.toggle('menu-open',open);
  menu.classList.toggle('open',open);backdrop.classList.toggle('open',open);menu.inert=!open;
  menu.setAttribute('aria-hidden',String(!open));backdrop.setAttribute('aria-hidden',String(!open));
  menuBtn.setAttribute('aria-expanded',String(open));
  if(open)setTimeout(()=>closeBtn.focus({preventScroll:true}),80);else if(was)menuBtn.focus({preventScroll:true});
}
menuBtn.addEventListener('click',()=>toggleMenu(true));
closeBtn.addEventListener('click',()=>toggleMenu(false));
backdrop.addEventListener('click',()=>toggleMenu(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open'))toggleMenu(false);});
function stagger(){document.querySelectorAll('.app-picker>.app-choice').forEach((el,i)=>el.style.setProperty('--i',i));}
const MENU_ORDER=['index.html','acordes.html','favMenuItem','idMenuItem','convMenuItem','installItem','tuto'];
const menuKey=el=>el.classList.contains('tuto-menu-item')?'tuto':(el.id||el.getAttribute('href')||'');
function sortMenu(){
  const p=document.querySelector('.app-picker');if(!p)return;
  const items=[...p.children],rank=el=>{const i=MENU_ORDER.indexOf(menuKey(el));return i<0?MENU_ORDER.length:i;};
  const sorted=[...items].sort((a,b)=>rank(a)-rank(b));
  if(sorted.some((el,i)=>el!==items[i]))sorted.forEach(el=>p.appendChild(el));
  stagger();
}
const picker=document.querySelector('.app-picker');
if(picker)new MutationObserver(sortMenu).observe(picker,{childList:true});
function addMenuItem({id,icon,title,onClick,before}){
  const p=document.querySelector('.app-picker');if(!p||document.getElementById(id))return null;
  const item=document.createElement('button');item.type='button';item.id=id;item.className='app-choice app-extra';
  item.innerHTML=`<span class="app-choice-icon">${icon}</span><strong>${title}</strong>`;
  item.addEventListener('click',()=>{toggleMenu(false);setTimeout(onClick,320);});
  const ref=before?p.querySelector(before):null;ref?p.insertBefore(item,ref):p.appendChild(item);
  return item;
}

/* ───────── Cabecera: sobre qué fondo está y si se esconde al bajar ───────── */
(()=>{
  const h=document.getElementById('appHeader');let lastY=scrollY,ticking=false;
  const update=()=>{
    ticking=false;
    const y=scrollY,mid=36;
    const band=[...document.querySelectorAll('[data-band]')].find(b=>{const r=b.getBoundingClientRect();return r.top<=mid&&r.bottom>mid;});
    h.dataset.on=band?.dataset.band||'paper';h.classList.toggle('moved',y>8);
    const down=y>lastY+4,up=y<lastY-4;
    if(down&&y>240&&!h.classList.contains('show-song')&&!document.body.classList.contains('menu-open'))h.classList.add('is-hidden');
    else if(up||y<120)h.classList.remove('is-hidden');
    if(down||up)lastY=y;
  };
  const ask=()=>{if(!ticking){ticking=true;requestAnimationFrame(update);}};
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
  document.addEventListener('DOMContentLoaded',ask);ask();
})();

/* ───────── Aviso breve ───────── */
let toastTimer=0;
function toast(message){
  let t=document.getElementById('toast');
  if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t);}
  t.textContent=String(message).replace(/\.$/,'');t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2200);
}

/* ───────── Letra de ancho variable: cada palabra se ensancha hasta llenar su espacio ─────────
   data-fit="max" → tamaño máximo en px (o variable CSS --fit-max). Primero ensancha la letra; si no cabe, la estrecha; y si aún no cabe, la achica. */
function fit(el){
  const box=el.parentElement,cs=getComputedStyle(el),max=parseFloat(cs.getPropertyValue('--fit-max'))||120;
  const st=getComputedStyle(box),room=el.dataset.fitWidth==='self'?el.clientWidth:box.clientWidth-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight);
  if(room<20)return;
  const ghost=fit.g||(fit.g=Object.assign(document.createElement('span'),{ariaHidden:'true'}));
  ghost.style.cssText=`position:absolute;visibility:hidden;white-space:nowrap;left:0;top:0;font-family:${cs.fontFamily};font-weight:${cs.fontWeight};letter-spacing:-.03em;font-size:100px`;
  ghost.textContent=el.textContent;document.body.appendChild(ghost);
  const w=s=>{ghost.style.fontStretch=s+'%';return ghost.getBoundingClientRect().width/100;};
  let lo=62,hi=125,size=max;
  if(w(125)*max<=room)lo=125;
  else if(w(62)*max>room){size=room/w(62);lo=62;}
  else for(let i=0;i<7;i++){const m=(lo+hi)/2;w(m)*max<=room?lo=m:hi=m;}
  ghost.remove();
  el.style.fontStretch=lo.toFixed(1)+'%';el.style.fontSize=Math.floor(size)+'px';
}
const fitAll=(scope=document)=>scope.querySelectorAll('[data-fit]').forEach(fit);
addEventListener('resize',()=>fitAll());
document.fonts?.ready.then(()=>fitAll());

/* ───────── Entrada de títulos: la letra se abre al aparecer ───────── */
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('is-in');io.unobserve(en.target);}}),{rootMargin:'0px 0px -10% 0px',threshold:.1}):null;
function reveal(scope=document){
  scope.querySelectorAll('[data-open]').forEach(el=>{if(el.__rv)return;el.__rv=true;(!io||reduced.matches)?el.classList.add('is-in'):io.observe(el);});
}

/* ───────── Sin internet e instalar ───────── */
if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let deferredPrompt=null;
addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();deferredPrompt=e;
  addMenuItem({id:'installItem',icon:I.install,title:'Instalar app',onClick:async()=>{
    if(!deferredPrompt)return;deferredPrompt.prompt();const c=await deferredPrompt.userChoice.catch(()=>null);
    if(c?.outcome==='accepted')document.getElementById('installItem')?.remove();deferredPrompt=null;
  }});
});
addEventListener('appinstalled',()=>{document.getElementById('installItem')?.remove();toast('Ya está en tu pantalla de inicio');});
const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function iosHelp(){
  let sheet=document.getElementById('installSheet');
  if(!sheet){
    sheet=document.createElement('div');sheet.id='installSheet';sheet.className='app-sheet';
    sheet.innerHTML=`<div class="app-sheet-backdrop" data-close></div><section class="app-sheet-card" role="dialog" aria-modal="true" aria-labelledby="installTitle">
      <button class="app-sheet-close" type="button" data-close aria-label="Cerrar">${I.close}</button>
      <h2 id="installTitle">Instalar en tu iPhone</h2>
      <ol class="install-steps"><li>Toca el botón <b>Compartir</b> <svg class="ios-share" viewBox="0 0 24 24"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8"/></svg> de Safari</li><li>Elige <b>Agregar a inicio</b></li><li>Toca <b>Agregar</b> y se abrirá como una app, también sin internet</li></ol></section>`;
    document.body.appendChild(sheet);
    sheet.addEventListener('click',e=>{if(e.target.closest('[data-close]'))sheet.classList.remove('open');});
  }
  requestAnimationFrame(()=>sheet.classList.add('open'));
}
document.querySelector('.app-header .brand-wrap')?.addEventListener('click',e=>{
  if(/(^|\/)(index\.html)?$/.test(location.pathname)){e.preventDefault();scrollTo({top:0,behavior:reduced.matches?'auto':'smooth'});}
});

function ready(){
  buildFooter();reveal();sortMenu();fitAll();paintBar();
  if(isIOS&&!standalone)addMenuItem({id:'installItem',icon:I.install,title:'Instalar app',onClick:iosHelp});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
window.CirculosShell={toast,addMenuItem,toggleMenu,paintTheme,reveal,fit,fitAll,version:VERSION,introDone:Promise.resolve()};
})();
