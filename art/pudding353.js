(()=>{
const names=['기본','딸기','초코','민트','블루베리','쿠키앤크림','말차','솜사탕','무지개','별빛','골드 로열','레전드'];
const limits=[0,6,11,16,21,26,31,36,41,51,61,70], ranks=[0,10,20,30,40,50,60,70];
const colors=['#eab35b','#ff91b9','#a16a48','#8cdbce','#a49ae9','#c4b5a9','#a6c86a','#f3b3e5','#ffd3a0','#7874d8','#ffc83e','#f5a8ef'];
const tops=['#a66335','#f06c9f','#69402e','#4cbcb2','#7163c5','#746052','#639b47','#bd91e4','#e88bc8','#42449d','#d99721','#bd79df'];
let activeSkin=0, lastSkin=-1, logicalH=480;
let root,raf=0,canvas,ctx,blocks,fall,particles,level,x,dir,last,ended,flash,flashTime,combo,cam,selected=0;
const best=()=>Math.min(100,Math.max(0,Number(localStorage.getItem('ptBest353'))||0));
const tier=n=>ranks.reduce((a,v,i)=>n>=v?i:a,0);
const skin=n=>limits.reduce((a,v,i)=>n>=v?i:a,0);
const effect=()=>Math.min(tier(best()),Math.max(0,Number(localStorage.getItem('ptEffect353')??tier(best()))||0));
const stop=()=>{cancelAnimationFrame(raf);raf=0};
function close(){stop();root?.remove();root=null;syncMusic28()}
function lobby(){stop();let b=best(),t=tier(b),next=ranks[t+1];root.innerHTML=`<div class="ptwrap ptlobby358"><div class="ptnav"><button class="pgback" aria-label="뒤로" onclick="pudding353.close()">‹</button><button aria-label="설정" onclick="showSettings8()">${tool353('settings')}</button></div><h1 class="pttitle358">푸딩타워</h1><div class="ptribbon358">푸딩을 쌓아 더 높이!</div><img class="pthero" src="art/pudding-hero358.webp" alt="푸딩타워"><div class="ptpanel rankPanel31 rankLobby322"><div class="rankLeft323">${emblem323(t)}<strong>${rankNames31[t]}</strong><span>최고 ${b}층</span></div><div class="rankRight323"><b>${next?'다음 티어 '+rankNames31[t+1]:'최고 티어 달성!'}</b><small>${next?`${b} / ${next}층`:'100층에 도전하세요'}</small><progress max="${next||100}" value="${b}"></progress><button onclick="pudding353.rewards()">티어 보상 미리보기</button></div></div><div class="ptpanel"><b>게임 방법</b><div class="ptguide358"><span>① 터치하여 낙하</span><span>② 겹치는 면에 착지</span><span>③ 더 높은 층에 도전!</span></div></div><button class="ptstart" onclick="pudding353.start()">게임 시작하기 ›</button></div>`}
function rewards(i=effect()){selected=i;let t=tier(best());root.innerHTML=`<div class="ptwrap"><div class="ptnav"><button class="pgback" aria-label="뒤로" onclick="pudding353.lobby()">‹</button><b>티어 보상 ♡</b></div><div class="ptpanel pt tiers"><div class="pttiers">${rankNames31.map((n,k)=>`<button onclick="pudding353.rewards(${k})"><img src="art/rank31-${k}.webp">${n}<br>${ranks[k]}층${k===effect()?' ✓':''}</button>`).join('')}</div></div><div class="ptpanel"><h2>${rankNames31[i]}</h2><div class="ptpreview" style="--pc:${palette328[i][0]}"><i></i><i style="animation-delay:.25s"></i><b>PERFECT!</b></div><p>착지 시 ${['작은 별가루','은빛 별','황금 파동','민트빛 파동','보석 폭발','보라빛 별','붉은 황금빛 파동','무지개 충격파'][i]}</p><button onclick="pudding353.replay()">다시 재생</button><button ${i>t?'disabled':''} onclick="pudding353.equip()">${i>t?'달성 후 적용 가능':'효과 적용하기'}</button></div></div>`;replay()}
function replay(){let el=root.querySelector('.ptpreview');if(el)tierFx31(el.getBoundingClientRect(),selected)}
function equip(){if(selected<=tier(best()))localStorage.setItem('ptEffect353',selected);rewards(selected)}
let phase361=0, trail361=[]; let loading358=false; async function start(){unlock();if(loading358)return;loading358=true;const r0=root;try{await Promise.all(ptArt355.map(a=>a.decode()));}catch(e){alert("푸딩 이미지 로딩에 실패했어요. 다시 시도해 주세요.");return;}finally{loading358=false}if(!root||root!==r0)return;stop();root.innerHTML=`<div class="ptwrap ptgame"><canvas aria-label="푸딩 쌓기 게임"></canvas><div class="pthud"><button onclick="if(confirm('도전을 종료할까요?'))pudding353.lobby()">${tool353('exit')}</button><b id="ptfloor">0층</b><b>최고 ${best()}층</b><button aria-label="설정" onclick="showSettings8()">${tool353('settings')}</button></div></div>`;canvas=root.querySelector('canvas');ctx=canvas.getContext('2d');let r=canvas.getBoundingClientRect();logicalH=Math.max(480,Math.round(r.height/r.width*360));let d=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(360*d);canvas.height=Math.round(logicalH*d);ctx.setTransform(d,0,0,d,0,0);lastSkin=-1;activeSkin=pick357(1);blocks=[{x:97.2,w:165.6,n:0,art:0}];fall=[];particles=[];level=0;x=0;dir=1;phase361=0;trail361=[];last=0;ended=false;flash='';flashTime=0;combo=0;cam=0;canvas.addEventListener('pointerdown',drop);raf=requestAnimationFrame(frame)}
function round(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2));}
const ptArt355=Array.from({length:25},(_,i)=>{let a=new Image();a.src=`art/pt362-${i}.webp`;return a});
const pools357=[[0,1,2],[3,4,5],[6,7,8],[9,10,11],[12,13,14],[15,16,17],[18,19,20],[21,22,23]];
function pick357(n){if(n===100)return 24;let k=n>=70?7:n>=61?6:n>=51?5:n>=41?4:n>=31?3:n>=21?2:n>=11?1:0;let pool=pools357[k>0&&k<7&&Math.random()<.2?k-1:k].filter(v=>v!==lastSkin);let a=pool[Math.floor(Math.random()*pool.length)];lastSkin=a;return a;}
function pudding(b,y,tilt=0){const a=ptArt355[b.art??activeSkin];if(!a.complete||!a.naturalWidth)return;const full=b.full??165.6,off=b.off??0,sx=a.naturalWidth*off/full,sw=a.naturalWidth*b.w/full;ctx.save();if(tilt){ctx.translate(b.x+b.w/2,y+16);ctx.rotate(tilt);ctx.translate(-b.x-b.w/2,-y-16)}ctx.beginPath();ctx.rect(b.x,y-23,b.w,55);ctx.clip();ctx.drawImage(a,sx,0,sw,a.naturalHeight,b.x,y-23,b.w,55);ctx.restore();}
const scenes359=[['#ffdfaa','#fff3db'],['#8edfc5','#ffe0e8'],['#83caff','#ffe7b6'],['#72b7f4','#e9d9ff'],['#8c9deb','#b8f8ed'],['#7355a8','#ffc0a1'],['#b98bdb','#ffe5a0'],['#171b54','#6b51a3'],['#25235e','#9d73d0'],['#c695ed','#fff0ad']];
function scene359(n){return n>=100?9:n>=90?8:n>=70?7:n>=61?6:n>=51?5:n>=41?4:n>=31?3:n>=21?2:n>=11?1:0}
function cloud359(x,y,r){ctx.beginPath();for(let j=0;j<5;j++)ctx.ellipse(x+(j-2)*r*.55,y-Math.sin(j*Math.PI/4)*r*.35,r*.65,r*.42,0,0,Math.PI*2);ctx.fill()}
function star359(x,y,r){ctx.beginPath();for(let j=0;j<8;j++){let a=j*Math.PI/4-Math.PI/2,v=j%2?r*.28:r;ctx.lineTo(x+Math.cos(a)*v,y+Math.sin(a)*v)}ctx.closePath();ctx.fill()}
function castle359(x,y,scale,k){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);for(let j=0;j<5;j++){let xx=(j-2)*25,hh=48+(2-Math.abs(j-2))*18;ctx.fillStyle=k===6?'#ffe4a0':'#fff0e7';ctx.fillRect(xx-12,-hh,24,hh);ctx.fillStyle=k===4?'#86d9e7':'#d79be8';ctx.beginPath();ctx.moveTo(xx-16,-hh);ctx.lineTo(xx,-hh-30);ctx.lineTo(xx+16,-hh);ctx.fill();ctx.fillStyle='#a88ac9';ctx.beginPath();ctx.roundRect(xx-4,-hh+12,8,15,4);ctx.fill()}ctx.restore()}
// Continuous world coordinates: scenery never resets at a floor boundary.
const world360=[[0,'#ffe5b5'],[350,'#c9efda'],[800,'#a8ddff'],[1250,'#c2c7fa'],[1700,'#f5b9d9'],[2100,'#7669b4'],[2600,'#28265e'],[3400,'#151b48']];
function sky360(z){let i=1;while(i<world360.length-1&&z>world360[i][0])i++;let a=world360[i-1],b=world360[i],q=Math.max(0,Math.min(1,(z-a[0])/(b[0]-a[0])));return 'rgb('+[1,3,5].map(k=>Math.round(parseInt(a[1].slice(k,k+2),16)*(1-q)+parseInt(b[1].slice(k,k+2),16)*q)).join(',')+')'}
function bg(t){let h=logicalH,base=h-65+cam*.85,g=ctx.createLinearGradient(0,0,0,h);for(let i=0;i<=8;i++)g.addColorStop(i/8,sky360(base-h*i/8));ctx.fillStyle=g;ctx.fillRect(0,0,360,h);
function at(z){return base-z}function visible(y){return y>-180&&y<h+180}
for(let i=0;i<18;i++){let z=i*175+80,y=at(z),xx=i%2?310:45;if(!visible(y))continue;ctx.globalAlpha=.65;if(z<550){ctx.fillStyle='#a9d7a0';ctx.beginPath();ctx.ellipse(xx,y,85,55,0,0,7);ctx.fill();for(let j=0;j<5;j++){ctx.fillStyle=j%2?'#fff3b0':'#ffb1c9';ctx.beginPath();ctx.arc(xx+Math.cos(j*1.26)*16,y-30+Math.sin(j*1.26)*16,10,0,7);ctx.fill()}}else if(z<2050){ctx.fillStyle='#fff5fc';cloud359(xx,y+15,40);if(i%2===0)castle359(xx,y,.85,z>1400?6:4)}else{let r=22+i%3*8,pg=ctx.createRadialGradient(xx-8,y-8,1,xx,y,r);pg.addColorStop(0,'#fff2d5');pg.addColorStop(1,['#aa91eb','#77c7e7','#e9a5bd'][i%3]);ctx.fillStyle=pg;ctx.beginPath();ctx.arc(xx,y,r,0,7);ctx.fill();ctx.strokeStyle='#f7d7ff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(xx,y,r*1.5,r*.3,-.3,0,7);ctx.stroke()}}
for(let i=0;i<95;i++){let z=i*38+30,y=h-65+cam*.65-z;if(!visible(y))continue;let xx=(i*97+Math.sin(t*.00035+i)*18)%360;ctx.globalAlpha=.25+(i%3)*.13;ctx.fillStyle='#fff9e5';if(z<1700&&i%5===0)cloud359(xx,y,22);else star359(xx,y,2+i%4)}ctx.globalAlpha=1;}
const difficulty356=[[1,1,2],[5,1,2],[10,1.2,1.5],[20,1.5,1.2],[30,1.8,1],[40,2.1,.8],[50,2.4,.6],[69,2.8,.5],[89,3.2,.4],[100,3.6,.3]];
function curve356(n,k){for(let i=1;i<difficulty356.length;i++){let a=difficulty356[i-1],b=difficulty356[i];if(n<=b[0])return a[k]+(b[k]-a[k])*Math.max(0,(n-a[0])/(b[0]-a[0]));}return difficulty356.at(-1)[k]}
// Pudding-only sound: soft landing, rising perfect streak, bounded voices.
let ptVoices363=new Set();
function hit356(kind,combo){
 if(muted||document.hidden||sfxVolume325<=0)return;
 unlock();const ac=sfxContext350;if(!ac)return;
 const play=()=>{
  if(muted||document.hidden||ac.state!=='running')return;
  const now=ac.currentTime;
  function tone(hz,end,d,amp,delay=0,type='sine'){
   while(ptVoices363.size>=12){const old=ptVoices363.values().next().value;ptVoices363.delete(old);try{old.stop()}catch(e){}}
   const t=now+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;
   o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);
   o.connect(g);g.connect(sfxGain350);ptVoices363.add(o);o.onended=()=>{ptVoices363.delete(o);o.disconnect();g.disconnect()};o.start(t);o.stop(t+d+.01);
  }
  if(kind==='tap'){tone(620,330,.065,.19);return;}
  if(kind==='cut'){tone(260,95,.12,.13,.025,'triangle');return;}
  if(kind==='fail'){tone(340,110,.32,.38,0,'triangle');return;}
  tone(420,165,.16,.43,0,'triangle'); // audible soft landing on every success
  if(kind==='perfect'){
   const n=Math.max(1,combo),hz=520*Math.pow(2,Math.min(n-1,24)/24);
   tone(hz,hz*1.015,.24,.30,.045,'triangle');
   tone(hz*1.5,hz*1.5,.25,.19,.095);
   if(n>=5)tone(hz*2,hz*2,.30,.15,.145);
   if(n>=10)tone(hz*1.25,hz*1.25,.34,.13,.18);
   if(n>=20)tone(hz*2.5,hz*2.5,.38,.10,.23);
   if(n>=30)tone(hz*3,hz*3,.42,.08,.28);
  }else if(kind==='great'){tone(620,760,.18,.28,.045,'triangle');}
  else if(kind==='good'){tone(390,270,.13,.23,.04);}
  else{tone(230,120,.14,.24,.04,'triangle');}
 };
 if(ac.state==='running')play();else ac.resume().then(play).catch(()=>{});
}
function frame(t){if(!root||ended)return;let dt=Math.min(.035,(t-(last||t))/1000);last=t;if(document.querySelector('#modal8')){raf=requestAnimationFrame(frame);return}let prev=blocks.at(-1),speed=187.7904*(1+level*.035),span=360-prev.w;phase361=(phase361+dt*speed*Math.PI/Math.max(1,span))%(Math.PI*2);x=span*(1-Math.cos(phase361))/2;dir=Math.sin(phase361)>=0?1:-1;let velocity=Math.sin(phase361)*speed*Math.PI/2;trail361.push({x,t});trail361=trail361.filter(v=>t-v.t<100);cam+=(Math.max(0,level*32-logicalH*.48)-cam)*Math.min(1,dt*8);bg(t);let base=logicalH-65+cam;for(let b of blocks){let y=base-b.n*32;if(y>-40&&y<logicalH){ctx.save();if(b.n===level&&flashTime>.30){let u=(.85-flashTime)/.55,q=Math.sin(u*Math.PI*4)*.10*(1-u);ctx.translate(b.x+b.w/2,y+32);ctx.scale(1+q*.4,1-q);ctx.translate(-b.x-b.w/2,-y-32)}pudding(b,y);ctx.restore()}}for(let v of trail361){let age=t-v.t;if(age<22||age>95)continue;ctx.globalAlpha=.12*(1-age/100)*Math.min(1,Math.abs(velocity)/150);pudding({x:v.x,w:prev.w,n:-1,art:activeSkin,full:165.6,off:(165.6-prev.w)/2},base-(level+1)*32-28)}ctx.globalAlpha=1;pudding({x,w:prev.w,n:level+1,art:activeSkin,full:165.6,off:(165.6-prev.w)/2},base-(level+1)*32-28);for(let f of fall){f.age=(f.age||0)+dt;f.v+=650*dt;f.y+=f.v*dt;f.x+=f.dx*dt;let spring=Math.max(0,1-f.age/.38)*Math.sin(f.age*23);pudding(f,f.y+spring*5,(f.dx>0?1:-1)*Math.min(.55,f.age*1.6))}fall=fall.filter(f=>f.y<logicalH+40);for(let p of particles){p.age+=dt;let a=1-p.age/p.life;if(a<=0)continue;ctx.globalAlpha=a;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x+p.vx*p.age,p.y+p.vy*p.age+70*p.age*p.age,p.s,0,7);ctx.fill()}particles=particles.filter(p=>p.age<p.life);ctx.globalAlpha=1;if(flashTime>0){flashTime-=dt;ctx.save();ctx.textAlign='center';ctx.font='900 35px sans-serif';ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.strokeText(flash,180,Math.max(100,base-level*32-65));ctx.fillStyle=flash.startsWith('PERFECT')?'#e7a21c':flash.startsWith('GREAT')?'#e95b9c':flash.startsWith('BAD')?'#d76a65':'#269d85';ctx.fillText(flash,180,Math.max(100,base-level*32-65));ctx.restore()}raf=requestAnimationFrame(frame)}
function drop(){if(ended||document.querySelector('#modal8'))return;hit356("tap",0);let p=blocks.at(-1),delta=x-p.x,perfect=Math.abs(delta)<=p.w*.01,left=perfect?p.x:Math.max(x,p.x),right=perfect?p.x+p.w:Math.min(x+p.w,p.x+p.w),w=right-left;if(w<=0){hit356("fail",0);finish();return}let y=logicalH-65+cam-(level+1)*32;if(!perfect){let cut=p.w-w;if(cut>0)fall.push({x:delta>0?right:x,w:cut,n:level+1,art:activeSkin,full:165.6,off:(165.6-p.w)/2+(delta>0?right-x:0),y,v:-90,dx:delta>0?55:-55})}level++;blocks.push({x:left,w,n:level,art:activeSkin,full:165.6,off:(165.6-p.w)/2+(perfect?0:left-x)});activeSkin=pick357(level+1);combo=perfect?combo+1:0;flash=perfect?'PERFECT!'+(combo>1?' ×'+combo:''):w/p.w>=.96?'GREAT!':w/p.w>=.88?'GOOD!':'BAD!';flashTime=.85;let k=effect(),pal=palette328[k];for(let i=0;i<16+k*3;i++){let a=Math.random()*Math.PI*2;particles.push({x:i%2?left:left+w,y:y+24,vx:(i%2?-1:1)*(35+Math.random()*65+k*8),vy:Math.sin(a)*(45+k*10),age:0,life:.55+k*.055,s:1.5+k*.25,c:pal[i%pal.length]})}let r=canvas.getBoundingClientRect();tierFx31({left:r.left+left*r.width/360,top:r.top+(y+32)*r.height/logicalH,width:w*r.width/360,height:1},k);hit356(perfect?'perfect':w/p.w>=.96?'great':w/p.w>=.88?'good':'bad',combo);if(!perfect)hit356('cut',0);root.querySelector('#ptfloor').textContent=level+'층';if(level>best())localStorage.setItem('ptBest353',level);x=level%2?0:360-w;dir=level%2?1:-1;phase361=level%2?0:Math.PI;trail361=[];if(level>=100)finish()}
function finish(){ended=true;stop();root.querySelector('.ptgame').insertAdjacentHTML('beforeend',`<div class="ptresult"><div class="ptpanel"><h2>${level===100?'100층 클리어!':'도전 완료!'}</h2><img width="85" src="art/rank31-${tier(best())}.webp"><h2>${level}층</h2><p>최고 ${best()}층 · ${rankNames31[tier(best())]}</p><button onclick="pudding353.lobby()">로비</button><button onclick="pudding353.start()">다시 도전하기</button></div></div>`);sound('cup')}
window.pudding353={open(){if(root)return;root=document.createElement('div');root.id='pudding353';document.body.append(root);lobby();syncMusic28()},close,lobby,rewards,replay,equip,start};
})();
