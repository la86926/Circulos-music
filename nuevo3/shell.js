/* Círculos Music · modelo C · lo común a todas las páginas
   Menú siempre a la izquierda (fijo en computadora, se desliza en el teléfono), tema claro/oscuro,
   sin zoom, aviso breve, modo sin internet e instalar. */
(()=>{
'use strict';
const VERSION='2.0.1-C';
const root=document.documentElement,media=matchMedia('(prefers-color-scheme: dark)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const store={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
const here=(location.pathname.split('/').pop()||'index.html');

/* ───────── Color: cada sección tiene su pastel (en app.css) y los acordes usan el de su sección ───────── */
const paintBar=()=>{const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=getComputedStyle(root).getPropertyValue('--tint').trim()||'#e3eefb';};
window.CirculosColor={of:()=>'var(--sec)',set(){}};

/* ───────── Sin zoom: se siente como app y no se recarga por accidente ───────── */
for(const type of ['gesturestart','gesturechange','gestureend'])document.addEventListener(type,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches&&e.touches.length>1&&!e.target.closest?.('[data-pinch]'))e.preventDefault();},{passive:false});
document.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)e.preventDefault();},{passive:false});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['+','-','=','0'].includes(e.key))e.preventDefault();});
let lastTouchEnd=0;
document.addEventListener('touchend',e=>{const now=Date.now();if(now-lastTouchEnd<320&&!e.target.closest?.('#pianoKeyboard,#chordRow,#neck,.progs,input,textarea,select'))e.preventDefault();lastTouchEnd=now;},{passive:false});
if(/CriOS/i.test(navigator.userAgent))root.classList.add('chrome-ios');

/* ───────── Iconos ───────── */
const MARK='<svg class="mark" viewBox="0 0 64 64" aria-hidden="true"><path fill="#a9d9ad" stroke="#a9d9ad" stroke-width="3" stroke-linejoin="round" d="M7.67 17.15A28.5 28.5 0 0 1 19.78 6.25L23.85 14.84A19 19 0 0 0 15.78 22.10Z"/><path fill="#9cc7f3" stroke="#9cc7f3" stroke-width="3" stroke-linejoin="round" d="M23.86 4.69A28.5 28.5 0 0 1 40.14 4.69L37.43 13.79A19 19 0 0 0 26.57 13.79Z"/><path fill="#fdb999" stroke="#fdb999" stroke-width="3" stroke-linejoin="round" d="M44.22 6.25A28.5 28.5 0 0 1 56.33 17.15L48.22 22.10A19 19 0 0 0 40.15 14.84Z"/><path class="mark-ring" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round" d="M58.31 21.05A28.5 28.5 0 1 1 5.69 21.05L14.46 24.70A19 19 0 1 0 49.54 24.70Z"/><circle cx="32" cy="32" r="6.5" fill="currentColor"/></svg>';
const I={
  sun:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.4" fill="currentColor"/><path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>',
  moon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.5 14.6A8.6 8.6 0 1 1 9.4 3.5a7 7 0 0 0 11.1 11.1Z"/></svg>',
  auto:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M12 3.4v17.2A8.6 8.6 0 0 0 12 3.4Z" fill="currentColor"/></svg>',
  close:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>',
  circles:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle class="dot" cx="12" cy="12" r="3.4"/></svg>',
  chords:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16M4 12h16M4 19h16M4 5v14M12 5v14M20 5v14"/><circle class="dot" cx="8" cy="12" r="2.6"/><circle class="dot" cx="16" cy="5" r="2.6"/></svg>',
  menu:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h10"/></svg>',
  install:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10.5l5 5 5-5M4 20.5h16"/></svg>'
};
const THEME={light:[I.sun,'Claro'],dark:[I.moon,'Oscuro'],system:[I.auto,'Auto']};

/* ───────── Cabecera, menú y pie ───────── */
const SECTIONS=[{href:'index.html',title:'Círculos',icon:I.circles},{href:'acordes.html',title:'Acordes',icon:I.chords}];
function buildChrome(){
  if(document.getElementById('appHeader'))return;
  const skip=document.createElement('a');skip.className='skip';skip.href='#contenido';skip.textContent='Saltar al contenido';
  const header=document.createElement('header');header.className='app-header';header.id='appHeader';
  header.innerHTML=`<button class="head-btn" id="menuBtn" type="button" aria-label="Abrir menú" aria-controls="sideMenu" aria-expanded="false">${I.menu}</button>
    <a class="brand-wrap" href="index.html" aria-label="Círculos Music, ir al inicio">${MARK}<span>Círculos</span></a>
    <div class="head-tools" id="headTools"></div>`;
  const backdrop=document.createElement('div');backdrop.className='menu-backdrop';backdrop.id='menuBackdrop';backdrop.setAttribute('aria-hidden','true');
  const menu=document.createElement('aside');menu.className='side-menu';menu.id='sideMenu';menu.setAttribute('aria-label','Menú');
  menu.innerHTML=`<div class="side-menu-head"><a class="side-menu-brand" href="index.html">${MARK}<strong>Círculos</strong></a>
      <button class="head-btn" id="menuCloseBtn" type="button" aria-label="Cerrar menú">${I.close}</button></div>
    <nav class="app-picker" aria-label="Secciones">${SECTIONS.map(s=>`<a class="app-choice${s.href===here?' active':''}" href="${s.href}"${s.href===here?' aria-current="page"':''}><span class="app-choice-icon">${s.icon}</span><strong>${s.title}</strong></a>`).join('')}</nav>
    <div class="menu-foot">
      <gift-card-widget></gift-card-widget>
      <div class="menu-theme" role="group" aria-label="Apariencia">${Object.entries(THEME).map(([k,[ic,t]])=>`<button type="button" data-theme-choice="${k}">${ic}<span>${t}</span></button>`).join('')}</div>
      <div class="menu-version"><span>Modelo C</span><span>v${VERSION}</span></div>
    </div>`;
  document.body.prepend(skip,header,backdrop,menu);
}
buildChrome();

