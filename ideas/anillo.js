/* Muestras D: escucha el sonido real de la página y dibuja el círculo en cada cuadro */
(()=>{
'use strict';
const AN=[],con=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(d,...r){
  if(d instanceof AudioDestinationNode&&!(this.context instanceof OfflineAudioContext)){
    let a=AN.find(x=>x.context===this.context);
    if(!a){a=this.context.createAnalyser();a.fftSize=4096;a.smoothingTimeConstant=.72;a.minDecibels=-78;a.maxDecibels=-22;a.buf=new Uint8Array(a.frequencyBinCount);AN.push(a);}
    con.call(this,a);
  }
  return con.call(this,d,...r);
};
const TAU=Math.PI*2,NB=72,lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
window.Mezcla=(...h)=>{const p=h.map(x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)));return (x,a=1)=>{x=lim(x)*(p.length-1);const i=Math.min(p.length-2,x|0),f=x-i;return `rgba(${p[i].map((v,k)=>Math.round(v+(p[i+1][k]-v)*f)).join()},${a})`;};};
window.Anillo=draw=>{
  const cv=document.getElementById('vis'),c=cv.getContext('2d'),B=new Float32Array(NB),s={c,T:0,E:0,vol:0,ang:-TAU/4,act:Array(7).fill(0),ratio:[4,5,6],TAU,lim};
  let q=1,obj=-TAU/4;const size=()=>{q=Math.min(2.5,devicePixelRatio||1);cv.width=Math.round(cv.clientWidth*q);cv.height=Math.round(cv.clientHeight*q);};size();new ResizeObserver(size).observe(cv);
  document.addEventListener('idea:chord',e=>{obj=e.detail.c.i*TAU/7-TAU/4;s.i=e.detail.c.i;s.ratio=e.detail.c.ratio;});
  document.addEventListener('idea:hit',e=>{s.E=Math.min(1,s.E+(e.detail.soft?.45:.9));});
  /* graves junto al acorde elegido, agudos al lado opuesto: las barras altas señalan el acorde */
  s.nivel=t=>{let o=(t-s.ang)%TAU;if(o>Math.PI)o-=TAU;if(o<-Math.PI)o+=TAU;const u=Math.abs(o)/Math.PI,x=u*(NB-1),i=Math.min(NB-2,x|0),v=B[i]+(B[i+1]-B[i])*(x-i);
    const calma=.10+.05*Math.sin(t*5+s.T*.9)*Math.sin(t*3-s.T*.6)+(.24+.04*Math.sin(s.T*1.6))*Math.exp(-(u*u)/.022);return lim(Math.max(calma,v));};
  Reloj(dt=>{
    s.T+=dt;s.E*=Math.exp(-dt*1.7);let d=(obj-s.ang)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;s.ang+=d*(1-Math.exp(-dt*9));
    for(let i=0;i<7;i++)s.act[i]+=((i===s.i)-s.act[i])*(1-Math.exp(-dt*11));
    const a=AN[AN.length-1];AN.forEach(x=>x.getByteFrequencyData(x.buf));let sum=0;
    for(let i=0;i<NB;i++){let v=0;for(const x of AN){const w=x.context.sampleRate/x.fftSize,l=62*2**(i/NB*5.4)/w,h=62*2**((i+1)/NB*5.4)/w;for(let k=Math.floor(l);k<=Math.ceil(h);k++)v=Math.max(v,x.buf[k]/255);}
      v=v**1.75;B[i]+=(v-B[i])*(1-Math.exp(-dt*(v>B[i]?26:6)));sum+=B[i];}
    if(!a)for(let i=0;i<NB;i++)B[i]=s.E*.8*Math.exp(-i/22)*(.6+.4*Math.sin(i*1.9+s.T*6));
    s.vol+=(lim(Math.max(sum/NB*3.2,a?0:s.E))-s.vol)*(1-Math.exp(-dt*12));
    const o=document.getElementById('actual').getBoundingClientRect(),b=document.querySelector('#acordes button').getBoundingClientRect();
    s.x=o.left+o.width/2;s.y=o.top+o.height/2;s.L=s.y-b.top-b.height/2;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(q,0,0,q,s.x*q,s.y*q);c.lineCap='round';c.lineJoin='round';draw(c,s);
  });
};
})();
