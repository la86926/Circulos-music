(()=>{
  const PORTAL_ID='gift-ui-portal';
  const STYLE_ID='gift-ui-global-style';

  function ensureGlobalStyle(){
    if(document.getElementById(STYLE_ID)) return;
    const style=document.createElement('style');
    style.id=STYLE_ID;
    style.textContent=`
      #${PORTAL_ID}{
        position:fixed!important;
        inset:0!important;
        z-index:2147483000!important;
        display:grid!important;
        place-items:center!important;
        width:100vw!important;
        height:100dvh!important;
        min-height:100vh!important;
        padding:22px!important;
        margin:0!important;
        box-sizing:border-box!important;
        opacity:0;
        visibility:hidden;
        pointer-events:none;
        isolation:isolate!important;
      }
      #${PORTAL_ID}.open{
        opacity:1;
        visibility:visible;
        pointer-events:auto;
      }
      #${PORTAL_ID} .gift-portal-backdrop{
        position:fixed!important;
        inset:0!important;
        width:100vw!important;
        height:100dvh!important;
        min-height:100vh!important;
        margin:0!important;
        padding:0!important;
        border:0!important;
        background:#dfe8f5!important;
        overflow:hidden!important;
        cursor:pointer;
      }
      /* Fondo tipo Apple: manchas de color muy desenfocadas que se mueven lento */
      #${PORTAL_ID} .gift-portal-backdrop::before{
        content:"";position:absolute;inset:-18%;
        background:
          radial-gradient(38% 42% at 18% 22%,rgba(157,207,255,.95),transparent 70%),
          radial-gradient(34% 40% at 82% 18%,rgba(196,176,255,.85),transparent 70%),
          radial-gradient(40% 44% at 78% 82%,rgba(255,188,174,.72),transparent 70%),
          radial-gradient(46% 50% at 22% 84%,rgba(79,134,214,.78),transparent 70%),
          radial-gradient(30% 34% at 52% 52%,rgba(255,255,255,.65),transparent 72%);
        filter:blur(46px) saturate(1.15);
        animation:giftDrift 22s ease-in-out infinite alternate;
      }
      #${PORTAL_ID} .gift-portal-backdrop::after{
        content:"";position:absolute;inset:0;background:var(--gift-photo,none) center/cover no-repeat;filter:blur(38px) saturate(1.1);transform:scale(1.2);opacity:.9;
      }
      @keyframes giftDrift{from{transform:translate3d(-3%,-2%,0) rotate(0deg) scale(1)}to{transform:translate3d(3%,2%,0) rotate(8deg) scale(1.08)}}
      @media(prefers-reduced-motion:reduce){#${PORTAL_ID} .gift-portal-backdrop::before{animation:none}}
      html[data-theme="dark"] #${PORTAL_ID} .gift-portal-backdrop{background:#0f1622!important}
      html[data-theme="dark"] #${PORTAL_ID} .gift-portal-backdrop::before{opacity:.55}
      #${PORTAL_ID} .gift-portal-card{
        position:relative!important;
        z-index:1!important;
        box-sizing:border-box!important;
        width:min(100%,520px)!important;
        max-height:calc(100dvh - 44px)!important;
        overflow:visible!important;
        padding:40px 34px 38px!important;
        margin:90px 0 0!important;
        border:1px solid var(--line)!important;
        border-radius:34px!important;
        background:color-mix(in srgb,var(--surface) 84%,transparent)!important;
        -webkit-backdrop-filter:blur(28px) saturate(1.6);
        backdrop-filter:blur(28px) saturate(1.6);
        color:var(--text)!important;
        text-align:center!important;
        box-shadow:var(--shadow-3)!important;
        transform:translateY(18px) scale(.97);
        transition:transform .8s cubic-bezier(.16,1,.3,1);
        font-family:var(--font-ui)!important;
      }
      #${PORTAL_ID}.open .gift-portal-card{transform:translateY(0) scale(1)}
      #${PORTAL_ID} .gift-portal-close{
        position:absolute!important;
        top:16px!important;
        right:16px!important;
        width:40px!important;
        height:40px!important;
        display:grid!important;
        place-items:center!important;
        margin:0!important;
        padding:0!important;
        border:1px solid var(--line)!important;
        border-radius:50%!important;
        background:var(--surface-2)!important;
        cursor:pointer!important;
      }
      #${PORTAL_ID} .gift-portal-close svg{
        width:18px!important;height:18px!important;
        fill:none!important;stroke:var(--text)!important;stroke-width:1.8!important;
        stroke-linecap:round!important;
      }
      #${PORTAL_ID} .gift-portal-icon{
        display:block!important;
        width:170px!important;
        height:auto!important;
        margin:-130px auto 0!important;
        object-fit:contain!important;
        filter:drop-shadow(0 24px 40px rgba(40,25,10,.25));
        animation:giftFloat 6s ease-in-out infinite;
      }
      #${PORTAL_ID} .gift-portal-kicker{
        margin:18px 0 10px!important;
        color:var(--muted)!important;
        font-size:13px!important;
        font-weight:600!important;
        line-height:1.3!important;
        letter-spacing:.01em!important;
        text-transform:none!important;
      }
      #${PORTAL_ID} .gift-portal-title{
        margin:0!important;
        color:var(--text)!important;
        font-family:var(--font-display)!important;
        font-size:clamp(34px,7vw,52px)!important;
        font-weight:500!important;
        line-height:1.02!important;
        letter-spacing:-.045em!important;
      }
      #${PORTAL_ID} .gift-portal-message{
        max-width:390px!important;
        margin:18px auto 0!important;
        color:var(--muted)!important;
        font-size:16px!important;
        line-height:1.65!important;
      }
      #${PORTAL_ID} .gift-portal-signature{
        margin:24px 0 0!important;
        color:var(--acc)!important;
        font-family:var(--font-display)!important;
        font-size:21px!important;
        font-style:italic!important;
        line-height:1.3!important;
      }
      
      
      
      
      html[data-theme="dark"] #${PORTAL_ID} .gift-portal-signature{color:var(--acc)!important}
      @keyframes giftFloat{50%{transform:translateY(-10px) rotate(2deg)}}
      @media (prefers-reduced-motion:reduce){#${PORTAL_ID} .gift-portal-icon{animation:none!important}}
      html[data-theme="dark"] #${PORTAL_ID} .gift-portal-close{background:rgba(255,255,255,.1)!important;border-color:rgba(255,255,255,.16)!important}
      html[data-theme="dark"] #${PORTAL_ID} .gift-portal-close svg{stroke:#eef2f8!important}
      @media(max-width:500px){
        #${PORTAL_ID}{padding:16px!important}
        #${PORTAL_ID} .gift-portal-card{
          max-height:calc(100dvh - 32px)!important;
          padding:44px 24px 32px!important;
          border-radius:28px!important;
        }
        #${PORTAL_ID} .gift-portal-icon{width:68px!important;height:68px!important}
      }
    `;
    document.head.appendChild(style);
  }

  function ensurePortal(){
    ensureGlobalStyle();
    let portal=document.getElementById(PORTAL_ID);
    if(portal) return portal;

    portal=document.createElement('div');
    portal.id=PORTAL_ID;
    portal.setAttribute('aria-hidden','true');
    portal.innerHTML=`
      <button class="gift-portal-backdrop" type="button" aria-label="Cerrar"></button>
      <section class="gift-portal-card" role="dialog" aria-modal="true" aria-labelledby="giftPortalTitle">
        <button class="gift-portal-close" type="button" aria-label="Cerrar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
        <img class="gift-portal-icon" src="regalo-640.webp" alt="" width="170" height="198">
        <p class="gift-portal-kicker">Un regalo musical para ti</p>
        <h2 class="gift-portal-title" id="giftPortalTitle">Hecho para compartir la música.</h2>
        <p class="gift-portal-message">Todo lo que encuentras aquí fue preparado con dedicación para que explorar los acordes sea sencillo, claro y especial.</p>
        <p class="gift-portal-signature">Con cariño, para quien ama la música.</p>
      </section>
    `;
    document.body.appendChild(portal);

    const close=()=>{
      portal.classList.remove('open');
      portal.setAttribute('aria-hidden','true');
      document.documentElement.style.overflow=portal.dataset.prevHtmlOverflow||'';
      document.body.style.overflow=portal.dataset.prevBodyOverflow||'';
      const opener=document.querySelector('gift-card-widget[data-gift-opener="true"]');
      if(opener){
        opener.removeAttribute('data-gift-opener');
        opener.focusTrigger?.();
      }
    };

    portal.querySelector('.gift-portal-backdrop').addEventListener('click',close);
    portal.querySelector('.gift-portal-close').addEventListener('click',close);
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&portal.classList.contains('open')) close();
    });

    portal.openFrom=(widget)=>{
      document.querySelectorAll('gift-card-widget[data-gift-opener]').forEach(el=>el.removeAttribute('data-gift-opener'));
      widget.setAttribute('data-gift-opener','true');
      portal.dataset.prevHtmlOverflow=document.documentElement.style.overflow||'';
      portal.dataset.prevBodyOverflow=document.body.style.overflow||'';
      document.documentElement.style.overflow='hidden';
      document.body.style.overflow='hidden';
      portal.classList.add('open');
      portal.setAttribute('aria-hidden','false');
      requestAnimationFrame(()=>portal.querySelector('.gift-portal-close').focus());
    };

    return portal;
  }

  class GiftCardWidget extends HTMLElement{
    constructor(){
      super();
      this.attachShadow({mode:'open'});
    }

    connectedCallback(){
      if(this.shadowRoot.childElementCount) return;

      this.shadowRoot.innerHTML=`
        <style>
          :host{
            display:block;
            width:100%;
            margin-top:auto;
            color:var(--text,#171817);
            font-family:inherit;
          }
          *{box-sizing:border-box}
          button{
            -webkit-appearance:none;
            appearance:none;
            width:100%;
            min-height:80px;
            display:grid;
            grid-template-columns:54px minmax(0,1fr) 20px;
            align-items:center;
            gap:12px;
            padding:14px;
            border:1px solid var(--line,#ddd);
            border-radius:22px;
            background:linear-gradient(120deg,color-mix(in oklch,oklch(85% .09 20) 22%,var(--surface,#fff)),color-mix(in oklch,oklch(85% .09 200) 18%,var(--surface,#fff)) 60%,color-mix(in oklch,oklch(85% .09 290) 20%,var(--surface,#fff)));
            color:var(--text,#171817);
            font:inherit;
            text-align:left;
            cursor:pointer;
            box-shadow:none;
            transition:transform .5s cubic-bezier(.34,1.56,.64,1),border-color .25s,box-shadow .4s;
          }
          button:hover{
            transform:translateY(-2px);
            border-color:var(--line-2,#ccc);
            box-shadow:0 16px 34px -18px rgba(40,25,10,.35);
          }
          button:active{transform:scale(.98)}
          button:hover img{transform:rotate(-8deg) scale(1.08)}
          button:focus-visible{
            outline:3px solid color-mix(in srgb,#8bb7e6 40%,transparent);
            outline-offset:3px;
          }
          img{
            display:block;
            width:54px;
            height:54px;
            object-fit:contain;
            transition:transform .6s cubic-bezier(.34,1.56,.64,1);
            background:transparent;
          }
          .copy{min-width:0}
          strong,small{display:block;padding:0;text-transform:none}
          strong{
            margin:0;
            color:var(--text,#171817);
            font-family:var(--font-display,Georgia,serif);
            font-size:18px;
            font-weight:560;
            line-height:1.2;
            letter-spacing:-.02em;
          }
          small{
            margin:4px 0 0;
            color:var(--muted,#6b6e6a);
            font-size:12px;
            font-weight:400;
            line-height:1.35;
            letter-spacing:0;
          }
          svg{
            display:block;
            width:19px;
            height:19px;
            fill:none;
            stroke:var(--muted,#6b6e6a);
            stroke-width:2;
            stroke-linecap:round;
            stroke-linejoin:round;
          }
        </style>
        <button type="button" aria-haspopup="dialog" aria-label="Abrir regalo">
          <img src="regalo-320.webp" alt="">
          <span class="copy">
            <strong>Un regalo para ti</strong>
            <small>Un mensaje especial para ti.</small>
          </span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
        </button>
      `;

      this.trigger=this.shadowRoot.querySelector('button');
      this.trigger.addEventListener('click',()=>ensurePortal().openFrom(this));
    }

    focusTrigger(){ this.trigger?.focus(); }
  }

  if(!customElements.get('gift-card-widget')){
    customElements.define('gift-card-widget',GiftCardWidget);
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',ensurePortal,{once:true});
  }else{
    ensurePortal();
  }
})();