/* Matgo v3.9.11 — loaded immediately before mgInit by server.py. */
(() => {
    'use strict';

    const ui = document.createElement('style');
    ui.textContent = `
        #stage:not(.myTurn3911) #myHand .cardbtn:is(.bomb398,.shake398)::before,
        #stage:not(.myTurn3911) #myHand .group-label398 {
            display:none!important;animation:none!important;
        }
        #missionBox.failed3911 {
            border-color:#b54f43!important;
            box-shadow:inset 0 0 0 2px #b54f4366,0 3px 8px #35130f44!important;
        }
        #missionBox .missionFail3911 {
            display:inline-grid;place-items:center;flex:none;
            width:30px;height:30px;border-radius:50%;
            background:#a42d30;border:2px solid #ffc5b4;
            color:#fff0e4;font-size:26px;font-weight:1000;
            line-height:1;box-shadow:0 2px 5px #47151377;
        }
        #missionBox.failed3911 > small {
            color:#ad272d!important;font-weight:1000;
        }
        #overlay.fieldModal3911 {
            background:rgba(36,23,17,.08)!important;
            backdrop-filter:none!important;
            -webkit-backdrop-filter:none!important;
            padding-right:var(--sideGap,0px);
        }
        #overlay.fieldModal3911 #panel.ui398 {
            width:700px!important;max-width:90%!important;
            height:auto!important;max-height:calc(100% - 94px)!important;
            padding:23px 28px 19px!important;gap:7px;
            justify-content:flex-start;overflow:auto!important;
            border:3px solid #aa773b!important;border-radius:26px!important;
            background:linear-gradient(145deg,#fff8e7,#f4d8a5)!important;
            box-shadow:inset 0 0 0 3px #fff7df,0 8px 22px #38231066!important;
        }
        #overlay.fieldModal3911 #panel.ui398.result-panel {width:810px!important;}
        #overlay.fieldModal3911 #panel.ui398 h2,
        #overlay.fieldModal3911 #panel.ui398 .cloud-title {
            font-size:33px;margin:0 auto 5px!important;
        }
        #overlay.fieldModal3911 #panel.ui398 p {
            font-size:21px;line-height:1.2;margin:2px 0;
        }
        #overlay.fieldModal3911 #panel.ui398 .goldbtn {
            min-width:135px;min-height:51px;padding:6px 15px;
            font-size:23px;border-radius:17px;
        }
        #overlay.fieldModal3911 #panel.ui398 .modal-actions {
            margin:8px auto!important;gap:12px!important;flex-wrap:wrap;
        }
        #overlay.fieldModal3911 #panel.ui398 .choice-cards {
            margin:5px auto!important;gap:10px;
        }
        #overlay.fieldModal3911 #panel.ui398 .choice-cards img {
            height:119px;width:79px;
        }
        #overlay.fieldModal3911 #panel.ui398 .choice-cards button img {
            height:135px;width:90px;
        }
        #overlay.fieldModal3911 #panel.ui398 .settings398 label {
            font-size:22px;padding:5px 15px;
        }
        #overlay.fieldModal3911 #panel.ui398 .emote-grid img {
            width:62px;height:62px;
        }
        #overlay.fieldModal3911 #panel.ui398 .result-shell .res-art398 {
            height:110px;
        }
        #overlay.fieldModal3911 #panel.ui398 .result-shell .settle-grid div {
            font-size:19px;padding:4px;
        }
        #overlay.fieldModal3911 .popupScores3911 {
            display:flex;justify-content:center;gap:12px;flex-wrap:wrap;
            margin:0 0 6px;padding:6px 14px;border-radius:15px;
            color:#71451f;background:#fffaf0;
            border:1px solid #d6b678;font-size:19px;font-weight:900;
        }
        #overlay.fieldModal3911 .popupScores3911 b {font-size:22px;color:#58371e;}
        #overlay .fieldPeekButton3911 {
            display:none;position:absolute;top:16px;
            left:calc((100% - var(--sideGap,0px)) / 2);
            transform:translateX(-50%);z-index:4;
            background:linear-gradient(#fff4cf,#efca88);
            border:2px solid #98612e;border-radius:20px;
            padding:9px 22px;color:#67401e;font-weight:1000;
            font-size:23px;box-shadow:0 4px 8px #34231166;
        }
        #overlay.fieldModal3911 .fieldPeekButton3911 {display:block;}
        #overlay.fieldModal3911.fieldPeek3911 {background:none!important;}
        #overlay.fieldModal3911.fieldPeek3911 #panel {
            visibility:hidden!important;pointer-events:none!important;
        }
    `;
    document.head.append(ui);

    // Retain the server's event order, but allow every card to land visibly.
    bombFlight3930 = async function(e,v) {
        const cards=groupSources3930(e,v);
        if(!cards.length)return;
        const {pile,to}=mgFloorTarget(mgCard(cards[0].id));
        for(const [i,c] of cards.entries()) {
            if(c.source)c.source.style.visibility='hidden';
            const face=mgCard(c.id);
            const dest={...to,x:to.x+(i-(cards.length-1)/2)*11,y:to.y-3*i};
            // A high speed setting must still leave enough time to see each card.
            await flight(face.src,c.from,dest,{
                duration:Math.max(540,420*speed()),
                rotate:(i%2?1:-1)*11,
                land:()=>sfx('slap')
            });
            if(pile&&!pile.querySelector(`[data-card="${c.id}"]`))
                pile.insertAdjacentHTML('beforeend',cardHTML(face));
            mgOrigins.delete(c.id);
            await wait(Math.max(i===cards.length-1?220:150,130*speed()));
        }
        sfx('bomb');
        impact('폭탄!',to);
        burst3910(skinFx3910,to.x+to.w/2,to.y+to.h/2,{tier:4,color:'#ff5940',glyph:'✦'});
        const floor=$('floor');
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&floor.animate) {
            try {
                const a=floor.animate([
                    {transform:'translateX(0)'},{transform:'translateX(5px)'},
                    {transform:'translateX(-4px)'},{transform:'translateX(2px)'},
                    {transform:'translateX(0)'}
                ],{duration:Math.max(220,340/speed())});
                await a.finished.catch(()=>{});
            }catch{}
        }
        // Leave the blast visible before the collect event starts.
        await wait(Math.max(160,100*speed()));
    };

    // A captured ordinary ribbon, animal or bright card cannot be stolen back.
    // Pi cards can move between players, so their temporary loss isn't a final failure.
    function missionFailed3911(s,side=0) {
        if(!s?.mission)return false;
        const m=s.mission,[n,total]=missionProgress(side);
        const done=total>0&&n>=total;
        if(done)return false;
        if(s.ended)return true;
        if(!['combo','cards','card','first'].includes(m.type))return false;
        if(m.type==='first'&&s.missionFirst!=null&&s.missionFirst!==side)return true;
        const own=new Set(s.cap[side].map(c=>c.id));
        const other=s.cap[1-side];
        return other.some(c=>!own.has(c.id)&&missionTarget(c)&&cardType(c)!=='P');
    }

    const oldMission3911=renderMission;
    renderMission=function() {
        oldMission3911();
        const box=$('missionBox'),failed=missionFailed3911(state);
        box.classList.toggle('failed3911',failed);
        if(!failed)return;
        const head=box.querySelector('.mission-head');
        if(head){
            const mark=document.createElement('span');
            mark.className='missionFail3911';mark.textContent='×';
            mark.setAttribute('aria-label','미션 실패');
            head.append(mark);
        }
        const status=box.querySelector('small');
        if(status)status.textContent='미션 달성 불가';
    };

    // Keep the overlay active while hiding the popup: background play remains locked.
    const overlay=$('overlay'),panel=$('panel');
    const peek=document.createElement('button');
    peek.type='button';peek.className='fieldPeekButton3911';
    peek.textContent='필드 보기';
    peek.setAttribute('aria-pressed','false');
    overlay.append(peek);
    function setPeek3911(on) {
        overlay.classList.toggle('fieldPeek3911',on);
        peek.textContent=on?'선택 화면으로 돌아가기':'필드 보기';
        peek.setAttribute('aria-pressed',String(on));
        panel.inert=on;
        if(on)panel.setAttribute('aria-hidden','true');
        else panel.removeAttribute('aria-hidden');
    }
    peek.onclick=()=>setPeek3911(!overlay.classList.contains('fieldPeek3911'));
    function popupScores3911() {
        if(!state||!overlay.classList.contains('fieldModal3911')||overlay.hidden)return;
        const scores=panel.querySelector('.popupScores3911');
        if(!scores)return;
        scores.innerHTML=`<span>상대 <b>${score(state.cap[1],state.go[1]).total}점</b></span><span>나 <b>${score(state.cap[0],state.go[0]).total}점</b></span>`;
    }
    const oldModal3911=modal;
    modal=function(html) {
        // Lobby, room entry, and pre-game pick screens retain their original layout.
        const playing=!!state&&(!mgView||['play','choice','over'].includes(mgView.phase))
            &&!['title','wait','online','difficulty','join'].includes(mgOverlay)
            &&!html.includes('class="mg-title"');
        setPeek3911(false);
        overlay.classList.toggle('fieldModal3911',playing);
        oldModal3911(html);
        if(playing){
            const scores=document.createElement('div');scores.className='popupScores3911';
            panel.prepend(scores);
            popupScores3911();
        }else{
            const charge=[...panel.querySelectorAll('.mg-footer button')].find(b=>b.textContent.startsWith('무료 충전'));
            if(charge)charge.textContent=charge.textContent.replace('무료 충전','무료 충전 3만');
        }
    };
    const oldClose3911=closeModal;
    closeModal=function() {
        setPeek3911(false);
        overlay.classList.remove('fieldModal3911');
        oldClose3911();
    };
    const oldRender3911=render;
    render=function() {
        const active=!!state&&!busy&&!state.ended&&state.turn===0
            &&(!mgView||mgView.phase==='play');
        stage.classList.toggle('myTurn3911',active);
        oldRender3911();
        if(!active)for(const b of $('myHand').querySelectorAll('.bomb398,.shake398')){
            b.classList.remove('bomb398','shake398');
            b.querySelector('.group-label398')?.remove();
        }
        popupScores3911();
    };
})();
