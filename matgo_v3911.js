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
const prevRender=render;
render=function(){prevRender();for(const side of [0,1]){const combo=$(side?'aiJokbo399':'myJokbo399');combo?.classList.remove('bak-active');const row=$(side?'aiCap':'myCap')?.querySelector('.cap-bak3910');if(row)for(const tag of row.querySelectorAll('.bak-tag')){if(tag.querySelector('img')?.alt==='고박'&&!(mgView?.phase==='over'&&mgView.winner!=null&&mgView.winner!==(side===0?mgView.me:1-mgView.me)&&mgView.result?.details?.some(x=>x.startsWith('고박'))))tag.remove();}}};
const choice=mgChoice;mgChoice=function(v){choice(v);if(v.pending?.type==='go'&&v.pending.settlement){const r=v.pending.settlement,el=document.createElement('p');el.style.cssText='font-weight:bold;color:#795026';el.textContent='지금 스톱 시 '+won(r.amount)+' 획득 · ×'+r.factor;$('panel').querySelector('.go-stop')?.before(el)}};
const result=mgResult;mgResult=function(v){result(v);if(v.winner==null&&!$('panel').querySelector('.drawNext3920')){const el=document.createElement('p');el.className='drawNext3920';el.textContent='나가리 · 정산 0원 · 다음 판 ×'+Math.min(8,(v.drawMultiplier||1)*2);$('panel').querySelector('.result-shell')?.append(el)}};
const layout=layoutMobileShop3910;layoutMobileShop3910=function(){const id=selectedSkin3910;const list=mobileList3910();const ix=list.findIndex(s=>s.id===id);const area=shop3910.querySelector('.mobileCardsArea3910');if(area&&ix>=0){const l=mobilePageLayout3910(area.clientWidth,area.clientHeight,isPortraitShop3910());mobilePage3910=Math.floor(ix/l.capacity)}layout()};
const step=stepMobileShop3910;stepMobileShop3910=function(delta){const list=mobileList3910();const next=Math.max(0,Math.min(Math.ceil(list.length/mobilePageSize3910)-1,mobilePage3910+delta));if(list[next*mobilePageSize3910])selectedSkin3910=list[next*mobilePageSize3910].id;step(delta)};
const names=['맑은 물방울','숲의 바람','벚꽃의 춤','가을의 속삭임','서리 결정','불꽃의 심장','천둥의 일격','요정의 숲','오로라','바다의 축복'],glyphs=['💧','🍃','🌸','🍁','❄️','🔥','⚡','🦋','✦','🌊'],colors=['#70d9ff','#9ee478','#ff9fce','#ffa75d','#c3edff','#ff7146','#ffdf61','#b7a0ff','#88f3d5','#61baff'];
function burstEffect(host,i,x,y){if(i<0||i>=10||!host)return;burst3910(host,x,y,{tier:3,color:colors[i],glyph:glyphs[i]})}
const slap=mgSlap;mgSlap=async function(e,v){await slap(e,v);if(e.p===v.me&&mgWallet?.effect_equipped>=0){const f=pos($('floor'));if(f)burstEffect(skinFx3910,mgWallet.effect_equipped,f.x+f.w/2,f.y+f.h/2)}};
function openEffect(){if(shopBusy3910||$('effectShop3920'))return;const el=document.createElement('section');el.id='effectShop3920';el.className='effectShop3920';el.innerHTML='<header><button data-close>‹ 상점</button><b>폼푸 이펙트 뽑기</b><span data-money></span></header><div class="body"><div class="pane"><div class="machine"><button class="lever machineButton3921" aria-label="레버 돌리기"><svg class="machineArt3921" viewBox="0 0 200 260" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gold3921" x2=".8" y2="1"><stop stop-color="#fff0b4"/><stop offset=".55" stop-color="#edc16b"/><stop offset="1" stop-color="#d79b48"/></linearGradient><linearGradient id="glass3921" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#e2f2ed"/><stop offset="1" stop-color="#b6d9d6"/></linearGradient><clipPath id="globe3921"><rect x="34" y="76" width="132" height="101" rx="42"/></clipPath></defs><ellipse cx="100" cy="246" rx="79" ry="8" fill="#9a6426" opacity=".15"/><path d="M39 62Q5 58 8 91Q12 112 39 95M161 62Q195 58 192 91Q188 112 161 95" fill="#f3ce79" stroke="#a9763e" stroke-width="3"/><rect x="24" y="28" width="152" height="159" rx="66" fill="url(#gold3921)" stroke="#a9763e" stroke-width="3"/><ellipse cx="100" cy="28" rx="42" ry="15" fill="#8b5837" stroke="#714329" stroke-width="2"/><ellipse cx="100" cy="14" rx="5" ry="7" fill="#8b5837"/><ellipse cx="78" cy="52" rx="3.5" ry="5" fill="#70482b"/><ellipse cx="122" cy="52" rx="3.5" ry="5" fill="#70482b"/><ellipse cx="65" cy="60" rx="9" ry="4" fill="#e7a58a"/><ellipse cx="135" cy="60" rx="9" ry="4" fill="#e7a58a"/><path d="M96 55Q100 51 104 55L100 59Q91 67 88 59M100 59Q109 67 112 59" fill="none" stroke="#70482b" stroke-width="2.6" stroke-linecap="round"/><rect x="34" y="76" width="132" height="101" rx="42" fill="url(#glass3921)" stroke="#b78c53" stroke-width="3"/><g clip-path="url(#globe3921)"><g class="balls3921"><g><circle cx="54" cy="155" r="18" fill="#edb5c7" stroke="#b08a65" stroke-width="1.4"/><path d="M37 155h34" stroke="#fff" stroke-width="2" opacity=".65"/><ellipse cx="48" cy="148" rx="5" ry="3" fill="#fff" opacity=".6"/></g><g><circle cx="90" cy="155" r="18" fill="#a8d4e7" stroke="#b08a65" stroke-width="1.4"/><path d="M73 155h34" stroke="#fff" stroke-width="2" opacity=".65"/><ellipse cx="84" cy="148" rx="5" ry="3" fill="#fff" opacity=".6"/></g><g><circle cx="126" cy="155" r="18" fill="#e7cc80" stroke="#b08a65" stroke-width="1.4"/><path d="M109 155h34" stroke="#fff" stroke-width="2" opacity=".65"/><ellipse cx="120" cy="148" rx="5" ry="3" fill="#fff" opacity=".6"/></g><g><circle cx="158" cy="153" r="18" fill="#c9b4e5" stroke="#b08a65" stroke-width="1.4"/><path d="M141 153h34" stroke="#fff" stroke-width="2" opacity=".65"/><ellipse cx="152" cy="146" rx="5" ry="3" fill="#fff" opacity=".6"/></g><g><circle cx="72" cy="125" r="18" fill="#b8d6a1" stroke="#b08a65" stroke-width="1.4"/><path d="M55 125h34" stroke="#fff" stroke-width="2" opacity=".65"/><ellipse cx="66" cy="118" rx="5" ry="3" fill="#fff" opacity=".6"/></g><g><circle cx="109" cy="125" r="18" fill="#efb7d0" stroke="#b08a65" stroke-width="1.4"/><path d="M92 125h34" stroke="#fff" stroke-width="2" opacity=".65"/><ellipse cx="103" cy="118" rx="5" ry="3" fill="#fff" opacity=".6"/></g><g><circle cx="145" cy="123" r="18" fill="#a5cfe4" stroke="#b08a65" stroke-width="1.4"/><path d="M128 123h34" stroke="#fff" stroke-width="2" opacity=".65"/><ellipse cx="139" cy="116" rx="5" ry="3" fill="#fff" opacity=".6"/></g><g><circle cx="94" cy="96" r="18" fill="#f5d386" stroke="#b08a65" stroke-width="1.4"/><path d="M77 96h34" stroke="#fff" stroke-width="2" opacity=".65"/><ellipse cx="88" cy="89" rx="5" ry="3" fill="#fff" opacity=".6"/></g><g><circle cx="128" cy="94" r="18" fill="#cbb5e7" stroke="#b08a65" stroke-width="1.4"/><path d="M111 94h34" stroke="#fff" stroke-width="2" opacity=".65"/><ellipse cx="122" cy="87" rx="5" ry="3" fill="#fff" opacity=".6"/></g></g></g><path d="M49 99Q39 118 45 133" fill="none" stroke="white" stroke-width="7" stroke-linecap="round" opacity=".8"/><rect x="27" y="176" width="146" height="66" rx="22" fill="url(#gold3921)" stroke="#a9763e" stroke-width="3"/><path d="M66 239V223Q66 208 81 208H119Q134 208 134 223V239Z" fill="#88583b" stroke="#fff0b7" stroke-width="4"/><g class="leverArt3921"><circle cx="158" cy="193" r="13" fill="#9d693b" stroke="#fff0b7" stroke-width="3"/><path d="M158 193L183 174" stroke="#986335" stroke-width="9" stroke-linecap="round"/><circle cx="183" cy="174" r="15" fill="#fff0b4" stroke="#a9763e" stroke-width="2"/><ellipse cx="183" cy="178" rx="7" ry="5" fill="#c68b61"/><circle cx="176" cy="170" r="3" fill="#c68b61"/><circle cx="183" cy="167" r="3" fill="#c68b61"/><circle cx="190" cy="170" r="3" fill="#c68b61"/></g><text x="83" y="195" text-anchor="middle" font-size="11" font-weight="bold" fill="#956033">PUDDING</text></svg></button></div><button class="price">1회 300,000원</button></div><div class="pane" data-stage><div class="result">레버를 돌려주세요!</div><button class="capsule" hidden aria-label="캡슐 개봉"><span>🐾</span></button><div data-symbol style="font-size:38px"></div></div><div class="pane"><b>이펙트 컬렉션</b><div class="grid"></div><button data-reset>기본 이펙트</button><small>중복 획득 = 꽝</small></div></div>';shop3910.append(el);
let pending=null;const q=s=>el.querySelector(s),draw=q('.price'),lever=q('.lever'),capsule=q('.capsule'),status=q('.result'),symbol=q('[data-symbol]');function refresh(){q('[data-money]').textContent=won(mgWallet?.money||0);draw.disabled=lever.disabled=shopBusy3910||!!pending||(mgWallet?.money||0)<300000;q('.grid').replaceChildren();names.forEach((name,i)=>{const b=document.createElement('button'),owned=mgWallet?.effects?.includes(i);b.className=owned?'owned':'';b.textContent=glyphs[i]+' '+name;const small=document.createElement('small');small.textContent=mgWallet?.effect_equipped===i?'장착 중':owned?'보유 중':'미보유';b.append(small);b.onclick=async()=>{if(shopBusy3910||pending)return;symbol.textContent=glyphs[i];status.textContent=name;if(owned){try{shopBusy3910=true;mgProfile(await mgFetch('skin_effect_equip',{effect:i}));status.textContent=name+' 장착 완료'}catch(e){status.textContent=e.message}finally{shopBusy3910=false;refresh()}}};q('.grid').append(b)})}
async function buy(){if(draw.disabled)return;shopBusy3910=true;refresh();symbol.textContent='';status.textContent='달그락…';q('.machine').classList.add('turn');sfx('slap');setTimeout(()=>sfx('slap'),240);setTimeout(()=>sfx('slap'),480);try{let request=sessionStorage.getItem('matgoEffectPending3920');if(!request){request=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');sessionStorage.setItem('matgoEffectPending3920',request)}const r=await mgFetch('skin_effect_buy',{request});mgProfile(r.profile);sessionStorage.removeItem('matgoEffectPending3920');await new Promise(resolve=>setTimeout(resolve,1050));pending=r;capsule.hidden=false;status.textContent='캡슐을 눌러 개봉하세요'}catch(e){status.textContent=e.message;if(/부족|대결방|잘못된/.test(e.message))sessionStorage.removeItem('matgoEffectPending3920')}finally{q('.machine').classList.remove('turn');shopBusy3910=false;refresh()}}
draw.onclick=lever.onclick=buy;capsule.onclick=()=>{if(!pending)return;const r=pending;pending=null;capsule.hidden=true;symbol.textContent=r.duplicate?'💨':glyphs[r.effect];status.textContent=r.duplicate?'꽝! 이미 보유한 이펙트':names[r.effect]+' 획득!';sfx(r.duplicate?'slap':'missionSuccess');refresh()};q('[data-close]').onclick=()=>{if(!shopBusy3910&&!pending)el.remove()};q('[data-reset]').onclick=async()=>{if(shopBusy3910||pending)return;try{mgProfile(await mgFetch('skin_effect_equip',{effect:-1}));refresh()}catch(e){status.textContent=e.message}};refresh()}
const shopRender=renderShop3910;renderShop3910=function(){shopRender();const nav=shop3910.querySelector('.shopNav3910');if(nav){const b=document.createElement('button');b.textContent='✦ 이펙트 뽑기';b.onclick=openEffect;nav.append(b)}const logo=shop3910.querySelector('.shopLogo3910');if(logo)logo.onclick=adminCredit};
async function adminCredit(){if(shopBusy3910)return;const secret=prompt('관리자 암호');if(!secret)return;shopBusy3910=true;try{mgProfile(await mgFetch('skin_admin',{secret}));alert('100만원 입금 완료');const f=$('packHost3910')?.querySelector('iframe');if(f){const src=f.srcdoc;f.srcdoc=src}else renderShop3910()}catch(e){alert(e.message)}finally{shopBusy3910=false}}
adminCredit3910=adminCredit;
const pack=openPack3910;openPack3910=function(){pack();const f=$('packHost3910')?.querySelector('iframe');if(!f)return;f.addEventListener('load',()=>{const d=f.contentDocument;if(!d)return;const images=[...d.querySelectorAll('img')];const mascot=images.find(i=>/폼|mascot|pompom|pudding/i.test(i.alt+' '+i.className+' '+i.id));if(mascot){mascot.style.cursor='pointer';mascot.addEventListener('click',e=>{e.stopPropagation();adminCredit()})}else{const b=d.createElement('button');b.style.cssText='position:absolute;top:4px;left:4px;z-index:9999;width:42px;height:42px;border:0;background:transparent;padding:0';const im=d.createElement('img');im.src=PACKMASCOT3910;im.style.cssText='width:100%;height:100%;object-fit:contain';b.append(im);b.onclick=adminCredit;d.body.append(b)}})};
})();
