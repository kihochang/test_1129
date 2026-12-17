/* Matgo v3.9.12 — loaded immediately before mgInit by server.py. */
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
        /* Keep the original approved frame and all its contents untouched. */
        #overlay .fieldPeekButton3911 {
            display:none;position:absolute;left:50%;top:calc(50% + 320px);
            transform:translateX(-50%);z-index:4;box-sizing:border-box;
            height:46px;min-width:174px;padding:0 22px;
            background:linear-gradient(#fffcef,#f5deb2);
            border:2px solid #97501d;border-radius:22px;
            color:#6b391c;font-size:22px;font-weight:1000;
            box-shadow:inset 0 2px #fff8d9,0 3px #8e501f;
            white-space:nowrap;cursor:pointer;
        }
        #overlay.fieldModal3911 .fieldPeekButton3911 {display:block;}
        #overlay.fieldModal3911.fieldPeek3911 {
            background:none!important;backdrop-filter:none!important;
            -webkit-backdrop-filter:none!important;
        }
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
                duration:Math.max(300,180*speed()),
                rotate:(i%2?1:-1)*11,
                land:()=>sfx('slap')
            });
            if(pile&&!pile.querySelector(`[data-card="${c.id}"]`))
                pile.insertAdjacentHTML('beforeend',cardHTML(face));
            mgOrigins.delete(c.id);
            await wait((i===cards.length-1?75:35)*speed());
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
                ],{duration:Math.max(145,190/speed())});
                await a.finished.catch(()=>{});
            }catch{}
        }
        // Leave the blast visible before the collect event starts.
        await wait(100*speed());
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
    function positionPeek3912() {
        if(overlay.hidden||!overlay.classList.contains('fieldModal3911'))return;
        const bottom=panel.offsetTop+panel.offsetHeight;
        // Original panel is kept centered, with the control just beneath its frame.
        peek.style.left=(panel.offsetLeft+panel.offsetWidth/2)+'px';
        peek.style.top=Math.min(bottom+5,overlay.clientHeight-peek.offsetHeight-7)+'px';
    }
    if(typeof ResizeObserver==='function') {
        const observer=new ResizeObserver(positionPeek3912);
        observer.observe(overlay);observer.observe(panel);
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
            positionPeek3912();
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
    };
})();
