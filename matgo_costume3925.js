/* v3.9.25 — shared costume rendering, authoritative shop and multiplayer presentation. */
(()=>{
'use strict';
const labels=['승리','패배','폭탄','흔들기','고','스톱','뻑','3연뻑','쪽','따닥','싹쓸이','허당','보너스패','총통','나가리','첫뻑','2연뻑','자뻑','뻑 먹기','첫따닥','삼뻑 승리','홍단','청단','초단','고도리','삼광','비삼광','사광','오광','열끗','띠','미션 등장','미션 성공'];
const palettes=[['#ffce6a','#fff0b0','#803d24'],['#bb88ff','#f2dfff','#57377a'],['#ffbc67','#fff0b0','#874820']];
const valid=t=>Number.isInteger(t)&&t>=0&&t<3;
const src=(t,i)=>'/art/costume-'+['royal','wizard','chef'][t]+'-'+(i<15?'base':'extra')+'3925.webp';
function indexOf(key){return labels.indexOf(/^\d+고$/.test(key)?'고':key)}
function sprite(el,t,i){
 const doc=el.ownerDocument,n=i<15?i:i-15,cols=i<15?5:6,rows=3,w=1536/cols,h=1024/rows,ns='http://www.w3.org/2000/svg';
 let svg=el.querySelector('svg[data-costume-sprite]'),tile,img;
 if(!svg){svg=doc.createElementNS(ns,'svg');svg.setAttribute('data-costume-sprite','');svg.setAttribute('aria-hidden','true');svg.setAttribute('preserveAspectRatio','xMidYMid meet');Object.assign(svg.style,{display:'block',width:'100%',height:'100%',overflow:'hidden'});tile=doc.createElementNS(ns,'svg');tile.setAttribute('overflow','hidden');img=doc.createElementNS(ns,'image');tile.append(img);svg.append(tile);el.replaceChildren(svg)}else{tile=svg.firstElementChild;img=tile.firstElementChild}
 svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
 tile.setAttribute('width',w);tile.setAttribute('height',h);tile.setAttribute('viewBox',`${(n%cols)*w} ${Math.floor(n/cols)*h} ${w} ${h}`);
 img.setAttribute('width','1536');img.setAttribute('height','1024');img.setAttribute('href',src(t,i));img.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',src(t,i));
 el.style.position=el.style.position||'relative';el.style.overflow='hidden';
}
const style=document.createElement('style');style.textContent=`
#shop3910.shopPaged3910 .shopNav3910{grid-template-columns:repeat(6,minmax(0,1fr))!important}
#shop3910 .costumeHost3925{position:absolute;inset:0;z-index:55;background:#f9ebd2;border-radius:14px;overflow:hidden}
#shop3910 .costumeHost3925 iframe{display:block;width:100%;height:100%;border:0}
.costumeEvent3925{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(410px,50%);height:240px;pointer-events:none;z-index:16;isolation:isolate;display:flex;align-items:center;justify-content:center;gap:0;overflow:visible}
.costumeEvent3925 .costumeHero3925{width:190px;height:211px;flex:none;filter:drop-shadow(0 5px 6px #17281f70);transform-origin:50% 88%}
.costumeEvent3925 .costumeTitle3925{position:relative;z-index:2;min-width:95px;padding:7px 12px;font-size:28px;font-weight:1000;line-height:1.1;white-space:nowrap;background:linear-gradient(145deg,var(--deep),#51312b);color:var(--light);border:2px solid var(--accent);border-radius:13px;text-shadow:0 2px 1px #452a22;box-shadow:0 0 0 2px #fff3bd38,0 5px 10px #251c2655;letter-spacing:-.06em;text-align:center}
.costumeEvent3925 .costumeTitle3925 small{display:block;font-size:11px;line-height:1.35;white-space:normal;margin-top:4px;letter-spacing:0}
.costumeEvent3925 canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.costumeEvent3925 .costumeCards3925{display:flex;justify-content:center;gap:3px;height:50px;margin-top:6px}
.costumeEvent3925 .costumeCards3925 img{height:50px;max-width:35px;object-fit:contain}
.costumeResult3925{position:relative;width:160px;height:168px;margin:0 auto;overflow:hidden}
.player .costumeAvatar3925{position:absolute!important;overflow:hidden!important;object-fit:none!important}
`;
document.head.append(style);
function getTheme(p){const w=mgView?.costumes?.[p];return valid(w)?w:-1}
function soundFor(i){return ['win','bad','bomb','shake','go','stop','ppuk','thirdPpuk3920','jjok','ttadak','sweep','bad','bonus','chongtong','draw','firstPpuk3920','secondPpuk3920','selfppuk','eatppuk','ttadak','win','missionSuccess','missionSuccess','missionSuccess','missionSuccess','missionSuccess','missionSuccess','missionSuccess','missionSuccess','missionSuccess','missionSuccess','missionStart','missionSuccess'][i]}
function keyFrames(i){
 if([3,9,19].includes(i))return [{transform:'scale(.76)',opacity:0},{offset:.19,transform:'rotate(-9deg)',opacity:1},{offset:.35,transform:'rotate(9deg)'},{offset:.52,transform:'rotate(-8deg)'},{offset:.69,transform:'rotate(7deg)'},{transform:'none'}];
 if([1,6,7,11,14,15,16].includes(i))return [{transform:'scale(.83)',opacity:0},{offset:.20,opacity:1,transform:'translateY(-10px) rotate(-5deg)'},{offset:.41,transform:'translateY(7px) scale(.95)'},{offset:.63,transform:'rotate(4deg)'},{transform:'translateY(7px) rotate(-3deg)'}];
 if([2,8,10,12,17,18].includes(i))return [{transform:'translateX(-22px) scale(.79)',opacity:0},{offset:.23,transform:'translateX(10px) rotate(7deg)',opacity:1},{offset:.48,transform:'translateX(-4px) rotate(-4deg)'},{transform:'none'}];
 return [{transform:'translateY(14px) scale(.75)',opacity:0},{offset:.22,transform:'translateY(-16px) scale(1.06)',opacity:1},{offset:.51,transform:'translateY(0) rotate(-3deg)'},{offset:.74,transform:'translateY(-5px) rotate(3deg)'},{transform:'none'}];
}
function paint(canvas,t,i,duration){
 const win=canvas.ownerDocument.defaultView,ctx=canvas.getContext('2d');if(!ctx)return ()=>{};
 const w=canvas.clientWidth||320,h=canvas.clientHeight||180,d=Math.min(2,win.devicePixelRatio||1);canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d);
 const c=palettes[t],bad=[1,6,7,11,14,15,16].includes(i),count=bad?14:28,pts=Array.from({length:count},(_,n)=>({a:n/count*Math.PI*2,v:30+Math.random()*75,s:2+Math.random()*5,k:Math.random()*5,c:c[n%2]})),start=win.performance.now();let raf=0;
 function tick(now){
  if(!canvas.isConnected)return;ctx.clearRect(0,0,w,h);let p=(now-start)/duration;if(p>=1)return;
  const ox=w*.53,oy=h*.46;ctx.globalCompositeOperation='lighter';
  if(!bad){ctx.globalAlpha=(1-p)*.65;ctx.strokeStyle=c[0];ctx.lineWidth=2;ctx.shadowBlur=8;ctx.shadowColor=c[0];ctx.beginPath();ctx.ellipse(ox,oy,10+p*95,6+p*40,0,0,7);ctx.stroke()}
  for(const e of pts){let x=ox+Math.cos(e.a)*e.v*p,y=oy+Math.sin(e.a)*e.v*p;if(bad){x=ox-45+Math.cos(e.a)*35;y=oy-45+p*75+Math.sin(e.a)*18}if(i===8){x=ox-35+p*110+Math.cos(e.a)*15;y=oy-Math.sin(p*Math.PI)*35+Math.sin(e.a)*15}if(i===10){x=ox+Math.cos(e.a+p*5)*e.v*(1-p);y=oy+Math.sin(e.a+p*5)*e.v*.5*(1-p)}
   ctx.save();ctx.translate(x,y);ctx.rotate(e.k+p*3);ctx.globalAlpha=Math.sin(Math.PI*p)*.9;ctx.fillStyle=bad?'#bed4ff':e.c;ctx.shadowBlur=7;ctx.shadowColor=ctx.fillStyle;
   if(i===8){ctx.beginPath();ctx.moveTo(0,e.s);ctx.bezierCurveTo(-e.s*2,-e.s,-e.s,-e.s*1.5,0,-e.s*.3);ctx.bezierCurveTo(e.s,-e.s*1.5,e.s*2,-e.s,0,e.s);ctx.fill()}
   else if(t===1||i>=21){ctx.beginPath();for(let k=0;k<10;k++){let r=k%2?e.s*.4:e.s;ctx.lineTo(Math.cos(k*Math.PI/5)*r,Math.sin(k*Math.PI/5)*r)}ctx.closePath();ctx.fill()}
   else {ctx.beginPath();ctx.ellipse(0,0,e.s,e.s*.48,0,0,7);ctx.fill()}ctx.restore()}
  ctx.globalAlpha=1;raf=win.requestAnimationFrame(tick);
 }
 raf=win.requestAnimationFrame(tick);return ()=>{win.cancelAnimationFrame(raf);ctx.clearRect(0,0,w,h)};
}
function playVisual(hero,title,canvas,t,i,duration){
 const win=hero.ownerDocument.defaultView,reduce=win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const as=[hero.animate(reduce?[{opacity:0},{opacity:1}]:keyFrames(i),{duration,fill:'both',easing:'ease-out'}),title.animate([{opacity:0,scale:'.6'},{offset:.24,opacity:1,scale:'1.08'},{offset:.5,scale:'1'},{scale:'1',opacity:1}],{duration:Math.min(duration,650),fill:'both'})];
 const stop=reduce?()=>{}:paint(canvas,t,i,duration);
 return ()=>{stop();as.forEach(a=>a.cancel())};
}
// Same character, title and particle animator used by the live event and the shop iframe.
function live(key,sub,duration,p,host=$('fx'),ids=null){
 const i=indexOf(key),t=getTheme(p);if(i<0||!valid(t)||!host)return null;
 const el=document.createElement('div');el.className='costumeEvent3925';el.dataset.event=key;
 const pal=palettes[t];el.style.setProperty('--accent',pal[0]);el.style.setProperty('--light',pal[1]);el.style.setProperty('--deep',pal[2]);
 const canvas=document.createElement('canvas'),hero=document.createElement('div'),title=document.createElement('div');hero.className='costumeHero3925';title.className='costumeTitle3925';sprite(hero,t,i);
 title.textContent=(i===4&&key==='고'?'1고':key)+([1,14].includes(i)?'':'!');
 if(sub){const small=document.createElement('small');small.textContent=sub;title.append(small)}
 if(ids?.length){const row=document.createElement('div');row.className='costumeCards3925';for(const id of ids){const c=CARDS[id];if(!c)continue;const img=document.createElement('img');img.src=c.src;img.alt='화투패';row.append(img)}title.append(row)}
 el.append(canvas,hero,title);host.append(el);
 const ms=Math.max(250,(duration||780)/speed()),stop=playVisual(hero,title,canvas,t,i,ms);
 return new Promise(resolve=>setTimeout(()=>{stop();el.remove();resolve()},ms));
}
window.matgoCostumeLive3925=live;
window.matgoCostumeActor3925=null;
const warmed=new Map();
function warm(t){if(!valid(t))return;for(const i of [0,15]){const path=src(t,i);if(!warmed.has(path)){const img=new Image();img.src=path;warmed.set(path,img)}}}
const priorApply=mgApply;mgApply=function(v){v.costumes?.forEach(warm);return priorApply(v)};
const priorEffects=mgEffects;mgEffects=async function(v,prev){try{return await priorEffects(v,prev)}finally{window.matgoCostumeActor3925=null}};
// Existing showEvent wrapper invokes live() after its bomb duplication guard.
const preGo=showGo3919;showGo3919=function(n,sub='',time=750){const e=window.matgoCostumeActor3925;return e?.key==='고'?(live(n+'고',sub,time,e.p)||preGo(n,sub,time)):preGo(n,sub,time)};
const preAchievement=showAchievement3919;showAchievement3919=function(key,ids,sub=''){const e=window.matgoCostumeActor3925;return e?.key==='족보 달성'?(live(key,sub,1050,e.p,$('fx'),ids)||preAchievement(key,ids,sub)):preAchievement(key,ids,sub)};
const priorResult=mgResult;mgResult=function(v){priorResult(v);const t=v.costumes?.[v.me],art=$('panel').querySelector('img.matgo-result-art');if(!valid(t)||!art)return;const i=v.winner==null?14:v.winner===v.me?0:1;const box=document.createElement('div');box.className='matgo-result-art costumeResult3925';box.setAttribute('aria-label',labels[i]);sprite(box,t,i);art.replaceWith(box);box.animate(keyFrames(i),{duration:980,fill:'both'})};
const priorRender=render;render=function(){priorRender();if(!mgView?.costumes)return;for(const [id,p] of [['meInfo',mgView.me],['aiInfo',1-mgView.me]]){const t=getTheme(p),host=$(id),art=host?.querySelector('img.avatar');if(!valid(t)||!art)continue;const r=pos(art);if(!r?.w||!r.h)continue;const box=document.createElement('span');box.className=art.className+' costumeAvatar3925';box.style.cssText='position:'+getComputedStyle(art).position+';width:'+r.w+'px;height:'+r.h+'px;display:inline-block;flex:none';sprite(box,t,4);art.replaceWith(box)}};
function openCostume(){
 if(shopBusy3910||$('costumeHost3925')||$('effectShop3920'))return;
 const host=document.createElement('section');host.id='costumeHost3925';host.className='costumeHost3925';const iframe=document.createElement('iframe');iframe.title='코스튬 상점';iframe.src='/art/costume-shop3925.html';host.append(iframe);shop3910.append(host)
}
let buying=false;
function closeShop(){if(buying)return;$('costumeHost3925')?.remove();renderShop3910()}
window.matgoCostumeBridge3925={
 data:()=>({cards:Object.fromEntries(CARDS.map(c=>[c.id,c.src])),back:art.back,avatar:art.avatar||EMOTES[0],self:art.selfAvatar||EMOTES[0],portrait:'/art/costume-portrait3925.webp'}),
 profile:()=>mgWallet||{},
 async action(action,costume){if(buying||shopBusy3910)throw Error('처리 중이에요.');if(!['skin_costume_buy','skin_costume_equip'].includes(action))throw Error('잘못된 요청');buying=true;shopBusy3910=true;try{const p=await mgFetch(action,{costume});mgProfile(p);return p}finally{buying=false;shopBusy3910=false}},
 close:closeShop,sprite,animate:playVisual,previewSound(i){try{const s=soundFor(i);if(s)sfx(s)}catch(e){console.warn(e)}}
};
const renderShop=renderShop3910;renderShop3910=function(){if($('costumeHost3925'))return;renderShop();const nav=shop3910.querySelector('.shopNav3910');if(nav&&!nav.querySelector('[data-costume]')){const b=document.createElement('button');b.dataset.costume='';b.textContent='코스튬 상점';b.onclick=openCostume;nav.append(b)}};
})();
