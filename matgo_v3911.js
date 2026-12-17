/* Matgo v3.9.19 — loaded immediately before mgInit by server.py. */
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

    function playImpact(key, to, sub, duration, sound) {
        sfx(sound);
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
                    playImpact('폭탄', landing.to, '', 570, 'bomb');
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
            playImpact(result.key, landing.to, sub, 530, ppukSounds[result.key]);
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
                sfx('bonus');const label=document.createElement('b');label.className='bonusText3913';label.textContent='+'+c.bonus+'피';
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
