/* Interactive, non-purchasing preview. All equip requests are server-authoritative. */
(function(global){
'use strict';
const fx=global.MatgoWishEffects3932;
let current=null;
const css=document.createElement('style');css.textContent=`
.wishFx3932{position:fixed;inset:0;z-index:20;display:flex;flex-direction:column;gap:10px;padding:12px max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:radial-gradient(ellipse at 50% 0,#30304a,#101425 70%);color:#f7e8ca;overflow:auto}
.wishFx3932 header{display:flex;align-items:center;justify-content:space-between;gap:8px}.wishFx3932 h2{font-size:clamp(17px,3vw,25px);margin:0}.wishFx3932 button{border:1px solid #8e7957;border-radius:9px;background:#302c3d;color:#ffebc2;font:700 14px system-ui,sans-serif;padding:8px 10px;min-height:44px;cursor:pointer}.wishFx3932 button:disabled{opacity:.55;cursor:default}.wishFx3932 button.on{background:#5d4b32;border-color:#e8c785}.wishFx3932 button.replay{background:linear-gradient(120deg,#f4d28c,#bb8848);color:#231707;border-color:#ffdea0}.wishFx3932 button:focus-visible{outline:2px solid #ffe8a0;outline-offset:2px}
.wishFx3932 .content{display:flex;flex:1;min-height:0;gap:10px}.wishFx3932 .view{position:relative;flex:1;min-height:150px;border:1px solid #ac8750;border-radius:14px;overflow:hidden;background:#161a31 center/cover no-repeat;isolation:isolate}.wishFx3932 .view:before{content:"";position:absolute;inset:0;background:#10102055}.wishFx3932 canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.wishFx3932 .back{z-index:1}.wishFx3932 img{position:absolute;left:50%;top:50%;width:var(--card-width);transform:translate(-50%,-50%);z-index:2;border-radius:5px;filter:drop-shadow(0 5px 7px #000b)}.wishFx3932 .front{z-index:3}.wishFx3932 .side{display:flex;flex-direction:column;gap:8px;width:min(36%,310px);min-width:180px;justify-content:center}.wishFx3932 .side .ownership{font-weight:700;font-size:14px;color:#e9ce8c}.wishFx3932 .group{display:grid;grid-template-columns:1fr 1fr;gap:6px}.wishFx3932 .equip{display:grid;gap:6px}.wishFx3932 .msg{margin:0;min-height:20px;font-size:12px;color:#f7d9a4}.wishFx3932 .note{font-size:12px;color:#c9beaa;margin:0}
@media(orientation:portrait){.wishFx3932 .content{flex-direction:column;min-height:0}.wishFx3932 .view{flex:1;min-height:200px}.wishFx3932 .side{width:100%;min-width:0;gap:6px}.wishFx3932 .equip{grid-template-columns:repeat(2,minmax(0,1fr))}.wishFx3932 .side button{font-size:13px}}
@media(max-height:410px) and (orientation:landscape){.wishFx3932{gap:5px;padding:5px 8px}.wishFx3932 .side{gap:4px;overflow-y:auto;justify-content:flex-start}.wishFx3932 .side button{min-height:44px;padding:5px;font-size:12px}.wishFx3932 .equip{grid-template-columns:1fr 1fr}.wishFx3932 .view{min-height:100px}}
`;document.head.append(css);
function open(index,bridge,onProfile,onClose){
 if(current||!fx.data[index])return;
 const d=fx.data[index],skin=36+index,effect=10+index,root=document.createElement('section');
 root.className='wishFx3932';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label',d.animal+' 신수 이펙트 미리보기');
 root.innerHTML='<header><h2></h2><button data-close>미리보기 닫기</button></header><div class="content"><div class="view"><canvas class="back" aria-hidden="true"></canvas><img alt=""><canvas class="front" aria-hidden="true"></canvas></div><div class="side"><div class="group"><button data-idle class="on">상시 효과</button><button data-hit class="replay">패 내기</button></div><div class="ownership"></div><div class="equip"><button data-card>화투패 장착</button><button data-background>배경 장착</button><button data-effect>이펙트 장착</button><button data-default-bg>기본 배경</button></div><p class="note">전설패 획득 시 해당 배경과 이펙트도 자동 해금됩니다.</p><p class="msg" aria-live="polite"></p></div></div>';
 root.querySelector('h2').textContent=d.name+' · '+d.animal;
 const q=s=>root.querySelector(s),view=q('.view'),img=q('img'),canvases=Array.from(root.querySelectorAll('canvas')),contexts=canvases.map(c=>c.getContext('2d'));
 img.src=d.card;img.alt=d.animal+' 전설 화투패';view.style.backgroundImage="url('"+d.bg+"')";document.body.append(root);const gameControls=document.getElementById('controls');if(gameControls)gameControls.inert=true;
 let profile=null,busy=false,frame=0,last=0,start=-10000,w=0,h=0,cw=0,ch=0,closed=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||bridge.lowQuality?.();
 function resize(){const r=view.getBoundingClientRect();w=r.width;h=r.height;cw=Math.min(w*.27,h*.34,145);ch=cw*506/299;view.style.setProperty('--card-width',cw+'px');let ratio=Math.min(reduced?1:2,devicePixelRatio||1);canvases.forEach((c,i)=>{c.width=Math.round(w*ratio);c.height=Math.round(h*ratio);contexts[i].setTransform(ratio,0,0,ratio,0,0)})}
 const ro=new ResizeObserver(resize);ro.observe(view);resize();
 function paint(now){
  if(closed)return;frame=requestAnimationFrame(paint);if(document.hidden||now-last<(reduced?66:33)||w<1||h<1)return;last=now;
  let elapsed=(now-start)/1000,p=elapsed>=.2&&elapsed<1.10?(elapsed-.2)/.9:-1;
  const lift=elapsed>=0&&elapsed<.2?-Math.sin(elapsed/.2*Math.PI)*h*.10:0;
  img.style.transform='translate(-50%,calc(-50% + '+lift+'px))';
  const rect={x:(w-cw)/2,y:(h-ch)/2+lift,w:cw,h:ch};
  contexts.forEach((g,i)=>{g.clearRect(0,0,w,h);fx.draw(g,index,rect,now/1000,p,i===1,reduced)});
  if(elapsed>=1.15&&start>=0){start=-10000;q('[data-idle]').classList.add('on')}
 }
 function refresh(){
  const owned=Boolean(profile?.owned?.[skin]),eOwned=profile?.effects?.includes(effect);
  q('.ownership').textContent=!profile?'보유 정보 확인 중…':owned?'보유 중 · 전용 세트 해금':'미보유 · 미리보기 가능';
  const items=[['card',profile?.equipped===skin,'화투패'],['background',profile?.background_equipped===skin,'배경'],['effect',profile?.effect_equipped===effect,'이펙트']];
  for(const [kind,on,label] of items){const b=q('[data-'+kind+']');b.disabled=busy||!owned||kind==='effect'&&!eOwned;b.classList.toggle('on',on);b.textContent=label+(on?' 장착 해제':' 장착')}
  q('[data-default-bg]').disabled=busy||!profile;q('[data-default-bg]').classList.toggle('on',profile?.background_equipped===-1);q('[data-default-bg]').textContent=profile?.background_equipped===-1?'카드 배경 연동':'기본 배경';
  q('[data-close]').disabled=busy;
 }
 async function equip(kind,value){if(busy||!profile)return;busy=true;refresh();q('.msg').textContent='';try{profile=await bridge.equip(kind,value);onProfile?.(profile);q('.msg').textContent='장착 설정이 저장됐어요.'}catch(e){q('.msg').textContent=e.message||'장착에 실패했어요.'}finally{busy=false;refresh()}}
 function close(){if(busy||closed)return;closed=true;cancelAnimationFrame(frame);ro.disconnect();document.removeEventListener('keydown',key,true);root.remove();if(gameControls)gameControls.inert=false;current=null;onClose?.()}
 function key(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}}
 current={close};document.addEventListener('keydown',key,true);
 q('[data-close]').onclick=close;
 q('[data-idle]').onclick=()=>{start=-10000;q('[data-idle]').classList.add('on')};
 q('[data-hit]').onclick=()=>{start=performance.now();q('[data-idle]').classList.remove('on')};
 q('[data-card]').onclick=()=>equip('card',profile.equipped===skin?-1:skin);
 q('[data-background]').onclick=()=>equip('background',profile.background_equipped===skin?-2:skin);
 q('[data-effect]').onclick=()=>equip('effect',profile.effect_equipped===effect?-1:effect);
 q('[data-default-bg]').onclick=()=>equip('background',profile.background_equipped===-1?-2:-1);
 refresh();frame=requestAnimationFrame(paint);q('[data-close]').focus();
 bridge.profile().then(p=>{if(!closed){profile=p;onProfile?.(p);refresh()}}).catch(e=>{if(!closed){q('.msg').textContent=e.message;refresh()}});
 return current;
}
global.MatgoWishPreview3932={open,isOpen:()=>!!current};
})(window);
