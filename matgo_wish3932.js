/* v3.9.32 — separately equipped zodiac effects/backgrounds. */
(function(){
'use strict';
const fx=window.MatgoWishEffects3932;
const isZodiac=i=>Number.isInteger(i)&&i>=10&&i<20;
const low=()=>legendMode3928==='low'||legendReduce3930.matches;
const oldApply=applySkin3910;
applySkin3910=function(){
 oldApply();
 // The first player's chosen field remains shared by both clients, while
 // card art is still equipped independently. -2 follows the legacy skin.
 const id=mgView&&Number.isInteger(mgView.first)?mgView.backgrounds?.[mgView.first]:mgWallet?.background_equipped;
 if(id===undefined||id===-2)return;
 const s=id>=36&&id<46?bySkin3910(id):null,bg=skinBg3910(s);
 ambience3910.classList.toggle('active',!!bg&&!!state);
 if(bg&&state){stage.dataset.skinLegend=s.theme;ambience3910.style.backgroundImage="url('"+bg+"')";ambience3910.style.filter='';legendCanvas3930.dataset.theme=s.theme;startLegend3930()}
 else{delete stage.dataset.skinLegend;ambience3910.style.backgroundImage='';ambience3910.style.filter='';delete legendCanvas3930.dataset.theme}
};
let canvas=null,raf=0,last=0,impacts=[];
function clear(){
 if(raf)cancelAnimationFrame(raf);raf=0;last=0;impacts=[];canvas?.remove();canvas=null;
}
function effectFor(p,v=mgView){
 if(!v||!Number.isInteger(p))return -1;
 return v.effects?.[p]??(p===v.me?mgWallet?.effect_equipped:-1);
}
function active(){return !!state&&!!mgAuth&&!!mgView&&[mgView.me,1-mgView.me].some(p=>isZodiac(effectFor(p)))}
function start(){if(!raf&&!document.hidden&&active())raf=requestAnimationFrame(tick)}
function layer(){
 if(!canvas||!canvas.isConnected){
  canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4';
  skinFx3910.append(canvas);
 }
 return canvas;
}
function drawCard(g,index,r,t,p,small,w,h){
 if(!r||!r.w||!r.h)return;
 // The behind-card pass is clipped out of the original artwork, since the
 // online stage uses a single composited overlay for both players.
 g.save();g.beginPath();g.rect(0,0,w,h);g.rect(r.x,r.y,r.w,r.h);g.clip('evenodd');fx.draw(g,index,r,t,p,false,small);g.restore();
 fx.draw(g,index,r,t,p,true,small);
}
function tick(now){
 raf=0;
 if(document.hidden||!active()){clear();return}
 if(now-last<(low()?100:66)){start();return}
 last=now;const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h){start();return}
 const el=layer(),ratio=Math.min(low()?.5:1,devicePixelRatio||1,960/w,540/h);
 if(el.width!==Math.round(w*ratio)||el.height!==Math.round(h*ratio)){el.width=Math.round(w*ratio);el.height=Math.round(h*ratio)}
 const g=el.getContext('2d');g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,w,h);
 const t=now/1000,small=low();
 if(!stage.classList.contains('animating399')){
  for(const [host,p] of [['myHand',mgView.me],['aiHand',1-mgView.me]]){
   const effect=effectFor(p);if(!isZodiac(effect))continue;
   const cards=Array.from($(host).querySelectorAll('img')).filter(im=>im.getClientRects().length&&getComputedStyle(im).visibility!=='hidden');
   // A single central card per hand carries the ambient effect to avoid
   // obscuring the adjacent play targets or overloading mobile devices.
   const im=cards[Math.floor(cards.length/2)];if(im)drawCard(g,effect-10,pos(im),t,-1,small,w,h);
  }
 }
 impacts=impacts.filter(a=>now-a.start<900);
 for(const a of impacts)drawCard(g,a.index,a.rect,t,Math.max(.001,(now-a.start)/900),small,w,h);
 start();
}
const oldSlap=mgSlap;
mgSlap=async function(e,v){
 await oldSlap(e,v);
 const id=effectFor(e.p,v);if(!isZodiac(id)||e.source!=='hand'||!(e.ids?.[0]>=0))return;
 const r=pos(mgFind(e.ids[0]))||mgFloorTarget(mgCard(e.ids[0])).to;
 if(r?.w&&r?.h){impacts.push({index:id-10,rect:{x:r.x,y:r.y,w:r.w,h:r.h},start:performance.now()});start()}
};
const oldRender=render;
render=function(){oldRender();if(active())start();else clear()};
const oldReset=mgReset;
mgReset=function(){clear();return oldReset()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();else start()});
})();
