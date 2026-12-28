/* v3.9.29 — server-backed 별빛 서원, integrated with the existing Matgo shop. */
(() => {
'use strict';
const zodiac = [
  {
    "han": "자",
    "animal": "쥐",
    "name": "성화",
    "field": "별빛 벚꽃 정원",
    "color": "#a8caff",
    "accent": "#ff9ecb",
    "ambient": "petal",
    "card": "/art/wish3929/card-0.webp",
    "bg": "/art/wish3929/bg-0.webp",
    "resolution": "1672×941"
  },
  {
    "han": "축",
    "animal": "소",
    "name": "청림",
    "field": "청록 대나무 숲",
    "color": "#b7f87a",
    "accent": "#ffe3a0",
    "ambient": "leaf",
    "card": "/art/wish3929/card-1.webp",
    "bg": "/art/wish3929/bg-1.webp",
    "resolution": "1672×941"
  },
  {
    "han": "인",
    "animal": "호랑이",
    "name": "홍풍",
    "field": "붉은 단풍 계곡",
    "color": "#ff793b",
    "accent": "#ffdd70",
    "ambient": "maple",
    "card": "/art/wish3929/card-2.webp",
    "bg": "/art/wish3929/bg-2.webp",
    "resolution": "1672×941"
  },
  {
    "han": "사",
    "animal": "뱀",
    "name": "자련",
    "field": "보랏빛 등나무 연못",
    "color": "#c997ff",
    "accent": "#f4a8ff",
    "ambient": "wisteria",
    "card": "/art/wish3929/card-3.webp",
    "bg": "/art/wish3929/bg-3.webp",
    "resolution": "1672×941"
  },
  {
    "han": "오",
    "animal": "말",
    "name": "천마",
    "field": "구름 산맥",
    "color": "#b7e9ff",
    "accent": "#ffe9a5",
    "ambient": "cloud",
    "card": "/art/wish3929/card-4.webp",
    "bg": "/art/wish3929/bg-4.webp",
    "resolution": "1672×941"
  },
  {
    "han": "미",
    "animal": "양",
    "name": "화몽",
    "field": "수국 꽃 언덕",
    "color": "#ffb9e0",
    "accent": "#d8c5ff",
    "ambient": "flower",
    "card": "/art/wish3929/card-5.webp",
    "bg": "/art/wish3929/bg-5.webp",
    "resolution": "1672×941"
  },
  {
    "han": "신",
    "animal": "원숭이",
    "name": "도원",
    "field": "복숭아 폭포 숲",
    "color": "#ff9b80",
    "accent": "#ffe4a4",
    "ambient": "peach",
    "card": "/art/wish3929/card-6.webp",
    "bg": "/art/wish3929/bg-6.webp",
    "resolution": "1672×941"
  },
  {
    "han": "유",
    "animal": "닭",
    "name": "금명",
    "field": "여명 들판",
    "color": "#ffcf55",
    "accent": "#fff0bb",
    "ambient": "feather",
    "card": "/art/wish3929/card-7.webp",
    "bg": "/art/wish3929/bg-7.webp",
    "resolution": "1672×941"
  },
  {
    "han": "술",
    "animal": "개",
    "name": "송휘",
    "field": "등불 소나무 정원",
    "color": "#b8ee8c",
    "accent": "#ffd572",
    "ambient": "firefly",
    "card": "/art/wish3929/card-8.webp",
    "bg": "/art/wish3929/bg-8.webp",
    "resolution": "1672×941"
  },
  {
    "han": "해",
    "animal": "돼지",
    "name": "복연",
    "field": "분홍 연꽃 호수",
    "color": "#ff92c9",
    "accent": "#ffe081",
    "ambient": "lotus",
    "card": "/art/wish3929/card-9.webp",
    "bg": "/art/wish3929/bg-9.webp",
    "resolution": "1672×941"
  }
];
const firstId=36;
const glyphs=['✿','❋','✦','❀','✧','✿','❋','✦','✧','❀'];
zodiac.forEach((t,i)=>{
    const theme='wish-'+i;
    SKINS3910.push({id:firstId+i,tier:4,name:t.name+' · '+t.animal,color:t.color,glyph:glyphs[i],back:t.card,theme});
    BACKGROUNDS3910[theme]=t.bg;
});
// The old card pack still offers only its original 36 skins and rates.
window.packSkinList3910=()=>SKINS3910.slice(0,firstId);
const oldPackSnapshot=window.packSnapshot3910;
window.packSnapshot3910=()=>{const p=oldPackSnapshot();return {...p,owned:Object.fromEntries(Object.entries(p.owned).filter(([i])=>+i<firstId))}};

const oldDetail=mobileDetailHtml3910;
mobileDetailHtml3910=function(s){
    const html=oldDetail(s);
    return s?.id>=firstId?html.replace('레전드 · 5%','레전드 · 별빛 서원 전용'):html;
};
const css=document.createElement('style');
css.textContent=`
#wishHost3929{position:fixed;inset:0;z-index:2147483000;background:#0c1427;overflow:hidden;box-sizing:border-box;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);display:flex;min-width:0;min-height:0}
#wishHost3929 iframe{display:block;flex:1 1 0;width:0;min-width:0;height:100%;max-width:100%;border:0;background:#0c1427}
body:has(#wishHost3929){background:#0c1427!important}
#shop3910.shopPaged3910 .shopNav3910{grid-template-columns:repeat(4,minmax(0,1fr))!important;grid-auto-rows:auto!important}
#shop3910 .shopNav3910 button[data-wish]{background:linear-gradient(#fff6da,#e6c98c);color:#614324;font-weight:900;border-color:#a78342}
`;
document.head.append(css);

// The old legend renderer knows only its three original themes. Add restrained,
// color-matched particles for the ten new fields without touching their artwork.
const priorLegend=drawLegend3930;
drawLegend3930=function(canvas,t){
    const match=/^wish-(\d+)$/.exec(canvas.dataset.theme||'');
    if(!match)return priorLegend(canvas,t);
    const theme=zodiac[+match[1]];
    if(!theme)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const low=legendMode3928==='low';
    const d=Math.min(low?.75:1.25,devicePixelRatio||1,1440/w);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
        canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    }
    const ctx=canvas.getContext('2d');
    ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
    const n=h<240?(low?10:20):(low?24:54);
    for(let i=0;i<n;i++){
        const a=(i*.61803398875)%1,b=(i*.41421356237)%1,c=(i*.271828)%1;
        const x=((a+t*(.009+c*.008)+.012*Math.sin(t*.7+i))%1+1)%1*w;
        const fall=['petal','leaf','maple','wisteria','flower'].includes(theme.ambient);
        const y=((b+t*(fall?1:-1)*(.015+c*.017))%1+1)%1*h;
        const r=(1.3+c*2.5)*Math.max(.65,Math.min(1.4,h/450));
        ctx.save();ctx.translate(x,y);ctx.rotate(t*.18+i);
        ctx.globalAlpha=.22+.45*(.5+.5*Math.sin(t*1.4+i));
        ctx.fillStyle=i%3?theme.color:theme.accent;
        ctx.beginPath();ctx.ellipse(0,0,r,fall?r*.52:r,0,0,Math.PI*2);ctx.fill();ctx.restore();
    }
};

// Preserve the current first-player shared field rule, but identify each
// zodiac owner's actual card backs on the opposing player's screen.
const priorRender=render;
render=function(){
    priorRender();
    if(!state||!mgView?.skins||!Number.isInteger(mgView.me))return;
    const other=bySkin3910(mgView.skins[1-mgView.me]);
    if(other?.id>=firstId||equipped3910()?.id>=firstId){
        $('aiHand').querySelectorAll('img').forEach(img=>img.src=other?.back||originalBack3910);
    }
};

let buying=false;
const pendingKey='matgoWishPending3929:'+MG_ACCOUNT;
function pending(){
    try{
        const p=JSON.parse(sessionStorage.getItem(pendingKey)||'null');
        if(p&&['skin_wish_draw','skin_wish_fuse'].includes(p.action)&&[1,5].includes(p.count)&&/^[a-f0-9]{32}$/.test(p.request))return p;
    }catch(_){}
    return null;
}
function newRequest(action,count){
    const p={action,count,request:Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')};
    sessionStorage.setItem(pendingKey,JSON.stringify(p));
    return p;
}
function openWish(){
    if(shopBusy3910||mgAuth||$('wishHost3929')||$('packHost3910')||$('effectShop3920')||$('costumeHost3925'))return;
    const host=document.createElement('section');
    host.id='wishHost3929';
    const frame=document.createElement('iframe');
    frame.title='별빛 서원 · 십이지 소환';
    frame.allow='autoplay';
    frame.src='/art/wish3929/index.html?v=3932';
    host.append(frame);document.body.append(host);
}
window.matgoWishBridge3929={
    pending,
    lowQuality:()=>legendMode3928==='low',
    async profile(){
        const p=await mgFetch('profile');mgProfile(p);return p;
    },
    async purchase(action,count,recover=false){
        if(buying||shopBusy3910||mgAuth||!$('wishHost3929'))throw Error('진행 중인 작업을 마쳐 주세요.');
        if(!['skin_wish_draw','skin_wish_fuse'].includes(action)||![1,5].includes(count)||action==='skin_wish_fuse'&&count!==1)throw Error('잘못된 요청');
        let p=pending();
        if(p&&!recover)throw Error('이전 뽑기 결과를 먼저 확인해 주세요.');
        if(!p)p=newRequest(action,count);
        buying=true;shopBusy3910=true;
        try{
            const response=await fetch('/matgo/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...p,account:MG_ACCOUNT})});
            const data=await response.json();
            if(!response.ok||data.error){
                if(response.status===400)sessionStorage.removeItem(pendingKey);
                throw Error(data.error||'연결 오류. 이전 결과 확인으로 다시 시도해 주세요.');
            }
            if(!data.profile||!data.result)throw Error('응답 확인 실패. 이전 결과를 다시 확인해 주세요.');
            mgProfile(data.profile);
            sessionStorage.removeItem(pendingKey);
            return {...data,action:p.action,count:p.count};
        }finally{buying=false;shopBusy3910=false}
    },
    async equip(kind,value){
        if(buying||shopBusy3910||mgAuth||!$('wishHost3929'))throw Error('진행 중인 작업을 마쳐 주세요.');
        const actions={card:['skin_equip','skin'],background:['skin_wish_bg_equip','background'],effect:['skin_effect_equip','effect']};
        const rule=actions[kind];if(!rule||!Number.isInteger(value))throw Error('잘못된 요청');
        buying=true;shopBusy3910=true;
        try{const p=await mgFetch(rule[0],{[rule[1]]:value});mgProfile(p);return p}
        finally{buying=false;shopBusy3910=false}
    },
    async close(){
        if(buying)return;
        $('wishHost3929')?.remove();
        try{mgProfile(await mgFetch('profile'))}catch(e){shopNotice3910(e.message)}
        renderShop3910();
    }
};

const priorShop=renderShop3910;
renderShop3910=function(){
    if($('wishHost3929'))return;
    priorShop();
    const nav=shop3910.querySelector('.shopNav3910');
    if(!nav)return;
    if(!nav.querySelector('[data-wish]')){
        const b=document.createElement('button');
        b.dataset.wish='';b.textContent='✦ 별빛 서원';b.onclick=openWish;
        nav.append(b);
    }
    // Do not imply that the additional skins have the old pack's 5% rate.
    for(const el of shop3910.querySelectorAll('.tierHead3910 small,.mobileListHead3910 small,.shopGrid3910 h2 small')){
        el.textContent=el.textContent.replace('/36','/46');
        if((el.closest('.tierSection3910')?.classList.contains('tier4'))||
           (shopFilter3910===4&&el.closest('.mobileListHead3910'))){
            el.textContent=el.textContent.replace('등급 획득률 5%','카드팩 5% · 십이지 별빛 서원 전용').replace('· 5%','· 카드팩 5% / 십이지 전용');
        }
    }
    // Keep the added navigation row out of the collection's pagination area.
    if(shop3910.classList.contains('shopPaged3910'))requestAnimationFrame(()=>{if(!$('wishHost3929')&&!shop3910.hidden)layoutMobileShop3910()});
};
})();
