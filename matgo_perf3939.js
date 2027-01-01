// v3.9.39 performance controls, after existing server-injected patches.
const oldLegendMode3939=setLegendMode3928;
function syncQuality3939(){
 document.documentElement.dataset.quality=legendMode3928;
 if(legendMode3928==='low'){
  cancelAnimationFrame(legendFrame3930);legendFrame3930=0;
  for(const c of document.querySelectorAll('.legendMotion3930')){c.width=1;c.height=1}
 }else startLegend3930();
}
setLegendMode3928=function(mode){oldLegendMode3939(mode);syncQuality3939()};
const oldLegendStart3939=startLegend3930;
startLegend3930=function(){if(legendMode3928==='high')oldLegendStart3939()};
const oldSettings3939=showSettings;
showSettings=function(...args){oldSettings3939(...args);const p=$('panel');if(mgOverlay!=='settings'||!p||p.querySelector('[aria-label="배경 효과 품질"]'))return;const row=document.createElement('div');row.innerHTML=legendSettings3928();const close=p.querySelector('.close398');if(close)close.before(row);else p.append(row)};
const oldMission3939=renderMission;let missionSig3939='';
renderMission=function(){const el=$('missionBox'),s=state;const sig=JSON.stringify([s?.mission,s?.cap?.map(a=>a.map(c=>c.id)),s?.ended,s?.missionDone,s?.matches,s?.go,s?.missionFirst,s?.ppuks,s?.round_id,el.clientWidth,el.clientHeight]);if(sig===missionSig3939)return;oldMission3939();missionSig3939=sig};
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(legendFrame3930);legendFrame3930=0;stopSounds()}else{syncQuality3939();mgPollSoon()}});
syncQuality3939();

/* Blur only the legendary background layer, not cards, text or controls.
   Keep the blur independent of the graphics quality setting. */
let legendBlur3939=0;
try{const v=Number(localStorage.getItem('matgoLegendBlur3939'));if(Number.isFinite(v))legendBlur3939=Math.max(0,Math.min(12,Math.round(v)))}catch(e){}
function setLegendBlur3939(value){
 const v=Number(value);if(!Number.isFinite(v))return;
 legendBlur3939=Math.max(0,Math.min(12,Math.round(v)));
 ambience3910.style.setProperty('filter',legendBlur3939?'blur('+legendBlur3939+'px)':'none','important');
 const out=document.getElementById('legendBlurValue3939');if(out)out.textContent=legendBlur3939===0?'선명하게':legendBlur3939+'px';
 try{localStorage.setItem('matgoLegendBlur3939',String(legendBlur3939))}catch(e){}
}
const priorSkinBlur3939=applySkin3910;
applySkin3910=function(...args){const result=priorSkinBlur3939(...args);ambience3910.style.setProperty('filter',legendBlur3939?'blur('+legendBlur3939+'px)':'none','important');return result};
const priorSettingsBlur3939=showSettings;
showSettings=function(...args){
 priorSettingsBlur3939(...args);
 const panel=$('panel'),settings=panel?.querySelector('.settings');
 if(!settings||settings.querySelector('#legendBlur3939'))return;
 const row=document.createElement('label');row.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:8px;width:100%';
 row.innerHTML='<span>전설 배경 흐림</span><input id="legendBlur3939" aria-label="전설 배경 흐림" type="range" min="0" max="12" step="1" value="'+legendBlur3939+'" style="flex:1;min-width:80px" oninput="setLegendBlur3939(this.value)"><output id="legendBlurValue3939" for="legendBlur3939">'+(legendBlur3939?legendBlur3939+'px':'선명하게')+'</output>';
 settings.append(row);
};
setLegendBlur3939(legendBlur3939);

function opponentBack3939(){
 const v=mgView;
 if(v&&Number.isInteger(v.me)&&Array.isArray(v.skins))return bySkin3910(v.skins[1-v.me])?.back||originalBack3910;
 return originalBack3910;
}
