/* Matgo v3.9.25 — loaded immediately before mgInit by server.py. */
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
    ui.textContent += `
    #missionBox.failed3911 {isolation:isolate;}
    #missionBox.failed3911 > * {opacity:.48;}
    #missionBox .missionFail3911 {display:none;}
    #missionBox.failed3911::after {content:'';position:absolute;inset:5px;z-index:5;pointer-events:none;background:linear-gradient(to top right,transparent 47%,#ff3f48 48%,#ff3f48 52%,transparent 53%),linear-gradient(to bottom right,transparent 47%,#ff3f48 48%,#ff3f48 52%,transparent 53%);filter:drop-shadow(0 1px 1px #ffd0bb);}
    .bonusGlow3913 {filter:drop-shadow(0 0 12px #ffdb66);}
    .bonusText3913 {position:absolute;z-index:10;color:#ffe58d;font-size:32px;font-weight:1000;text-shadow:0 2px 3px #633615;pointer-events:none;white-space:nowrap;}
     .landing-effects {position:absolute;inset:0;z-index:13;pointer-events:none;overflow:hidden;}
    .impactPulse3918 {position:absolute;pointer-events:none;border:4px solid #ffd27a;border-radius:50%;box-shadow:0 0 12px #ff794b;}
    `;
    ui.textContent += `
    #stage .achievement3919 {justify-content:center;gap:0;}
    #stage .achievement3919 .achievementMascot3919 {width:100%;height:70%;object-fit:contain;}
    #stage .achievementCards3919 {display:flex;justify-content:center;align-items:center;gap:3px;height:28%;width:100%;}
    #stage .achievementCards3919 img {width:17%;height:100%;object-fit:contain;filter:drop-shadow(0 2px 2px #392018);}
    #stage .goExtra3919 .goFace3919 {height:65%;width:100%;overflow:hidden;}
    #stage .goExtra3919 .goFace3919 img {width:100%;height:150%;object-fit:contain;object-position:top;}
    #stage .goExtra3919 strong {font-size:52px;color:#ffe17c;-webkit-text-stroke:2px #673516;text-shadow:0 3px 4px #42220e;}
    #stage .group .gname.countBlocked3919 {color:#ff9c91;position:absolute;}
    #stage .group .gname.countBlocked3919::after {content:'×';position:absolute;inset:-4px;display:grid;place-items:center;color:#ff3e48;font-size:30px;font-weight:1000;text-shadow:0 1px 2px #fff0d9;pointer-events:none;}
    `;
    document.head.append(ui);

    const baseFlight = flight;
    flight = async function(src, from, to, options = {}) {
        if (!options.flip || !from?.w || !from.h || !to) {
            return baseFlight(src, from, to, options);
        }

        // Open the card above the deck before moving it to the floor.
        const reveal = document.createElement('div');
        if (!reveal.animate) return baseFlight(src, from, to, options);
        reveal.className = 'fly';
        Object.assign(reveal.style, {
            left:from.x+'px', top:from.y+'px', width:from.w+'px', height:from.h+'px'
        });
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const faces = document.createElement('div');
        faces.style.cssText = 'position:absolute;inset:0;transform-style:preserve-3d';
        for (const [index, image] of [art.back, src].entries()) {
            if (reduced && index === 0) continue;
            const face = document.createElement('img');
            face.src = image;
            face.alt = '';
            face.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;backface-visibility:hidden;-webkit-backface-visibility:hidden';
            if (!reduced && index === 1) face.style.transform = 'rotateY(180deg)';
            faces.append(face);
        }
        reveal.append(faces);
        $('fx').append(reveal);

        const duration = reduced ? 140 : Math.max(234, 333 / speed());
        const opened = 'perspective(450px) rotateY(180deg)';
        const frames = reduced ? [{opacity:1},{opacity:1}] : [
            {transform:'perspective(450px) rotateY(0deg)'},
            {offset:.42,transform:'perspective(450px) translateY(-12px) rotateY(90deg)'},
            {offset:.74,transform:'perspective(450px) translateY(-12px) rotateY(180deg)'},
            {offset:.9,transform:opened},
            {transform:opened}
        ];
        let played = false;
        const flipSound = () => {
            if (played) return;
            played = true;
            sfx('flip');
        };
        const timer = setTimeout(flipSound, reduced ? 0 : duration*.42);
        try {
            await animateEvent399(faces, frames, {duration, fill:'both'});
        } finally {
            clearTimeout(timer);
            reveal.remove();
        }
        flipSound();
        return baseFlight(src, from, to, {...options, flip:false});
    };

    function stageLanding(card, pile, fallback) {
        if (!pile) return {to:fallback, reveal:()=>{}};
        const existing = pile.querySelector(`[data-card="${card.id}"]`);
        if (existing) return {to:pos(existing) || fallback, reveal:()=>{}};
        pile.insertAdjacentHTML('beforeend', cardHTML(card));
        const face = pile.lastElementChild;
        face.style.visibility = 'hidden';
        const rect = pos(face);
        const w = face.offsetWidth, h = face.offsetHeight;
        const to = rect && w && h
            ? {x:rect.x+(rect.w-w)/2, y:rect.y+(rect.h-h)/2, w, h}
            : fallback;
        const transform = getComputedStyle(face).transform;
        const matrix = transform === 'none' ? null : new DOMMatrixReadOnly(transform);
        const angle = matrix ? Math.atan2(matrix.b, matrix.a)*180/Math.PI : 0;
        return {to, angle, reveal:()=>{face.style.visibility = ''}};
    }

    async function flyIntoPile(src, from, landing, duration, rotate, onLand, heavy = false) {
        if (!from?.w || !from.h) {
            landing.reveal();
            onLand();
            return;
        }
        const {to, angle = 0} = landing;
        const card = document.createElement('img');
        card.className = 'fly';
        card.src = src;
        card.alt = '';
        Object.assign(card.style, {
            left:from.x+'px', top:from.y+'px', width:from.w+'px', height:from.h+'px'
        });
        $('fx').append(card);
        const dx = to.x+to.w/2-from.x-from.w/2, dy = to.y+to.h/2-from.y-from.h/2;
        const destination = `translate(${dx}px,${dy}px) rotate(${angle}deg) scale(${to.w/from.w},${to.h/from.h})`;
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const frames = [{transform:'translate(0,0) rotate(0deg) scale(1)'}];
        if (!reduced) frames.push({
            offset:.42,
            transform:`translate(${dx*.30}px,${dy*.30-(heavy?38:24)}px) rotate(${rotate}deg) scale(${heavy?1.13:1.06})`, easing:'cubic-bezier(.55,.02,.85,.45)'
        });
        frames.push({transform:destination});
        try {
            await animateEvent399(card, frames, {
                duration:duration/speed(), easing:'linear', fill:'both'
            });
        } finally {
            landing.reveal();
        }
        onLand();
    }

    const landingEffects = document.createElement('div');
    landingEffects.className = 'landing-effects';
    $('fx').after(landingEffects);
    const baseReset = mgReset;
    mgReset = function() {
        landingEffects.replaceChildren();
        return baseReset();
    };

    function playImpact(key, to, sub, duration, sound, actor) {
        sfx(sound);
        if(window.matgoCostumeLive3925?.(key,sub,duration,actor,landingEffects))return;
        const hit = impact(key === '폭탄' ? '폭탄!' : '뻑!', to);
        hit.querySelector('.impact-badge')?.remove();
        landingEffects.append(hit);
        const fx = $('fx'), previous = fx.lastElementChild;
        void baseShowEvent(key, sub, duration);
        const node = fx.lastElementChild;
        if (node !== previous && node?.classList.contains('event5')) landingEffects.append(node);
    }

    function landingPulse(to, bomb) {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const pulse=document.createElement('i');pulse.className='impactPulse3918';
        Object.assign(pulse.style,{left:(to.x+to.w/2-32)+'px',top:(to.y+to.h/2-19)+'px',width:'64px',height:'38px',borderColor:bomb?'#ffb34e':'#bd8855',boxShadow:bomb?'0 0 15px #ff794b':'none'});
        landingEffects.append(pulse);
        void animateEvent399(pulse,[{opacity:.9,transform:'scale(.45)'},{opacity:0,transform:`scale(${bomb?2.5:1.65})`}],{duration:(bomb?330:260)/speed(),easing:'ease-out',fill:'both'});
    }
    function pileRecoil(pile,bomb) {
        if(!pile?.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
        for(const face of pile.querySelectorAll('img')) {
            face.animate([{scale:'1',translate:'0 0'},{offset:.20,scale:bomb?'1.06 .91':'1.10 .80',translate:bomb?'3px 2px':'0 3px'},{offset:.48,scale:'1.02 1.04',translate:bomb?'-2px 0':'0 -1px'},{scale:'1',translate:'0 0'}],{duration:(bomb?190:280)/speed(),easing:'ease-out'});
        }
    }
    let shownBomb = null, bombCapture = null;
    bombFlight3930 = async function(e, v) {
        const cards = groupSources3930(e, v);
        if (!cards.length) return;
        const {pile,to} = mgFloorTarget(mgCard(cards[0].id));
        const landings = cards.map(c => stageLanding(mgCard(c.id), pile, to));
        await Promise.all(cards.map(async (c, i) => {
            if (i) await wait(i*95);
            if (c.source) c.source.style.visibility = 'hidden';
            const landing = landings[i];
            const last=i===cards.length-1;
            await flyIntoPile(mgCard(c.id).src, c.from, landing, last?245:205, i%2 ? 8 : -8, () => {
                if (i === cards.length-1) {
                    playImpact('폭탄', landing.to, '', 570, 'bomb',e.p);
                    landingPulse(landing.to,true);
                    pileRecoil(pile,true);
                    bombCapture={player:e.p,round:v.round_id,ids:new Set(cards.map(c=>c.id))};
                    shownBomb = {round:v.round_id, player:e.p};
                } else {sfx('slap');landingPulse(landing.to,false);}
            },last);
            mgOrigins.delete(c.id);
        }));
        await wait(150);
    };

    const baseEffects = mgEffects, baseSlap = mgSlap, baseShowEvent = showEvent;
    const ppukSounds = {'뻑':'ppuk', '첫뻑':'firstPpuk3920', '2연뻑':'secondPpuk3920', '3연뻑':'thirdPpuk3920'};
    let ppukLandings = null, handledBomb = null;
    mgEffects = async function(v, prev) {
        if (shownBomb && shownBomb.round !== v.round_id) shownBomb = null;
        if (prev?.round_id !== v.round_id) landingEffects.replaceChildren();
        if (!prev || !state || prev.round_id !== v.round_id) return baseEffects(v, prev);
        const events = v.events.filter(e => e.seq > mgLast);
        ppukLandings = new Map();
        handledBomb = new Set(events.filter(e => e.key === '폭탄' && e.flight).map(e => e.p));
        const moved = new Set();
        let deckSlap = null;
        for (const e of events) {
            if (['slap','bombFlight','bonus'].includes(e.key)) deckSlap = null;
            if (e.key === 'slap' && e.source === 'deck') deckSlap = e;
            if (deckSlap?.p === e.p && Object.hasOwn(ppukSounds, e.key)) {
                ppukLandings.set(deckSlap.seq, e);
                moved.add(e.seq);
                deckSlap = null;
            }
        }
        try {
            await baseEffects({...v, events:events.filter(e => !moved.has(e.seq))}, prev);
            if (moved.size) mgLast = Math.max(mgLast, ...moved);
        } finally {
            ppukLandings = null;
            handledBomb = null;
            bombCapture = null;
        }
    };
    showEvent = function(key, sub, duration) {
        if (key === '폭탄' && duration === 500 && shownBomb && handledBomb?.has(shownBomb.player)) {
            shownBomb = null;
            return Promise.resolve();
        }
        landingEffects.querySelectorAll('.event5').forEach(node => node.remove());
        const actor=window.matgoCostumeActor3925;
        if(actor&&(actor.key===key||actor.key==='결과'&&['승리','패배','나가리'].includes(key))){
            const player=actor.key==='결과'?mgView?.me:actor.p;
            const custom=window.matgoCostumeLive3925?.(key,sub||(player!==mgView?.me?'상대':''),duration,player);
            if(custom)return custom;
        }
        return baseShowEvent(key, sub, duration);
    };
    mgSlap = async function(e, v) {
        const result = ppukLandings?.get(e.seq);
        if (!result) return baseSlap(e, v);
        const card = mgCard(e.ids[0]), {pile,to} = mgFloorTarget(card);
        const side = e.p === v.me ? 0 : 1;
        const from = pos($('deck').querySelector('img')) || handPos(side);
        const landing = stageLanding(card, pile, to);
        let landed = false;
        const onLand = () => {
            if (landed) return;
            landed = true;
            landing.reveal();
            const sub = result.amount === undefined ? '' : (side === 0 ? '+' : '−')+won(result.amount);
            playImpact(result.key, landing.to, sub, 530, ppukSounds[result.key],e.p);
            landingPulse(landing.to,false);
            pileRecoil(pile,false);
        };
        await flight(card.src, from, landing.to, {duration:270,flip:true,land:onLand});
        onLand();
        await wait(180);
        mgOrigins.delete(card.id);
    };
    const oldCollect3913=mgCollect;
    mgCollect=async function(e,v){
        if(e.key==='collect'&&bombCapture?.round===v.round_id&&bombCapture.player===e.p&&(e.ids||[]).some(id=>bombCapture.ids.has(id))) {
            bombCapture=null;
            const side=e.p===v.me?0:1;
            const cards=(e.ids||[]).filter(id=>id>=0).map(id=>{
                const c=mgCard(id),src=mgFind(id),type=id===32&&v.cup?'P':c.t;
                return {id,c,src,type,from:pos(src)||floorPos(c.m)||handPos(side)};
            });
            await Promise.all(cards.map(async ({id,c,src,type,from},i)=>{
                if(i)await wait(i*38);
                if(src?.closest('#floor'))src.parentElement.classList.remove('canTake','pointed');
                if(src){if(src.closest('#myHand'))src.closest('button').style.visibility='hidden';else src.style.visibility='hidden';}
                await flight(c.src,from,capPos(side,type),{duration:225});
                if(src&&!src.closest('#myHand'))src.remove();
                const group=$(side?'aiCap':'myCap').querySelector(`[data-type="${type}"]`);
                if(group&&!group.querySelector(`[data-card="${id}"]`))group.insertAdjacentHTML('beforeend',cardHTML(c));
            }));
            sfx('collect');return;
        }
        if(e.key!=='bonus')return oldCollect3913(e,v);
        const side=e.p===v.me?0:1;
        for(const id of e.ids||[]){
            const c=mgCard(id);if(!c?.bonus)continue;
            const ownCard = side === 0 ? $('myHand').querySelector(`[data-id="${id}"] img`) : null;
            const fromHand = e.source === 'hand' || (!e.source && !!ownCard);
            const src = fromHand
                ? side === 0 ? ownCard : $('aiHand').querySelectorAll('img')[e.hand_index]
                : null;
            const deck = $('deck').querySelector('img');
            const from = fromHand
                ? (side === 0 ? mgOrigins.get(id) : null) || pos(src) || handPos(side)
                : pos(deck) || floorPos(c.m);
            const to=capPos(side,'P');
            const group=$(side?'aiCap':'myCap').querySelector('[data-type="P"]');
            if(src){const holder=src.closest('#myHand')?src.closest('button'):src;holder.style.visibility='hidden';}
            const el=document.createElement('div'),img=document.createElement('img');
            el.className='fly bonusGlow3913';img.src=c.src;img.style.cssText='width:100%;height:100%;object-fit:contain';el.append(img);
            Object.assign(el.style,{left:from.x+'px',top:from.y+'px',width:from.w+'px',height:from.h+'px'});$('fx').append(el);
            const f=pos($('floor')),cx=f?f.x+f.w/2:540,cy=f?f.y+f.h*(side?.30:.65):330;
            const mx=cx-from.x-from.w/2,my=cy-from.y-from.h/2,dx=to.x+to.w/2-from.x-from.w/2,dy=to.y+to.h/2-from.y-from.h/2;
            const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
            const timer=setTimeout(()=>{
                sfx('bonus');if(window.matgoCostumeLive3925?.('보너스패','+'+c.bonus+'피',420,e.p,landingEffects))return;const label=document.createElement('b');label.className='bonusText3913';label.textContent='+'+c.bonus+'피';
                Object.assign(label.style,{left:cx+'px',top:(cy+from.h*.6)+'px'});$('fx').append(label);
                if(!reduced)burst3910(skinFx3910,cx,cy,{tier:3,color:'#ffda64',glyph:'✦'});
                void animateEvent399(label,[{opacity:0,transform:'translate(-50%,8px)'},{offset:.25,opacity:1,transform:'translate(-50%,0) scale(1.1)'},{offset:.75,opacity:1,transform:'translate(-50%,-8px)'},{opacity:0,transform:'translate(-50%,-20px)'}],{duration:420/speed(),fill:'both'});
            },170/speed());
            try{await animateEvent399(el,[{transform:'translate(0,0) scale(1)'},{offset:.30,transform:`translate(${mx}px,${my}px) scale(${reduced?1:1.3})`},{offset:.58,transform:`translate(${mx}px,${my}px) scale(${reduced?1:1.2})`},{transform:`translate(${dx}px,${dy}px) scale(${to.w/from.w},${to.h/from.h})`}],{duration:650/speed(),easing:'ease-in-out',fill:'both'});}
            finally{clearTimeout(timer);el.remove();}
            if(src&&!src.closest('#myHand'))src.remove();
            if(group&&!group.querySelector(`[data-card="${id}"]`))group.insertAdjacentHTML('beforeend',cardHTML(c));
            mgOrigins.delete(id);
        }
    };

    // A captured ordinary ribbon, animal or bright card cannot be stolen back.
    // Pi cards can move between players, so their temporary loss isn't a final failure.
    function missionFailed3911(s,side=0) {
        if(!s?.mission)return false;
        const m=s.mission,[n,total]=missionProgress(side);
        const done=total>0&&n>=total;
        if(done)return false;
        if(s.ended)return true;
        if(m.type==='count'){
            const t={g:'G',a:'A',r:'R'}[m.key];
            if(!t)return false;
            const opponent=new Set(s.cap[1-side].map(c=>c.id));
            return CARDS.filter(c=>cardType(c)===t&&!opponent.has(c.id)).length<m.n;
        }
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
        if(state)for(const side of [0,1]){
            const other=new Set(state.cap[1-side].map(c=>c.id));
            for(const [t,n] of [['G',3],['A',5],['R',5]]){
                const label=$(side?'aiCap':'myCap').querySelector(`[data-type="${t}"] .gname`);
                const own=state.cap[side].filter(c=>cardType(c)===t).length;
                const possible=CARDS.filter(c=>cardType(c)===t&&!other.has(c.id)).length;
                const blocked=own<n&&(state.ended||possible<n);
                if(label){label.classList.toggle('countBlocked3919',blocked);if(blocked)label.title='달성 불가';else label.removeAttribute('title');}
            }
        }
        if(!active)for(const b of $('myHand').querySelectorAll('.bomb398,.shake398')){
            b.classList.remove('bomb398','shake398');
            b.querySelector('.group-label398')?.remove();
        }
    };
})();