function buildFooter(){
  if(document.querySelector('.site-foot'))return;
  const f=document.createElement('footer');f.className='site-foot';
  f.innerHTML='<p>Sonido de piano: Salamander Grand Piano V3, de Alexander Holm (CC BY 3.0)</p>';
  (document.querySelector('[data-foot]')||document.getElementById('contenido'))?.appendChild(f);
}

/* ───────── Tema ───────── */
const currentTheme=()=>store.get('circulos-theme')||'system';
function paintTheme(choice=currentTheme()){
  root.dataset.theme=choice==='system'?(media.matches?'dark':'light'):choice;
  paintBar();
  document.querySelectorAll('[data-theme-choice]').forEach(b=>{const on=b.dataset.themeChoice===choice;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
  document.dispatchEvent(new CustomEvent('circulos:theme'));
}
function setTheme(choice){store.set('circulos-theme',choice);paintTheme(choice);}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-theme-choice]');if(b)setTheme(b.dataset.themeChoice);});
media.addEventListener?.('change',()=>{if(currentTheme()==='system')paintTheme('system');});
paintTheme();

/* ───────── Menú ───────── */
const menu=document.getElementById('sideMenu'),backdrop=document.getElementById('menuBackdrop'),menuBtn=document.getElementById('menuBtn'),closeBtn=document.getElementById('menuCloseBtn');
const wide=matchMedia('(min-width:1080px)');        // en computadora el menú está siempre a la vista
function toggleMenu(open){
  if(wide.matches)open=false;
  const was=menu.classList.contains('open');
  document.body.classList.toggle('menu-open',open);
  menu.classList.toggle('open',open);backdrop.classList.toggle('open',open);
  const off=!open&&!wide.matches;menu.inert=off;menu.setAttribute('aria-hidden',String(off));
  menuBtn.setAttribute('aria-expanded',String(open));
  if(open)setTimeout(()=>closeBtn.focus({preventScroll:true}),80);else if(was&&!wide.matches)menuBtn.focus({preventScroll:true});
}
toggleMenu(false);wide.addEventListener?.('change',()=>toggleMenu(false));
(()=>{                                                  // en el teléfono también se cierra deslizando hacia la izquierda
  let x=0,y=0;menu.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY;},{passive:true});
  menu.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(x-t.clientX>60&&Math.abs(t.clientY-y)<50)toggleMenu(false);},{passive:true});
})();
menuBtn.addEventListener('click',()=>toggleMenu(true));
closeBtn.addEventListener('click',()=>toggleMenu(false));
backdrop.addEventListener('click',()=>toggleMenu(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open'))toggleMenu(false);});
const MENU_ORDER=['index.html','acordes.html','favMenuItem','idMenuItem','convMenuItem','installItem','tuto'];
const menuKey=el=>el.classList.contains('tuto-menu-item')?'tuto':(el.id||el.getAttribute('href')||'');
function sortMenu(){
  const p=document.querySelector('.app-picker');if(!p)return;
  const items=[...p.children],rank=el=>{const i=MENU_ORDER.indexOf(menuKey(el));return i<0?MENU_ORDER.length:i;};
  const sorted=[...items].sort((a,b)=>rank(a)-rank(b));
  if(sorted.some((el,i)=>el!==items[i]))sorted.forEach(el=>p.appendChild(el));
}
const picker=document.querySelector('.app-picker');
if(picker)new MutationObserver(sortMenu).observe(picker,{childList:true});
function addMenuItem({id,icon,title,onClick,before}){
  const p=document.querySelector('.app-picker');if(!p||document.getElementById(id))return null;
  const item=document.createElement('button');item.type='button';item.id=id;item.className='app-choice app-extra';
  item.innerHTML=`<span class="app-choice-icon">${icon}</span><strong>${title}</strong>`;
  item.addEventListener('click',()=>{toggleMenu(false);setTimeout(onClick,wide.matches?0:320);});
  const ref=before?p.querySelector(before):null;ref?p.insertBefore(item,ref):p.appendChild(item);
  return item;
}

/* ───────── La cabecera del teléfono toma fondo al bajar ───────── */
{const h=document.getElementById('appHeader'),up=()=>h.classList.toggle('moved',scrollY>6);addEventListener('scroll',up,{passive:true});up();}

/* ───────── Aviso breve ───────── */
let toastTimer=0;
function toast(message){
  let t=document.getElementById('toast');
  if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t);}
  t.textContent=String(message).replace(/\.$/,'');t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2200);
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
document.addEventListener('click',e=>{
  if(!e.target.closest?.('.brand-wrap,.side-menu-brand'))return;
  if(/(^|\/)(index\.html)?$/.test(location.pathname)){e.preventDefault();toggleMenu(false);scrollTo({top:0,behavior:reduced.matches?'auto':'smooth'});}
});

function ready(){
  buildFooter();sortMenu();paintBar();
  if(isIOS&&!standalone)addMenuItem({id:'installItem',icon:I.install,title:'Instalar app',onClick:iosHelp});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
window.CirculosShell={toast,addMenuItem,toggleMenu,paintTheme,version:VERSION,introDone:Promise.resolve()};
})();
