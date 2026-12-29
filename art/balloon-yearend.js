(() => {
  'use strict';
  const root = 'art/balloon-yearend/';
  const levels = [['easy','쉬움'],['normal','보통'],['hard','어려움'],['expert','전문가'],['master','마스터']];
  let state = null, clock = 0, sampled = 0, ready = false, dismissed = false, pending = false, changing = false, lastRound = '', lastFetch = 0, theme = 'purin';
  const $ = id => document.getElementById(id);
  const active = () => !!state?.active && state.deadline > clock + performance.now() - sampled;
  const remaining = () => Math.max(0, state.deadline - clock - performance.now() + sampled);
  const request = (action, extra = {}) => rankRequest31('yearend_' + action, extra);
  const image = (file, cls = '', alt = '') => '<img class="' + cls + '" src="' + root + file + '" alt="' + alt + '">';
  const cards = () => levels.map((_,i) => image('card-'+i+'.webp')).join('');
  const wins = () => state?.wins?.length || 0;
  function setState(v) {
    state = v; clock = v.server_now; sampled = performance.now();
    pending = true; syncTheme(); refreshUI();
  }
  async function refresh() {
    if (!ready || changing || Date.now()-lastFetch < 800) return;
    lastFetch = Date.now();
    try { const v = await request('status'); if (!changing) setState(v); } catch(e) { console.warn('Year-end status',e); }
  }
  function syncTheme() {
    if (!pending || busy || presenting || window.visualLocked367?.() || document.querySelector('.yearend-fx')) return;
    pending = false;
    theme = state?.owned && state.theme === 'rilakkuma' ? 'rilakkuma' : 'purin';
    document.body.classList.toggle('yearend-bear',theme === 'rilakkuma');
  }
  function close() { $('yearendOverlay')?.remove(); }
  function dialog(markup, reward = false) {
    close();
    const el = document.createElement('div'); el.id = 'yearendOverlay'; el.className = 'yearend-shade';
    el.innerHTML = '<section role="dialog" aria-modal="true" aria-label="리락쿠마 한정 이벤트" class="yearend-popup '+(reward?'yearend-reward':'')+'"><button type="button" class="yearend-close" aria-label="닫기">×</button>'+markup+'</section>';
    const closeButton = el.querySelector('.yearend-close');
    closeButton.onclick = () => { dismissed = true; close(); };
    if (!reward) {
      const header = el.querySelector('.yearend-header');
      const frame = document.createElement('div');
      frame.className = 'yearend-mission-header';
      header.replaceWith(frame);
      frame.append(header, closeButton);
      closeButton.classList.add('yearend-art-close');
    }
    document.body.append(el); return el;
  }
  function stamps() {
    return levels.map(([key,label]) => {
      const done = state.wins.includes(key);
      return '<div class="yearend-stamp '+(done?'done':'')+'" aria-label="'+label+' '+(done?'달성':'미달성')+'">'+(done?image('paw.webp','','달성'):'<span class="yearend-empty">○</span>')+'<span>'+label+'</span></div>';
    }).join('');
  }
  function openMission() {
    if (!active() || state.complete) return;
    const el = dialog(image('mission-header.webp','yearend-header','곰돌이의 하늘 여행')+
      '<div class="yearend-timer">마감까지 <strong id="yearendDigits"></strong></div><div class="yearend-label">리락쿠마 카드 스킨 + 전용 이펙트</div><div class="yearend-box"><div class="yearend-top"><b>모든 AI 난이도 1승</b><span>12월 31일</span></div><p>쉬움부터 마스터까지 각각 한 번씩 승리하세요.</p><div class="yearend-stamps" id="yearendStamps">'+stamps()+'</div><div class="yearend-track"><i id="yearendFill" style="width:'+wins()*20+'%"></i></div><div class="yearend-top"><span>진행 중</span><span id="yearendCount">'+wins()+' / 5승</span></div></div><div class="yearend-actions"><button id="yearendPlay">벌룬컵 도전하기</button><button class="secondary" id="yearendPreview">보상 미리보기</button></div><small>12월 31일 23:59:59까지 (한국 시간)</small>');
    el.dataset.kind = 'mission';
    el.querySelector('#yearendPlay').onclick = () => { dismissed = true; close(); if (!auth && pgPage30 !== 'lobby') location.href='./balloon-cup.html'; };
    el.querySelector('#yearendPreview').onclick = () => showReward(false);
    tick();
  }
  function showReward(claimed) {
    const el = dialog(image('reward-header.webp','yearend-header','리락쿠마 한정 테마')+
      '<h2>'+(claimed?'선물이 도착했어요!':'한정 스킨 미리보기')+'</h2><p>'+(claimed?'리락쿠마 카드 스킨과 전용 이펙트를 획득했어요.':'모든 AI 난이도에 한 번씩 승리하면 획득할 수 있어요.')+'</p><div class="yearend-cards">'+cards()+'</div><div class="yearend-path">언제든 원하는 테마로 바꿀 수 있어요.<b>설정 › 카드 테마 › 리락쿠마</b><small>획득한 스킨은 이벤트가 끝나도 사용할 수 있어요.</small></div><div class="yearend-actions '+(claimed?'two':'')+'"><button id="yearendRewardAction">'+(claimed?'테마 설정하기':'돌아가기')+'</button>'+(claimed?'<button class="secondary" id="yearendLater">나중에 할게요</button>':'')+'</div>',true);
    el.dataset.kind = claimed?'reward':'preview';
    el.querySelector('#yearendRewardAction').onclick = () => { close(); if(claimed) showSettings8(); else openMission(); };
    if(claimed) el.querySelector('#yearendLater').onclick = close;
  }
  async function claim() {
    if (!state?.claimable || changing || auth || pgPage30 !== 'lobby') return;
    changing = true;
    try { const v = await request('claim'); setState(v); if(v.owned) showReward(true); }
    catch(e) { alert('보상 수령 실패. 다시 시도해 주세요.'); }
    finally { changing = false; }
  }
  function refreshUI() {
    if (!ready || !state) return;
    const on = active(), home = !auth && (pgPage30==='home'||pgPage30==='hub') && !document.getElementById('dv340') && !document.getElementById('pudding353');
    const lobby = !auth && pgPage30==='lobby';
    if ((!on || state.complete) && ['mission','preview'].includes($('yearendOverlay')?.dataset.kind)) close();
    if ($('yearendStamps')) { $('yearendStamps').innerHTML = stamps(); $('yearendFill').style.width = wins()*20+'%'; $('yearendCount').textContent = wins()+' / 5승'; }
    const homeTarget = document.querySelector('.approvedHome367') || document.querySelector('.pgHub384');
    if (home && on && !state.complete && homeTarget) {
      if (!$('yearendChip')) {
        const b = document.createElement('button'); b.id='yearendChip'; b.className='yearend-chip';
        b.innerHTML=image('paw.webp')+'<span>한정 이벤트 <small></small></span>'; b.onclick=openMission; homeTarget.append(b);
      }
      $('yearendChip').querySelector('small').textContent=wins()+' / 5승';
      if (!dismissed && !$('yearendOverlay')) { dismissed=true; openMission(); }
    } else $('yearendChip')?.remove();
    const lobbyTarget = document.querySelector('.lobby30');
    if (lobby && lobbyTarget && !state.owned && (on || state.claimable)) {
      if (!$('yearendLobby')) {
        const el=document.createElement('div'); el.id='yearendLobby'; el.className='yearend-lobby';
        el.innerHTML=image('face.webp')+'<span><b>리락쿠마 한정 이벤트</b><small></small></span><button></button>';
        const anchor=lobbyTarget.querySelector('.rankPanel31') || lobbyTarget.querySelector('.pgmode'); lobbyTarget.insertBefore(el,anchor);
      }
      const el=$('yearendLobby'); el.querySelector('small').textContent=wins()+' / 5승';
      const b=el.querySelector('button'); b.textContent=state.claimable?'한정 보상 받기':'미션 확인'; b.onclick=state.claimable?claim:openMission;
    } else $('yearendLobby')?.remove();
  }
  function tick() {
    if (!state) return;
    if ($('yearendDigits')) {
      const sec=Math.ceil(remaining()/1000), pad=x=>String(x).padStart(2,'0');
      $('yearendDigits').textContent=Math.floor(sec/86400)+'일 '+pad(Math.floor(sec/3600)%24)+':'+pad(Math.floor(sec/60)%60)+':'+pad(sec%60);
    }
    if (state.active && !active()) { state.active=false; refreshUI(); refresh(); }
    syncTheme();
  }
  function addSettings() {
    const section=$('modal8')?.querySelector('.settings325');
    if (!section || !ready || !state?.owned || section.querySelector('.yearend-settings')) return;
    const row=document.createElement('div'); row.className='yearend-settings';
    row.innerHTML='<b>카드 테마</b><div><button data-theme="purin">폼폼푸린</button><button data-theme="rilakkuma">리락쿠마</button></div><small>진행 중인 카드 연출이 끝난 뒤 변경됩니다.</small>';
    const paint=()=>row.querySelectorAll('button').forEach(b=>{b.classList.toggle('selected',b.dataset.theme===state.theme);b.disabled=changing;});
    row.querySelectorAll('button').forEach(b=>b.onclick=async()=>{
      if(changing)return; changing=true; paint();
      try {setState(await request('theme',{theme:b.dataset.theme}));} catch(e){alert('테마 저장에 실패했어요.');} finally{changing=false;paint();}
    });
    section.insertBefore(row,section.querySelector('footer')||null);paint();
  }
  let soundBuffers=null;
  async function playSound(kind) {
    if (muted || !sfxContext350 || sfxContext350.state!=='running') return;
    try {
      if(!soundBuffers) soundBuffers=Promise.all(['select','paw','peek'].map(async k=>[k,await sfxContext350.decodeAudioData(await (await fetch(root+k+'.wav')).arrayBuffer())])).then(Object.fromEntries).catch(e=>{soundBuffers=null;throw e;});
      const b=await soundBuffers;if(muted||theme!=='rilakkuma')return;
      const play=(k,delay,vol)=>{const s=sfxContext350.createBufferSource(),gain=sfxContext350.createGain();s.buffer=b[k];gain.gain.value=vol;s.connect(gain);gain.connect(sfxGain350);s.onended=()=>{s.disconnect();gain.disconnect();};s.start(sfxContext350.currentTime+delay);};
      if(kind==='select')play('select',0,.35);else{play('paw',0,.28);play('paw',.165,.28);play('peek',.39,.34);}
    }catch(e){console.warn('Year-end sound',e);}
  }
  function pop(file,x,y,size,delay=0,duration=740) {
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const im=new Image();im.src=root+file;im.alt='';im.className='yearend-fx';
    Object.assign(im.style,{left:Math.max(1,Math.min(innerWidth-size-1,x-size/2))+'px',top:Math.max(1,Math.min(innerHeight-size-1,y-size/2))+'px',width:size+'px',height:size+'px'});
    document.body.append(im);
    im.animate([{opacity:0,transform:'translateY(12px) scale(.65)'},{opacity:1,transform:'translateY(-3px) scale(1.1)',offset:.25},{opacity:1,transform:'translateY(0) scale(1)',offset:.65},{opacity:0,transform:'translateY(9px) scale(.85)'}],{duration,delay,fill:'both',easing:'ease-out'});
    setTimeout(()=>im.remove(),duration+delay+50);
  }
  const oldRender=render;
  render=function(...args){const v=oldRender.apply(this,args);if(ready){refreshUI();if(g?.phase==='over'&&g.round_id!==lastRound){lastRound=g.round_id;refresh();}else if(!auth&&Date.now()-lastFetch>10000)refresh();}return v;};
  const oldSettings=showSettings8;
  showSettings8=function(...args){const v=oldSettings.apply(this,args);addSettings();return v;};
  const oldPick=pick;
  pick=function(i){const before=sel,v=oldPick.call(this,i);if(theme==='rilakkuma'&&sel===i&&before!==sel){const r=document.querySelectorAll('.hand8 .ball')[i]?.getBoundingClientRect();if(r){playSound('select');pop('face.webp',r.left+r.width/2,r.top-12,56);}}return v;};
  const oldEffects=effects;
  effects=function(old,v){const result=oldEffects.call(this,old,v);if(theme==='rilakkuma'&&old&&v.seq>=old.seq){for(const e of (v.events||[]).filter(e=>e.id>old.seq&&e.kind==='play'&&e.actor===v.me)){const side=document.querySelector('[data-tile="'+e.tile+'"] [data-side="'+e.side+'"]');const minis=side?.querySelectorAll('.mini:not(.empty8)');const r=(minis?.[minis.length-1]||side)?.getBoundingClientRect();if(r){const x=r.left+r.width/2,y=r.top+r.height/2;playSound('place');pop('paw.webp',x-5,y+4,30);pop('paw.webp',x+5,y-10,34,165);pop('face.webp',x,y-15,50,380,690);}}}return result;};
  // Do not advertise rewards until the exact approved asset pack is installed.
  fetch(root+'manifest.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('assets unavailable');return r.json();}).then(m=>{
    if(m.version!==1)throw Error('asset version');return Promise.all(m.assets.map(f=>fetch(root+f,{method:'HEAD'}).then(r=>{if(!r.ok)throw Error(f);})));
  }).then(()=>{ready=true;refresh();setInterval(tick,250);setInterval(refresh,15000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});}).catch(e=>console.warn('Year-end event disabled:',e.message));
})();