/* v3.9.20: fixed combo HUD, stop estimate, shop and effect capsule. */
(()=>{
const css=document.createElement('style');css.textContent=
'#stage .cap-bak3910{left:auto!important;right:calc(-1 * var(--sideGap) + 12px)!important;width:calc(var(--sideGap) - 25px)!important;max-width:none!important;display:flex;justify-content:center!important;gap:2px!important;pointer-events:none}'+
'#stage .cap-bak3910 .bak-tag,#stage .cap-bak3910 .bak-tag img{width:65px!important;height:49px!important}'+
'#stage .cap-bak3910.ai{bottom:-49px!important}#stage .cap-bak3910.me{top:-49px!important}'+
'#shop3910.shopPaged3910 .shopPreviewCard3910{height:clamp(68px,24vh,130px)!important}#shop3910.shopPaged3910 .previewRow3910 img,#shop3910.shopPaged3910 .previewRow3910 button{max-height:125px!important}'+
'.effectShop3920{position:absolute;inset:0;z-index:50;background:linear-gradient(135deg,#fff3d4,#e8c99b);color:#744c2e;display:grid;grid-template-rows:auto minmax(0,1fr);padding:8px;gap:6px;border-radius:12px}.effectShop3920 header{display:flex;justify-content:space-between;align-items:center;font-weight:bold}.effectShop3920 button{background:#fff0ca;color:#744c2e;border:1px solid #b98952;border-radius:9px;padding:5px;font-weight:bold;cursor:pointer}.effectShop3920 button:disabled{opacity:.5}.effectShop3920 .body{display:grid;grid-template-columns:1fr 1fr 1.2fr;gap:6px;min-height:0}.effectShop3920 .pane{background:#fff9e9;border:1px solid #d8b580;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:0;padding:5px;overflow:hidden}.effectShop3920 .machine{position:relative;flex:1;min-height:0;width:90%;display:flex;flex-direction:column;align-items:center;justify-content:center}.effectShop3920 .mascot{height:24%;object-fit:contain;z-index:2}.effectShop3920 .globe{height:48%;width:80%;border:4px solid #c69b62;border-radius:48%;background:linear-gradient(135deg,#fff,#c9e7e5);display:flex;flex-wrap:wrap;align-content:center;justify-content:center;overflow:hidden}.effectShop3920 .ball{width:24%;aspect-ratio:1;border-radius:50%;background:linear-gradient(135deg,#fff9,var(--c) 55%);border:1px solid #a57a50}.effectShop3920 .base{height:25%;width:85%;background:#f0c76c;border:3px solid #a77b45;border-radius:12px;display:flex;align-items:center;justify-content:space-around}.effectShop3920 .hole{width:35%;height:65%;background:#805638;border-radius:12px}.effectShop3920 .lever{font-size:22px;transition:transform .65s}.effectShop3920 .turn .lever{transform:rotate(360deg)}.effectShop3920 .turn .ball{animation:mix3920 .25s infinite alternate}.effectShop3920 .capsule{font-size:40px;animation:drop3920 .6s ease-out}.effectShop3920 .grid{display:grid;grid-template-columns:repeat(2,1fr);gap:3px;width:100%;overflow:auto}.effectShop3920 .grid button{font-size:11px;min-height:32px}.effectShop3920 .grid button small{display:block;font-size:9px}.effectShop3920 .grid .owned{background:#ffe4a2}.effectShop3920 .result{font-weight:bold;text-align:center}.effectShop3920 .price{background:#b57a42;color:white;width:100%}@keyframes mix3920{to{transform:translate(5px,-9px) rotate(40deg)}}@keyframes drop3920{from{transform:translate(-50px,-60px) rotate(-180deg);opacity:0}to{transform:none;opacity:1}}';
css.textContent+=`.effectShop3920{background:radial-gradient(ellipse at 50% 0,#fff9e8,#f3d8a6)}.effectShop3920 .pane{background:#fff9e9;border-color:#e4c69a}.effectShop3920 .machine{width:100%;min-height:0;overflow:visible}.effectShop3920 .machineButton3921{display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:0;border:0;background:none;padding:0;transform:none!important;box-shadow:none}.effectShop3920 .machineArt3921{width:100%;height:100%;max-width:240px;overflow:visible;filter:drop-shadow(0 5px 3px #9a642633)}.effectShop3920 .leverArt3921{transform-origin:158px 193px;transition:transform .7s cubic-bezier(.3,.8,.3,1)}.effectShop3920 .turn .leverArt3921{transform:rotate(330deg)}.effectShop3920 .turn .balls3921{transform-origin:100px 115px;animation:mix3921 .23s ease-in-out infinite alternate}@keyframes mix3921{from{transform:rotate(-13deg)}to{transform:rotate(13deg) translateY(-8px)}}.effectShop3920 .capsule{width:64px;height:64px;border:3px solid #c18b52;border-radius:50%;background:linear-gradient(145deg,#ffffffcc 10%,transparent 30%),linear-gradient(#fce1ed 50%,#e6a854 50%);box-shadow:inset -7px -7px 12px #b16d3428,0 5px 8px #94633133;font-size:24px}.effectShop3920 .capsule[hidden]{display:none!important}.effectShop3920 .price{background:linear-gradient(#d8a366,#ad7039);box-shadow:0 3px 0 #82502c}.effectShop3920 .grid button:not(.owned){background:#f5eddf}.effectShop3920 .grid .owned{background:#fff0b7}`;
document.head.append(css);
css.textContent+="\n#shop3910 .skinshine3910,#stage .skinshine3910{display:none!important}\n#shop3910.shopPaged3910 .shopNav3910{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:4px!important}\n#shop3910.shopPaged3910 .shopNav3910 button{min-width:0!important;padding:6px 2px!important;font-size:clamp(10px,1.5vw,15px)!important;white-space:nowrap}\n#shop3910.shopPaged3910 .shopDetail3910{display:grid!important;grid-template-rows:auto minmax(95px,1fr) auto!important;gap:5px!important;min-height:0!important}\n#shop3910.shopPaged3910 .mobileDetailSummary3910{max-height:82px!important;min-height:0!important;overflow:hidden}\n#shop3910.shopPaged3910 .shopPreviewCard3910{height:clamp(48px,13vh,78px)!important}\n#shop3910.shopPaged3910 .previewField3910{min-height:95px!important;height:100%!important;grid-template-rows:minmax(0,1fr) minmax(0,1fr) 16px!important}\n#shop3910.shopPaged3910 .previewRow3910{min-height:0!important}\n#shop3910.shopPaged3910 .previewRow3910 img,#shop3910.shopPaged3910 .previewRow3910 button{height:100%!important;max-height:90px!important;max-width:30%!important}\n.gacha3922{background:radial-gradient(ellipse at 30% 0,#fff3c9,#e6ad7c 70%,#9c6044)!important;padding:8px!important;gap:5px!important}\n.gacha3922 .body{grid-template-columns:1.05fr .78fr 1.45fr!important;gap:7px!important}\n.gacha3922 .pane{border:2px solid #dca66c!important;box-shadow:inset 0 0 0 2px #fff6db,0 2px 5px #78482e33;background:#fff2d7!important;padding:5px!important;gap:4px}\n.gacha3922 .machine3922{position:relative;flex:1;min-height:0;width:100%;max-width:240px;aspect-ratio:135/166;align-self:center;overflow:hidden;border-radius:12px}\n.gacha3922 .machine3922>img{width:100%;height:100%;object-fit:fill;display:block}\n.gacha3922 .lever3922{position:absolute;left:76%;top:58%;width:20%;aspect-ratio:1;border-radius:50%;padding:0;background:radial-gradient(#ffe3a1,#e7a34f);border:2px solid #a76b36;font-size:clamp(14px,3vw,25px);transform-origin:35% 130%;box-shadow:0 3px 0 #9a6339}\n.gacha3922 .turn3922 .lever3922{animation:lever3922 .8s ease-in-out}\n@keyframes lever3922{0%{transform:rotate(0)}70%{transform:rotate(125deg)}100%{transform:rotate(0)}}\n.gacha3922 .mix3922{position:absolute;left:15%;top:32%;width:68%;height:32%;overflow:hidden;border-radius:40%;pointer-events:none;opacity:0}\n.gacha3922 .turn3922 .mix3922{opacity:1}\n.gacha3922 .mix3922 i{position:absolute;left:calc(var(--i)*12%);top:35%;width:25%;aspect-ratio:1;border-radius:50%;border:1px solid #fff;background:linear-gradient(145deg,#fff9,var(--c) 50%,#fff3);animation:mixBall3922 .28s infinite alternate;animation-delay:calc(var(--i)*-60ms)}\n@keyframes mixBall3922{to{transform:translate(8px,-24px) rotate(120deg)}}\n.gacha3922 .ball3922{position:absolute;left:42%;top:75%;width:23%;aspect-ratio:1;border-radius:50%;background:linear-gradient(140deg,#fff9 10%,transparent 35%),linear-gradient(#ffc4df 50%,#e99d45 50%);border:2px solid #fff0b4;box-shadow:0 3px 7px #4d2d29;z-index:3;padding:0}\n.gacha3922 .ball3922[hidden]{display:none!important}\n.gacha3922 .drop3922{animation:ballDrop3922 .7s cubic-bezier(.2,.8,.5,1.2)}\n@keyframes ballDrop3922{from{transform:translateY(-90%) scale(.65);opacity:0}to{transform:none;opacity:1}}\n.gacha3922 .resultPane3922{background:radial-gradient(#ffe4a7,#c78955)!important;text-align:center}\n.gacha3922 .reveal3922{flex:1;min-height:0;width:100%;display:grid;place-items:center}\n.gacha3922 .symbol3922{font-size:clamp(32px,7vw,80px);filter:drop-shadow(0 0 9px #fff5a9)}\n.gacha3922 .opening3922{position:relative;width:70px;height:70px}\n.gacha3922 .opening3922 i{position:absolute;width:100%;height:50%;background:linear-gradient(#fff7,#ff9dcb);border:2px solid #fff;border-radius:50px 50px 4px 4px;animation:openTop3922 .5s forwards}\n.gacha3922 .opening3922 i+i{top:50%;border-radius:4px 4px 50px 50px;animation:openBottom3922 .5s forwards}\n@keyframes openTop3922{to{transform:translateY(-35px) rotate(-25deg);opacity:.4}}@keyframes openBottom3922{to{transform:translateY(30px) rotate(15deg);opacity:.4}}\n.gacha3922 .collection3922{display:grid!important;grid-template-rows:auto auto minmax(85px,1fr) auto;align-items:stretch;justify-content:stretch}\n.gacha3922 .grid{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:3px!important;overflow:visible!important}\n.gacha3922 .grid button{min-height:0!important;padding:2px!important;line-height:1.1;background:#f1d8b8!important;border-radius:7px}\n.gacha3922 .grid button span{display:block;font-size:clamp(14px,2.5vw,24px)}\n.gacha3922 .grid button small{font-size:clamp(7px,1vw,11px)!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.gacha3922 .grid button em{font-size:8px;font-style:normal;display:block}\n.gacha3922 .grid .owned{background:#ffe4a2!important}.gacha3922 .grid .selected3922{outline:2px solid #e49b3c}\n.gacha3922 .preview3922{position:relative;min-height:85px;overflow:hidden;border:2px solid #d4a16b;border-radius:10px;background:radial-gradient(#647a47,#283e29)}\n.gacha3922 .previewTitle3922{position:absolute;top:4px;left:5px;color:#fff0c9;font-size:11px;z-index:2}\n.gacha3922 .cards3922{position:absolute;inset:22px 5px 5px;display:flex;justify-content:center;align-items:center;gap:6px}\n.gacha3922 .cards3922 img{height:85%;max-width:22%;object-fit:contain;transform:rotate(-5deg);filter:drop-shadow(0 3px 2px #0007)}\n.gacha3922 .fx3922{position:absolute;inset:0;pointer-events:none}\n.gacha3922 .actions3922{display:flex;gap:3px}.gacha3922 .actions3922 button{flex:1;font-size:11px;padding:4px}\n.gacha3922 .price{background:linear-gradient(#ffb0b8,#d95d79)!important;border-color:#a74d56!important;color:white!important}\n";
css.textContent+="\n.gacha3922 .body{grid-template-columns:minmax(0,1fr) minmax(0,.8fr) minmax(0,1.55fr)!important}\n.gacha3922 .machine3922{width:auto;max-width:100%;height:100%;min-height:0;aspect-ratio:820/1024;flex:1;overflow:visible;border-radius:0}\n.gacha3922 .machine3922>img{width:100%;height:100%;object-fit:contain}\n.gacha3922 .machinePane3922{container-type:size}\n@supports(width:1cqw){.gacha3922 .machine3922{flex:none;width:min(92cqw,calc((100cqh - 48px)*.80078));height:auto;aspect-ratio:820/1024;margin:auto}}\n.gacha3922 .lever3922,.gacha3922 .ball3922{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;border-radius:0}\n.gacha3922 .lever3922{left:78%;top:55%;width:28%;height:34%;transform-origin:35% 85%;aspect-ratio:auto}\n.gacha3922 .lever3922 img,.gacha3922 .ball3922 img{display:block;width:100%;height:100%;object-fit:contain}\n.gacha3922 .ball3922{left:39%;top:77%;width:27%;z-index:4}\n.gacha3922 .turn3922>img{animation:shakeMachine3923 .12s alternate 7}\n@keyframes shakeMachine3923{to{transform:translateX(2px)}}\n.gacha3922 .turn3922 .lever3922{animation:turnLever3923 .8s ease-in-out}\n@keyframes turnLever3923{50%{transform:rotate(85deg)}}\n.gacha3922 .resultPane3922{background:radial-gradient(#ae764f,#4b2927)!important;color:#fff0cf}\n.gacha3922 .symbol3922{width:100%;display:grid;place-items:center;font-size:clamp(14px,2.6vw,28px);filter:none;position:relative}\n.gacha3922 .opening3922{width:84%;height:100px;position:relative}\n.gacha3922 .opening3922 img{position:absolute;left:0;width:100%;height:75%;object-fit:contain;top:12%}\n.gacha3922 .capTop3923{animation:openTop3923 .6s both}\n.gacha3922 .capBottom3923{animation:openBottom3923 .6s both}\n@keyframes openTop3923{to{transform:translateY(-55%) rotate(-18deg)}}\n@keyframes openBottom3923{to{transform:translateY(48%)}}\n.gacha3922 .prize3923{font-size:clamp(14px,2.8vw,30px);color:#fff4bf;text-shadow:0 0 12px var(--effect-color,#ffb455);text-align:center}\n.gacha3922 .collection3922{grid-template-rows:auto auto minmax(0,1fr) auto!important}\n.gacha3922 .grid button .effectDot3923{width:17px;height:17px;border-radius:6px;margin:1px auto 2px;background:radial-gradient(circle at 35% 30%,white,var(--effect-color) 45%,#33232c);box-shadow:0 0 5px var(--effect-color)}\n.gacha3922 .preview3922{min-height:0!important;background:radial-gradient(ellipse,#56795a,#142e28)}\n.gacha3922 .cards3922{inset:22px 5px 5px;gap:5px}\n.gacha3922 .cards3922 img{height:90%;max-width:24%;object-fit:contain;transform:none}\n.gacha3922 .cards3922 img:nth-child(2){cursor:pointer}\n.gacha3922 .fx3922{z-index:3}\n";
const rawBurst3922=burst3910;
burst3910=function(host,x,y,s){if(host?.closest?.('#shop3910'))return;return rawBurst3922(host,x,y,s)};
// Skin-specific hits are retired; purchased effects retain the independent renderer.
hitSkin3910=function(){};strikeSound3910=function(){};appendShine3910=function(){};
for(let i=0;i<tierEffects3910.length;i++)tierEffects3910[i]=i===4?'전용 배경 · 카드 디자인':'카드 디자인';
const prevRender=render;
render=function(){prevRender();for(const side of [0,1]){const combo=$(side?'aiJokbo399':'myJokbo399');combo?.classList.remove('bak-active');const row=$(side?'aiCap':'myCap')?.querySelector('.cap-bak3910');if(row)for(const tag of row.querySelectorAll('.bak-tag')){if(tag.querySelector('img')?.alt==='고박'&&!(mgView?.phase==='over'&&mgView.winner!=null&&mgView.winner!==(side===0?mgView.me:1-mgView.me)&&mgView.result?.details?.some(x=>x.startsWith('고박'))))tag.remove();}}};
const choice=mgChoice;mgChoice=function(v){choice(v);if(v.pending?.type==='go'&&v.pending.settlement){const r=v.pending.settlement,el=document.createElement('p');el.style.cssText='font-weight:bold;color:#795026';el.textContent='지금 스톱 시 '+won(r.amount)+' 획득 · ×'+r.factor;$('panel').querySelector('.go-stop')?.before(el)}};
const result=mgResult;mgResult=function(v){result(v);if(v.winner==null&&!$('panel').querySelector('.drawNext3920')){const el=document.createElement('p');el.className='drawNext3920';el.textContent='나가리 · 정산 0원 · 다음 판 ×'+Math.min(8,(v.drawMultiplier||1)*2);$('panel').querySelector('.result-shell')?.append(el)}};
const layout=layoutMobileShop3910;layoutMobileShop3910=function(){const id=selectedSkin3910;const list=mobileList3910();const ix=list.findIndex(s=>s.id===id);const area=shop3910.querySelector('.mobileCardsArea3910');if(area&&ix>=0){const l=mobilePageLayout3910(area.clientWidth,area.clientHeight,isPortraitShop3910());mobilePage3910=Math.floor(ix/l.capacity)}layout()};
const step=stepMobileShop3910;stepMobileShop3910=function(delta){const list=mobileList3910();const next=Math.max(0,Math.min(Math.ceil(list.length/mobilePageSize3910)-1,mobilePage3910+delta));if(list[next*mobilePageSize3910])selectedSkin3910=list[next*mobilePageSize3910].id;step(delta)};
const names=['맑은 물방울','숲의 바람','벚꽃의 춤','가을의 속삭임','서리 결정','불꽃의 심장','천둥의 일격','요정의 숲','오로라','바다의 축복'],glyphs=['💧','🍃','🌸','🍁','❄️','🔥','⚡','🦋','✦','🌊'],colors=['#70d9ff','#9ee478','#ff9fce','#ffa75d','#c3edff','#ff7146','#ffdf61','#b7a0ff','#88f3d5','#61baff'];
function burstEffect(host,i,x,y){
 if(i<0||i>=10||!host)return;
 const layer=document.createElement('div');layer.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;width:0;height:0;pointer-events:none;z-index:8';host.append(layer);
 const size=Math.max(45,Math.min(115,host.clientWidth*.32||100)),count=[18,22,24,22,20,25,12,14,26,22][i];
 const paths=[['💧','◌'],['🍃','✧'],['🌸','❀'],['🍁','🍂'],['❄','✧'],['🔥','✦'],['⚡','✧'],['🦋','✦'],['✦','⋆'],['🌊','💧']];
 for(let j=0;j<count;j++){
  const p=document.createElement('i'),a=j/count*Math.PI*2,r=size*(.4+Math.random()*.6),t=j/count;
  let dx=Math.cos(a)*r,dy=Math.sin(a)*r,midX=dx*.45,midY=dy*.45,rot=120*(Math.random()-.5),duration=750+j%5*65;
  if(i===0){dy=-Math.abs(dy)*.8;midY=dy-22;dy+=35}
  if(i===1||i===3){dx=(t-.35)*size*2;dy=(i===1?-1:1)*size*(.2+t*.45);midX=dx*.2;midY=dy-20;rot=220}
  if(i===2){midY=dy-24;dy+=20;rot=150}
  if(i===4){rot=0;duration=1100}
  if(i===5){dy=-Math.abs(dy)-size*.3;midY=dy*.6;duration=600+j%5*50}
  if(i===6){dx=(j%2?1:-1)*size*(.2+t*.8);dy=(t-.5)*size*1.5;midX=dx*.8;midY=dy*.2;duration=330+j%4*55}
  if(i===7){midX=dx*.3+18;midY=dy*.3-25;duration=1150}
  if(i===8){midX=Math.cos(a+1.2)*r*.65;midY=Math.sin(a+1.2)*r*.35;dy*=.55;duration=1100}
  if(i===9){dx=(t-.5)*size*2;dy=-Math.sin(t*Math.PI)*size*.5;midX=dx*.4;midY=dy-16}
  p.textContent=paths[i][j%2];p.style.cssText='position:absolute;left:0;top:0;font-style:normal;font-size:'+(10+Math.random()*12)+'px;color:'+colors[i]+';text-shadow:0 0 8px '+colors[i]+';white-space:nowrap';layer.append(p);
  p.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:0},{offset:.18,opacity:1},{offset:.55,transform:'translate('+midX+'px,'+midY+'px) rotate('+rot*.4+'deg) scale(1.1)',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) rotate('+rot+'deg) scale(.5)',opacity:0}],{duration,delay:j%5*22,fill:'both',easing:'ease-out'});
 }
 if([0,4,6,8,9].includes(i)){const ring=document.createElement('i');ring.style.cssText='position:absolute;width:30px;height:30px;left:-15px;top:-15px;border:2px solid '+colors[i]+';border-radius:50%;box-shadow:0 0 12px '+colors[i];layer.append(ring);ring.animate([{transform:'scale(.2)',opacity:1},{transform:'scale(4)',opacity:0}],{duration:650,fill:'both'})}
 setTimeout(()=>layer.remove(),1450);
}
const slap=mgSlap;
mgSlap=async function(e,v){
 await slap(e,v);
 const effect=v.effects?.[e.p]??(e.p===v.me?mgWallet?.effect_equipped:-1);
 if(!Number.isInteger(effect)||effect<0||effect>=10||!(e.ids?.[0]>=0))return;
 const card=mgFind(e.ids[0]),target=pos(card)||mgFloorTarget(mgCard(e.ids[0])).to;
 if(target)burstEffect(skinFx3910,effect,target.x+target.w/2,target.y+target.h/2);
};

function openEffect(){
 if(shopBusy3910||$('effectShop3920'))return;
 const el=document.createElement('section');el.id='effectShop3920';el.className='effectShop3920 gacha3922';
 el.innerHTML='<header><button data-close>‹ 상점</button><b>폼푸 이펙트 뽑기</b><span data-money></span></header><div class="body"><div class="pane machinePane3922"><div class="machine3922"><img src="art/gacha-machine3923.webp" alt="폼푸 캡슐 머신"><button class="lever3922" aria-label="레버 돌리기"><img src="art/gacha-lever3923.webp" alt=""></button><button class="ball3922" hidden aria-label="캡슐 개봉"><img src="art/gacha-ball3923.webp" alt=""></button></div><button class="price">1회 뽑기 · 300,000원</button></div><div class="pane resultPane3922"><b>뽑기 결과</b><div class="reveal3922"><div class="symbol3922"></div></div><div class="result">레버를 돌려주세요!</div><small>중복 당첨은 꽝</small></div><div class="pane collection3922"><b>이펙트 컬렉션</b><div class="grid"></div><div class="preview3922"><div class="previewTitle3922">효과 미리보기</div><div class="cards3922"></div><div class="fx3922"></div></div><div class="actions3922"><button data-play>▶ 다시 보기</button><button data-equip>장착</button><button data-reset>기본</button></div></div></div>';
 shop3910.append(el);
 const q=s=>el.querySelector(s),draw=q('.price'),lever=q('.lever3922'),ball=q('.ball3922'),status=q('.result'),symbol=q('.symbol3922'),preview=q('.preview3922'),fx=q('.fx3922');
 let pending=null,selected=0,opening=false;
 for(const id of [0,8,16,24]){const im=document.createElement('img');im.src=CARDS[id].src;im.alt='화투패';q('.cards3922').append(im)}
 let previewTimer=0;
 function play(i){
  selected=i;clearTimeout(previewTimer);fx.replaceChildren();
  const card=q('.cards3922').children[1];if(!card)return;
  const r=fx.getBoundingClientRect(),cr=card.getBoundingClientRect();
  if(!r.width||!r.height)return;
  const x=(cr.left+cr.width/2-r.left)*fx.clientWidth/r.width,y=(cr.top+cr.height/2-r.top)*fx.clientHeight/r.height;
  q('.previewTitle3922').textContent=names[i]+' · 패 타격 미리보기';
  card.getAnimations?.().forEach(a=>a.cancel());
  card.animate([{transform:'translateY(-18px) rotate(-8deg)'},{offset:.55,transform:'translateY(0) scale(1.1)'},{transform:'none'}],{duration:300});
  previewTimer=setTimeout(()=>{if(fx.isConnected){burstEffect(fx,i,x,y);sfx('slap')}},165);
 }
 q('.cards3922').children[1].onclick=()=>play(selected);
 function refresh(){
  q('[data-money]').textContent='보유 머니 · '+won(mgWallet?.money||0);
  draw.disabled=lever.disabled=shopBusy3910||!!pending||opening||(mgWallet?.money||0)<300000;
  q('.grid').replaceChildren();
  names.forEach((name,i)=>{const owned=mgWallet?.effects?.includes(i),b=document.createElement('button');b.className=(owned?'owned ':'')+(selected===i?'selected3922':'');b.innerHTML='<span>'+glyphs[i]+'</span><small>'+name+'</small><em>'+(mgWallet?.effect_equipped===i?'장착 중':owned?'보유 중':'미보유')+'</em>';b.onclick=()=>{if(opening)return;play(i);refresh()};q('.grid').append(b)});
  q('[data-equip]').disabled=shopBusy3910||!!pending||opening||!mgWallet?.effects?.includes(selected)||mgWallet?.effect_equipped===selected;
  q('[data-equip]').textContent=mgWallet?.effect_equipped===selected?'장착 중':'장착';
 }
 async function buy(){
  if(draw.disabled)return;shopBusy3910=true;refresh();symbol.textContent='';status.textContent='달그락 달그락…';ball.hidden=true;q('.machine3922').classList.add('turn3922');sfx('slap');
  try{let request=sessionStorage.getItem('matgoEffectPending3920');if(!request){request=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');sessionStorage.setItem('matgoEffectPending3920',request)}
   const r=await mgFetch('skin_effect_buy',{request});mgProfile(r.profile);sessionStorage.removeItem('matgoEffectPending3920');await new Promise(resolve=>setTimeout(resolve,850));pending=r;ball.hidden=false;ball.classList.remove('drop3922');void ball.offsetWidth;ball.classList.add('drop3922');status.textContent='배출된 캡슐을 눌러주세요!';
  }catch(e){status.textContent=e.message;if(/부족|대결방|잘못된/.test(e.message))sessionStorage.removeItem('matgoEffectPending3920')}
  finally{q('.machine3922').classList.remove('turn3922');shopBusy3910=false;refresh()}
 }
 draw.onclick=lever.onclick=buy;
 ball.onclick=async()=>{if(!pending||opening)return;opening=true;const r=pending;ball.hidden=true;symbol.innerHTML='<div class="opening3922"><img class="capTop3923" src="art/gacha-cap-top3923.webp" alt=""><img class="capBottom3923" src="art/gacha-cap-bottom3923.webp" alt=""></div>';status.textContent='캡슐 개봉 중…';refresh();await new Promise(resolve=>setTimeout(resolve,500));symbol.innerHTML=r.duplicate?'<b class="prize3923">꽝!</b>':'<span class="prize3923" style="--effect-color:'+colors[r.effect]+'">'+names[r.effect]+'</span>';symbol.animate([{transform:'scale(.2)',opacity:0},{transform:'scale(1.2)',opacity:1},{transform:'scale(1)',opacity:1}],{duration:450});status.textContent=r.duplicate?'꽝! 이미 보유한 이펙트':names[r.effect]+' 신규 획득!';if(!r.duplicate)play(r.effect);sfx(r.duplicate?'slap':'missionSuccess');pending=null;opening=false;refresh()};
 q('[data-play]').onclick=()=>play(selected);
 async function equip(i){if(shopBusy3910||pending||opening)return;shopBusy3910=true;refresh();try{mgProfile(await mgFetch('skin_effect_equip',{effect:i}));status.textContent=i<0?'기본 이펙트 장착':names[i]+' 장착 완료'}catch(e){status.textContent=e.message}finally{shopBusy3910=false;refresh()}}
 q('[data-equip]').onclick=()=>equip(selected);q('[data-reset]').onclick=()=>equip(-1);
 q('[data-close]').onclick=()=>{if(!shopBusy3910&&!pending&&!opening){clearTimeout(previewTimer);el.remove()}};refresh();
}
const shopRender=renderShop3910;renderShop3910=function(){if($('effectShop3920'))return;shopRender();const nav=shop3910.querySelector('.shopNav3910');if(nav){const b=document.createElement('button');b.textContent='✦ 이펙트 뽑기';b.onclick=openEffect;nav.append(b)}const logo=shop3910.querySelector('.shopLogo3910');if(logo)logo.onclick=adminCredit;for(const b of shop3910.querySelectorAll('.shopNav3910 button'))if(b.textContent.includes('효과 미리보기'))b.textContent='카드 미리보기'};
async function adminCredit(){if(shopBusy3910)return;const secret=prompt('관리자 암호');if(!secret)return;shopBusy3910=true;try{mgProfile(await mgFetch('skin_admin',{secret}));alert('100만원 입금 완료');const f=$('packHost3910')?.querySelector('iframe');if(f){const src=f.srcdoc;f.srcdoc=src}else renderShop3910()}catch(e){alert(e.message)}finally{shopBusy3910=false}}
adminCredit3910=adminCredit;
const pack=openPack3910;openPack3910=function(){pack();const f=$('packHost3910')?.querySelector('iframe');if(!f)return;f.addEventListener('load',()=>{const d=f.contentDocument;if(!d)return;const images=[...d.querySelectorAll('img')];const mascot=images.find(i=>/폼|mascot|pompom|pudding/i.test(i.alt+' '+i.className+' '+i.id));if(mascot){mascot.style.cursor='pointer';mascot.addEventListener('click',e=>{e.stopPropagation();adminCredit()})}else{const b=d.createElement('button');b.style.cssText='position:absolute;top:4px;left:4px;z-index:9999;width:42px;height:42px;border:0;background:transparent;padding:0';const im=d.createElement('img');im.src=PACKMASCOT3910;im.style.cssText='width:100%;height:100%;object-fit:contain';b.append(im);b.onclick=adminCredit;d.body.append(b)}})};
})();
