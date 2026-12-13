/* v3.9.6: server-backed match controller. The approved v0.11 assets and renderer remain intact. */
const MG_ACCOUNT=(()=>{let k=localStorage.getItem('rankAccount31');if(!/^[a-f0-9]{64}$/.test(k||'')){k=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem('rankAccount31',k)}return k})();
const mgEsc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let mgAuth=null,mgView=null,mgMode='title',mgPending=false,mgPresenting=false,mgLast=0,mgTimer=null,mgPage='',mgWallet=null,mgOverlay='',mgError='',mgResume=true;
let mgPolling=null;const mgOrigins=new Map();
const MG_SOUNDS={'쪽':'jjok','뻑':'ppuk','따닥':'ttadak','싹쓸이':'sweep','폭탄':'bomb','흔들기':'shake','총통':'chongtong','자뻑':'selfppuk','뻑 먹기':'eatppuk','고':'go','스톱':'stop','미션 등장':'missionStart','미션 성공':'missionSuccess'};
const mgName=()=>localStorage.getItem('pgName30')||'플레이어';
async function mgFetch(action,extra={}){
  const res=await fetch('/matgo/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,account:MG_ACCOUNT,ai_speed:speed(),...(mgAuth||{}),...extra})});
  const data=await res.json();if(!res.ok||data.error)throw Error(data.error||'서버 연결 오류');return data;
}
function mgSaveAuth(){if(mgAuth)sessionStorage.setItem('matgo396Auth',JSON.stringify(mgAuth));else sessionStorage.removeItem('matgo396Auth')}
function mgProfile(w){if(!w)return;mgWallet=w;Object.assign(profile,{money:w.money,charges:w.charges,wins:w.ai+w.versus,losses:w.losses,tier:0,effect:0,rp:0});}
function mgErr(e){mgError=e?.message||String(e);showToast(mgError);}
for(let i=audioSlots.length-1;i>=0;i--)if(['promote','demote'].includes(audioSlots[i][0]))audioSlots.splice(i,1);
const mgOriginalRender=render;
render=function(){
  mgOriginalRender();stage.dataset.tier=0;stage.style.setProperty('--rankGlow','transparent');
  for(const side of [0,1]){
    const el=$(side?'aiInfo':'meInfo'), name=side?(mgView?.names?.[1-mgView.me]||BOTS[selectedBot][0]+' AI'):mgName();
    const n=el.querySelector('.name');if(n)n.innerHTML=`<span class="plain-name">${mgEsc(name)}</span>`;
    const sub=el.querySelector('.sub');if(sub)sub.innerHTML=state?`<span class="first-label ${state.first===side?'first':'second'}">${state.first===side?'선':'후'}</span><b>${state.ended?'종료':state.turn===side?'내는 중':'대기 중'}</b>`:'<span>폼푸 맞고</span>';
    if(state&&n){const order=document.createElement('div');order.className='mg-order';order.innerHTML=`<span class="first-label ${state.first===side?'first':'second'}">${state.first===side?'선':'후'}</span>`;n.insertAdjacentElement('afterend',order);const label=sub?.querySelector('.first-label');label?.remove()}
  }
  $('stake').innerHTML=`점당 ${won(mgView?.stake??BOTS[selectedBot][2])}<small>${roundCount||1}판 · ${mgView?.ai===false?'온라인':'AI'} 대전</small>`;
  if(state&&!busy&&state.turn===0&&!state.ended){const rec=$('myHand').querySelector('.recommend');if(rec){const c=state.hand[0].find(x=>x.id===+rec.dataset.id);if(!c||c.m<=0||!state.floor.some(x=>x.m===c.m))rec.classList.add('silver-recommend')}}
};
function mgReset(){clearTimeout(mgTimer);mgAuth=null;mgSaveAuth();mgView=null;mgLast=0;mgOrigins.clear();state=null;busy=false;mgPresenting=false;mgOverlay='';for(const k of ['myHand','aiHand','myCap','aiCap','floor','deck','myFx','aiFx','fx'])$(k).innerHTML='';syncBgm();render();}
function mgTitle(){mgPage='title';mgOverlay='title';modal(`<section class="mg-title"><div class="mg-title-art"><img src="art/matgo-thumb396.webp" alt="폼푸 맞고"><div class="mg-title-tag">민정이의 놀이터</div></div><div class="mg-title-menu"><div class="mg-kicker">POMPOM MATGO · ♡</div><h1>두근두근 <em>맞고</em></h1><p>귀여운 화투패와 함께하는 한 판!</p><div class="mg-wallet"><span>${mgEsc(mgName())}</span><strong>${mgWallet?won(mgWallet.money):'연결 중…'}</strong><small>AI 승 ${mgWallet?.ai??0} · 온라인 승 ${mgWallet?.versus??0} · 패 ${mgWallet?.losses??0}</small></div><button class="mg-mode online" onclick="mgOnline()"><span>♧</span><div><b>온라인 대전</b><small>친구와 초대 코드로 1:1 대결</small></div><i>›</i></button><button class="mg-mode ai" onclick="mgDifficulty('solo')"><span>✿</span><div><b>AI 대전</b><small>쉬움부터 마스터까지 5단계</small></div><i>›</i></button><div class="mg-footer"><button onclick="showSettings(true)">설정</button><button onclick="demoPanel(true)">연출 체험</button><button onclick="mgRecharge()" ${!mgWallet||mgWallet.money!==0||mgWallet.charges>=3?'disabled':''}>무료 충전 ${3-(mgWallet?.charges??0)}/3</button><button onclick="location.href='./index.html?game=hub'">돌아가기</button></div><small class="mg-status">${mgEsc(mgError||'가상 재화 · 티어는 추후 업데이트')}</small></div></section>`)}
showLobby=mgTitle;lobby=mgTitle;
function mgOnline(){mgPage='online';modal(`<img class="popup-mascot" src="${EMOTES[0]}"><h2 class="cloud-title">온라인 대전</h2><p>친구와 같은 방에서 맞고를 즐겨요.</p><div class="modal-actions"><button class="goldbtn green" onclick="mgDifficulty('create')">방 만들기</button><button class="goldbtn" onclick="mgJoin()">초대 코드 입장</button></div><button class="goldbtn alt" onclick="mgTitle()">뒤로</button>`)}
function mgDifficulty(mode){mgPage=mode;modal(`<img class="popup-mascot" src="${EMOTES[0]}"><h2 class="cloud-title">${mode==='solo'?'AI 난이도 선택':'온라인 판돈 선택'}</h2><p>보유금 ${won(mgWallet?.money??0)}</p><div class="options mg-difficulty">${BOTS.map((b,i)=>`<button class="bot ${selectedBot===i?'selected':''}" onclick="selectedBot=${i};mgDifficulty('${mode}')"><img src="art/difficulty31-${i}.webp" alt="">${b[0]}<small>점당 ${won(b[2])}</small><small>${won(b[3])} 이상</small></button>`).join('')}</div><div class="modal-actions"><button class="goldbtn green" onclick="mgStart('${mode}')" ${!mgWallet||mgWallet.money<BOTS[selectedBot][3]?'disabled':''}>${mode==='solo'?'대결 시작':'방 만들기'}</button><button class="goldbtn alt" onclick="${mode==='solo'?'mgTitle()':'mgOnline()'}">뒤로</button></div>`)}
function mgJoin(){mgPage='join';modal(`<img class="popup-mascot" src="${EMOTES[0]}"><h2 class="cloud-title">초대 코드 입장</h2><input id="mgCode" inputmode="numeric" maxlength="6" placeholder="6자리 방 코드" class="mg-code-input"><div class="modal-actions"><button class="goldbtn green" onclick="mgStart('join')">입장</button><button class="goldbtn alt" onclick="mgOnline()">뒤로</button></div>`)}
async function mgStart(mode){if(mgPending)return;unlock();mgPending=true;try{const code=$('mgCode')?.value?.trim();if(mode==='join'&&!/^\d{6}$/.test(code||''))throw Error('6자리 방 코드를 입력하세요.');const d=await mgFetch(mode,{name:mgName(),level:selectedBot,code});mgAuth=d;mgSaveAuth();mgLast=0;mgView=null;mgOverlay='';await mgApply(await mgFetch('state'));}catch(e){mgErr(e)}finally{mgPending=false;mgPollSoon()}}
function mgPollSoon(){clearTimeout(mgTimer);if(mgAuth)mgTimer=setTimeout(mgPoll,350)}
async function mgPoll(){
 if(!mgAuth)return;
 if(mgPending||mgPresenting||mgPolling)return mgPollSoon();
 mgPolling=(async()=>{try{await mgApply(await mgFetch('state'))}catch(e){mgErr(e);if(e.message.includes('만료')){mgReset();mgTitle()}}})();
 try{await mgPolling}finally{mgPolling=null;mgPollSoon()}
}
async function mgAction(action,extra={}){
 if(mgPending||mgPresenting||!mgAuth)return;
 mgPending=true;const auth=mgAuth;clearTimeout(mgTimer);
 if(action==='play'){
   const button=$('myHand').querySelector(`[data-id="${extra.id}"]`);
   if(button){mgOrigins.set(extra.id,pos(button.querySelector('img')||button));button.classList.add('mg-pressed')}
 }
 try{
   if(mgPolling)await mgPolling;
   if(mgAuth!==auth)return;
   await mgApply(await mgFetch(action,extra));
 }catch(e){mgErr(e);if(e.message.includes('만료')){mgReset();mgTitle()}}
 finally{mgPending=false;document.querySelectorAll('.mg-pressed').forEach(b=>b.classList.remove('mg-pressed'));mgPollSoon()}
}
function mgCard(id){return id>=0?CARDS[id]:{id,m:-1,t:'X',blank:true,src:art.back}}
function mgState(v){const me=v.me,other=1-me,pair=a=>[a[me],a[other]];selectedBot=v.level;roundCount=v.round||1;state={hand:[v.hand.map(mgCard),Array.from({length:v.otherCount},(_,i)=>({id:-10000-i,m:-1,t:'X',blank:true,src:art.back}))],floor:v.floor.map(mgCard),deck:Array(v.deckCount).fill(null),cap:pair(v.cap).map(cs=>cs.map(mgCard)),go:pair(v.go),lastGo:pair(v.lastGo),turn:v.turn===me?0:1,first:v.first===me?0:1,aiMoney:v.money[other],ended:v.phase==='over',winner:v.winner==null?null:v.winner===me?0:1,cupAsPi:new Set(v.cup?[32]:[]),mission:v.mission,missionDone:pair(v.missionDone),missionFirst:v.missionFirst==null?null:v.missionFirst===me?0:1,matches:pair(v.matches),shaken:pair(v.shaken),bombs:pair(v.bombs),drawMultiplier:v.drawMultiplier,chongtong:v.chongtong==null?null:v.chongtong===me?0:1,promotion:0};profile.money=v.money[me];}
function mgFind(id){return ['#floor','#myCap','#aiCap','#myHand'].map(sel=>document.querySelector(`${sel} [data-card="${id}"]`)).find(el=>el&&getComputedStyle(el).visibility!=='hidden')}
function mgFloorTarget(c){const pile=$('floor').querySelector(`[data-month="${c.m}"]`);return {pile,to:floorPos(c.m)}}
async function mgSlap(e,v){
 const c=mgCard(e.ids[0]),side=e.p===v.me?0:1;if(c.id<0)return;
 const target=mgFloorTarget(c);let source=null,from=null;
 if(e.source==='deck') {source=$('deck').querySelector('img');from=pos(source)}
 else if(side===0){source=$('myHand').querySelector(`[data-id="${c.id}"] img`);from=mgOrigins.get(c.id)||pos(source)}
 else {const hand=$('aiHand').querySelectorAll('img');source=hand[Math.min(e.hand_index??0,hand.length-1)];from=pos(source)}
 if(!from)from=e.source==='deck'?pos($('deck').querySelector('img')):handPos(side);
 if(source&&e.source!=='deck'){const parent=side===0?source.closest('button'):source;parent.style.visibility='hidden'}
 await flight(c.src,from||handPos(side),target.to,{duration:300,flip:e.source==='deck',land:()=>sfx('slap')});
 if(target.pile&&!target.pile.querySelector(`[data-card="${c.id}"]`))target.pile.insertAdjacentHTML('beforeend',cardHTML(c));
 mgOrigins.delete(c.id);
}
async function mgCollect(e,v){
 const side=e.p===v.me?0:1;
 await Promise.all((e.ids||[]).filter(id=>id>=0).map(async(id)=>{
   const c=mgCard(id),src=mgFind(id),type=id===32&&v.cup?'P':c.t,group=$(side?'aiCap':'myCap').querySelector(`[data-type="${type}"]`);
   const from=pos(src)||(e.source==='hand'?mgOrigins.get(id)||handPos(side):e.key==='bonus'?pos($('deck').querySelector('img')):floorPos(c.m))||handPos(side);
   if(src){if(src.closest('#myHand'))src.closest('button').style.visibility='hidden';else src.style.visibility='hidden'}
   await flight(c.src,from,capPos(side,type),{duration:270});
   if(src&&!src.closest('#myHand'))src.remove();
   if(group&&!group.querySelector(`[data-card="${id}"]`))group.insertAdjacentHTML('beforeend',cardHTML(c));
 }));sfx(e.key==='bonus'?'bonus':'collect');
}
async function mgEffects(v,prev){
 const events=v.events.filter(e=>e.seq>mgLast);if(!events.length)return;
 mgPresenting=true;
 try{for(const e of events){
   if(e.key==='deal'){sfx('shuffle');continue}
   if(e.key==='reaction'){showReaction(e.index);continue}
   if(e.key==='slap'){if(prev&&state&&prev.round_id===v.round_id)await mgSlap(e,v);else sfx('slap');continue}
   if(e.key==='collect'||e.key==='bonus'){if(prev&&state&&prev.round_id===v.round_id)await mgCollect(e,v);else sfx(e.key==='bonus'?'bonus':'collect');continue}
   if(e.key==='결과'){let key=e.p==null?'나가리':e.p===v.me?'승리':'패배';sfx(e.p==null?'draw':e.p===v.me?'win':'bad');await showEvent(key,'',700);if(v.money.some(m=>m===0)){sfx('allin');await showEvent('올인','',600)}continue}
   if(MG_SOUNDS[e.key]){sfx(MG_SOUNDS[e.key]);await showEvent(e.key,e.key==='미션 등장'?v.mission.name+' ×'+v.mission.mult:'',650)}
 }}finally{mgLast=Math.max(mgLast,...events.map(e=>e.seq));mgPresenting=false}
}
async function mgApply(v){const prev=mgView;mgView=v;mgProfile(v.profile);mgError='';if(v.phase==='closed'){mgReset();mgTitle();return}if(v.phase==='wait'){if(mgOverlay!=='wait'){mgOverlay='wait';modal(`<img class="popup-mascot" src="${EMOTES[0]}"><h2 class="cloud-title">친구를 기다리는 중</h2><p>초대 코드를 친구에게 알려주세요.</p><div class="mg-room-code">${mgAuth.code}</div><button class="goldbtn" onclick="navigator.clipboard?.writeText('${mgAuth.code}').then(()=>showToast('복사했어요')).catch(()=>{})">코드 복사</button><button class="goldbtn alt" onclick="mgLeave()">방 나가기</button>`)}return}
  if(v.phase==='pick'||v.phase==='reveal'){const tag=v.phase+':'+JSON.stringify(v.picks||v.reveal);if(mgOverlay===tag)return;mgOverlay=tag;let reveal=v.reveal;let cards=Array.from({length:5},(_,i)=>{const p=reveal?.picks.indexOf(i)??-1;let picked=v.picks?.includes(i);return `<div class="first-slot">${reveal?`<img class="${p>=0?'revealed':''} ${p===reveal.first?'winner-card':''}" src="${p>=0?CARDS[reveal.cards[p]].src:art.back}"><b>${p<0?'':p===v.me?'내 패':'상대 패'} ${p>=0?CARDS[reveal.cards[p]].m+'월':''}</b>`:`<button ${v.picked||picked?'disabled':''} onclick="mgAction('pick',{index:${i}})"><img src="${art.back}"></button>`}</div>`}).join('');modal(`<img class="popup-mascot" src="${EMOTES[0]}"><h2 class="cloud-title">${reveal?(reveal.first==null?'같은 월 · 다시 뽑기':reveal.first===v.me?'내가 선입니다!':'상대가 선입니다!'):'선 정하기'}</h2><p>${v.picked?'상대 선택을 기다리는 중':reveal?'잠시 후 자동 시작':'뒤집힌 패를 한 장 선택하세요.'}</p><div class="first-pick">${cards}</div>${reveal?'<div class="auto-track"><i></i></div>':'<button class="goldbtn alt" onclick="mgLeave()">나가기</button>'}`);if(reveal||v.picked)sfx('firstPick');return}
  const changed=!prev||prev.seq!==v.seq||prev.phase!==v.phase;const localChoice=v.phase==='choice'&&v.turn===v.me;const choiceTag=localChoice?'choice:'+v.seq:'';if(!changed)return;
  if(changed){if(!['settings','demo','emotes'].includes(mgOverlay))closeModal();busy=true;for(const b of $('myHand').querySelectorAll('button')){mgOrigins.set(+b.dataset.id,pos(b.querySelector('img')||b));b.disabled=true}if(!state||prev?.round_id!==v.round_id){mgOrigins.clear();mgState(v);render()}syncBgm();try{await mgEffects(v,prev)}catch(e){console.warn('카드 연출 오류',e);$('fx').replaceChildren()}}
  busy=v.phase!=='play'||v.turn!==v.me;mgState(v);render();note(v.phase==='over'?'대결 종료':v.turn===v.me?'내 차례 · 손패를 선택하세요':'상대 차례');
  if(v.phase==='over'){busy=false;mgResult(v);return}if(localChoice){busy=false;mgChoice(v);return}if(!['settings','demo','emotes'].includes(mgOverlay)){mgOverlay='';closeModal()}
}
function mgChoice(v){let q=v.pending;if(!q)return;mgOverlay='choice:'+v.seq;const submit=x=>`mgAction('choice',{value:${JSON.stringify(x)},seq:${v.seq}})`;let title={match:'어떤 패를 먹을까요?',cup:'국진 선택',bomb:'폭탄을 사용할까요?',shake:'흔들기',go:'고 또는 스톱을 선택하세요!',chongtong:'총통!'}[q.type];let choices=q.type==='match'?`<div class="choice-cards">${q.choices.map(id=>`<button onclick="${submit(id)}">${cardHTML(CARDS[id])}</button>`).join('')}</div>`:q.type==='go'?`<p>현재 점수 ${q.points}점</p><div class="go-stop"><button onclick="${submit(true)}"><img src="${NEWART['고']}" alt="고!"></button><button onclick="${submit(false)}"><img src="${NEWART['스톱']}" alt="스톱!"></button></div>`:`${q.cards?`<div class="choice-cards">${q.cards.map(id=>cardHTML(CARDS[id])).join('')}</div>`:q.type==='cup'?`<div class="choice-cards">${cardHTML(CARDS[32])}</div>`:''}<div class="modal-actions"><button class="goldbtn green" onclick="${submit(true)}">${{cup:'쌍피',bomb:'폭탄',shake:'흔들기',chongtong:'7점 승리'}[q.type]}</button><button class="goldbtn alt" onclick="${submit(false)}">${{cup:'열끗',bomb:'한 장 내기',shake:'그냥 치기',chongtong:'계속 진행'}[q.type]}</button></div>`;modal(`<img class="popup-mascot" src="${EMOTES[0]}"><h2 class="cloud-title">${title}</h2>${choices}`)}
function mgResult(v){const tag='result:'+v.seq;if(mgOverlay===tag)return;mgOverlay=tag;const r=v.result,win=v.winner===v.me,key=v.winner==null?'나가리':win?'승리':'패배',other=1-v.me;let can=!v.left&&v.money[v.me]>=v.minimum&&(v.ai?v.money[other]>0:v.money[other]>=v.minimum);modal(`<div class="result-shell"><img class="matgo-result-art" src="${NEWART[key]}" alt="${key}"><div class="balance ${!win&&r?'loss':''}"><b>${r?(win?'+':'−')+won(r.amount):'±0원'}</b></div>${r?`<div class="settle-grid"><div><span>정산 점수</span><b>${r.points}점</b></div><div><span>점당 금액</span><b>${won(v.stake)}</b></div><div><span>적용 배수</span><b>×${r.factor}</b></div></div><p>${r.forfeit?'기권 정산':mgEsc(r.details.join(' / ')||'기본 정산')}</p>`:'<p>무승부 · 자금 변동 없음</p>'}<p>내 자금 ${won(v.money[v.me])} · 상대 ${won(v.money[other])}</p><div class="modal-actions"><button class="goldbtn alt" onclick="mgLeave()">나가기</button>${can?`<button class="goldbtn next-round" ${v.ready?.includes(v.me)?'disabled':''} onclick="mgAction('rematch')">${v.ready?.includes(v.me)?'상대 준비 대기':'▶ 다음 판'}</button>`:''}</div></div>`)}
play=(side,id)=>{if(side===0&&state&&!busy)mgAction('play',{id,round_id:mgView.round_id})};nextRound=()=>mgAction('rematch');
async function mgLeave(){if(mgPending||mgPresenting)return;if(mgView&&['play','choice'].includes(mgView.phase)&&!confirm('진행 중인 판을 기권하고 나갈까요?'))return;mgPending=true;try{if(mgPolling)await mgPolling;if(mgAuth)await mgFetch('leave');mgReset();mgProfile(await mgFetch('profile'));mgTitle()}catch(e){mgErr(e);if(e.message.includes('만료')){mgReset();mgTitle()}}finally{mgPending=false;mgPollSoon()}}
async function mgRecharge(){if(mgPending)return;mgPending=true;try{mgProfile(await mgFetch('recharge'));mgTitle()}catch(e){mgErr(e)}finally{mgPending=false}}recharge=mgRecharge;
const mgOldSettings=showSettings;showSettings=function(fromLobby=false){if(!mgAuth)return mgOldSettings(true);if(mgPending||mgPresenting||mgView.phase!=='play')return;mgOverlay='settings';modal(`<img class="popup-mascot" src="${EMOTES[0]}"><h2 class="cloud-title">설정</h2><div class="settings">${[['bgm','배경음악'],['sound','효과음'],['hint','추천패 표시']].map(([k,t])=>`<label><input type="checkbox" ${opts[k]?'checked':''} onchange="toggleOpt('${k}',this.checked)"> ${t}</label>`).join('')}</div><div class="modal-actions">${[.5,1,1.5,2].map(v=>`<button class="goldbtn ${speed()===v?'green':'alt'}" onclick="changeSpeed(${v});showSettings()">${v}×</button>`).join('')}</div><button class="goldbtn" onclick="mgOverlay='';closeModal();render()">닫기</button>`)};
$('exit').onclick=()=>mgAuth?mgLeave():location.assign('./index.html?game=hub');$('leaveSide').onclick=()=>$('exit').click();$('settings').onclick=()=>showSettings(!mgAuth);$('effects').onclick=()=>{if(!mgAuth)demoPanel(true)};
$('emotes').onclick=()=>{if(!mgAuth||mgPending||mgPresenting||mgView.phase!=='play')return;mgOverlay='emotes';modal(`<h2>이모티콘</h2><div class="emote-grid">${EMOTES.map((e,i)=>`<button onclick="mgOverlay='';closeModal();mgAction('reaction',{index:${i}})"><img src="${e}" alt="${EMOTE_NAMES[i]}"></button>`).join('')}</div><button class="goldbtn" onclick="mgOverlay='';closeModal()">닫기</button>`)};
// Touch commits on pointer-up, before Safari's delayed synthetic click. Mouse/keyboard retain click.
let mgTap=null,mgLastTouch=null;
$('myHand').addEventListener('click',e=>{const b=e.target.closest('button.cardbtn');if(b&&mgLastTouch&&+b.dataset.id===mgLastTouch.id&&performance.now()-mgLastTouch.at<600&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation()}},true);
$('myHand').addEventListener('pointerdown',e=>{const b=e.target.closest('button.cardbtn');if(e.pointerType!=='touch'||!b||b.disabled||mgPending||mgPresenting)return;mgTap={id:+b.dataset.id,x:e.clientX,y:e.clientY,pointer:e.pointerId};mgOrigins.set(+b.dataset.id,pos(b.querySelector('img')||b));try{b.setPointerCapture(e.pointerId)}catch{}b.classList.add('mg-pressed')});
$('myHand').addEventListener('pointerup',e=>{const t=mgTap;mgTap=null;if(!t||t.pointer!==e.pointerId)return;if(Math.hypot(e.clientX-t.x,e.clientY-t.y)<18){e.preventDefault();mgLastTouch={id:t.id,at:performance.now()};play(0,t.id)}else document.querySelectorAll('.mg-pressed').forEach(b=>b.classList.remove('mg-pressed'))});
$('myHand').addEventListener('pointercancel',()=>{mgTap=null;if(!mgPending)document.querySelectorAll('.mg-pressed').forEach(b=>b.classList.remove('mg-pressed'))});
async function mgInit(){setSound();render();mgTitle();try{mgProfile(await mgFetch('profile'));let a=await mgFetch('resume');if(a?.code){mgAuth=a;mgSaveAuth();const resumed=await mgFetch('state');mgLast=resumed.seq;await mgApply(resumed);mgPollSoon()}else mgTitle()}catch(e){mgErr(e);mgTitle()}}mgInit();
