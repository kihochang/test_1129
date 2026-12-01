let uid369=0;
function signature369(target,tier){if(!target||reduced5())return;const tiers=[['브론즈','#ae784c','#ffe2b5','#fff5e4',1,6],['실버','#8eacc9','#eefbff','#ffffff',2,10],['골드','#e9a814','#fff0a3','#ffffff',4,16],['플래티넘','#11cdb0','#baffed','#ffffff',5,20],['다이아몬드','#28a9ff','#bbf4ff','#ffffff',6,26],['마스터','#a753ed','#e8b7ff','#fff4ff',7,30],['그랜드마스터','#ff5749','#ffd66e','#fff7bc',8,36],['챌린저','#e994ff','#ffe55e','#72ffdf',9,44]];
const rainbow=['#ff638f','#ffe35a','#61ffbd','#51d9ff','#a97bff','#fff7d6'];const layer=document.createElement('div');layer.id='tierFxLayer';layer.style.setProperty('--fx',tiers[tier][1]);layer.style.setProperty('--fx2',tiers[tier][2]);document.body.append(layer);const colors=()=>tier===7?rainbow:[tiers[tier][1],tiers[tier][2],tiers[tier][3]];const random=(a,b)=>a+Math.random()*(b-a);
function spark(x,y,size,dx,dy,duration,color){let e=document.createElement('i');e.className='fxSpark';e.style.cssText=`left:${x-size/2}px;top:${y-size/2}px;width:${size}px;height:${size}px;--p:${color}`;layer.append(e);e.animate([{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'translate(0,0) scale(1)',offset:.14},{opacity:0,transform:`translate(${dx}px,${dy}px) rotate(105deg) scale(.1)`}],{duration,easing:'cubic-bezier(.17,.7,.22,1)'}).onfinish=()=>e.remove();}
function ring(x,y,size,delay){let e=document.createElement('i');e.className='fxRing';e.style.cssText=`left:${x}px;top:${y}px;width:${size}px;height:${size*.64}px`;layer.append(e);e.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.35)'},{opacity:.9,transform:'translate(-50%,-50%) scale(.8)',offset:.18},{opacity:0,transform:'translate(-50%,-50%) scale(2.1)'}],{duration:700,delay,easing:'ease-out',fill:'both'}).onfinish=()=>e.remove()}
let wingUid=++uid369*100;
function wings(x,y){
 if(tier<3)return;
 const id='deluxeWing'+(++wingUid), fire=tier===6, crystal=tier===4, fairy=tier===3, royal=tier===7;
 const main=royal?'#ffbf34':fire?'#ff521e':tiers[tier][1], light=royal?'#fff9ce':fire?'#ffda62':tiers[tier][2];
 const e=document.createElement('div');e.className='fxWings';e.style.left=x+'px';e.style.top=y+'px';const wingWidth=Math.min(184,Math.max(100,2*Math.min(x,innerWidth-x)-8));e.style.width=wingWidth+'px';e.style.height=wingWidth*132/184+'px';
 let shape='';
 if(fairy){
  const paths=['M84 91 C61 64 13 66 7 14 C37 13 74 36 84 91Z','M84 91 C57 88 13 87 22 57 C47 53 72 71 84 91Z','M83 90 C58 100 34 111 34 83 C55 77 74 83 83 90Z'];
  paths.forEach((p,i)=>shape+=`<path d="${p}" fill="url(#${id}g)" stroke="${light}" stroke-width="1.4"/><path d="M84 91 Q${37+i*8} ${39+i*21} ${12+i*11} ${17+i*32}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".8"/>`);
  for(let i=0;i<5;i++)shape+=`<path d="M${17+i*9} ${23+i*8} l3 5 5 2 -5 2 -3 5 -2 -5 -5 -2 5 -2Z" fill="#efffff" opacity=".8"/>`;
 } else if(crystal){
  // Long faceted crystal prisms form a sharp, fan-shaped wing, not feathers.
  const prisms=[[5,17,21,12,32,36],[21,3,35,9,45,34],[40,12,53,20,58,45],[8,49,24,39,45,61],[27,66,43,56,62,77],[48,36,61,29,73,64],[55,72,69,62,79,83]];
  prisms.forEach(([x,y,u,v,w,z],i)=>{
   const rx=84-i*.6,ry=94, mx=(x+u+w)/3,my=(y+v+z)/3;
   shape+=`<path d="M${rx} ${ry} L${x} ${y} L${u} ${v} L${w} ${z} Z" fill="url(#${id}g)" stroke="#d8fbff" stroke-width="1.2" stroke-linejoin="round"/><path d="M${rx} ${ry} L${x} ${y} L${mx} ${my} L${w} ${z}Z" fill="#0878db" opacity=".62"/><path d="M${x} ${y} L${u} ${v} L${mx} ${my} Z" fill="#fff" opacity=".88"/><path d="M${rx} ${ry} L${mx} ${my} L${u} ${v}" fill="none" stroke="#f3ffff" stroke-width="1.3"/><path d="M${x} ${y} L${mx} ${my} L${w} ${z}" fill="none" stroke="#9cecff" stroke-width=".8"/>`;
  });
  shape+=`<path d="M82 94 L64 52 L58 77 L42 71 L62 92Z" fill="#e5fcff" opacity=".8"/>`;
 } else if(fire){
  for(let i=0;i<8;i++){
   let tx=2+i*8,ty=8+i*8;
   shape+=`<path d="M83 94 C${42+i*2} ${90-i*3} ${tx-4} ${ty+38} ${tx} ${ty} Q${tx+9} ${ty+22} ${tx+23} ${ty+22} Q${tx+8} ${ty+6} ${tx+13} ${ty-4} C${tx+37} ${ty+25} ${tx+31} ${ty+48} 83 94Z" fill="url(#${id}g)" stroke="#ffe08a" stroke-width=".7"/><path d="M82 92 Q${tx+28} ${ty+36} ${tx+10} ${ty+18}" fill="none" stroke="#fff5b7" stroke-width="1.4" opacity=".8"/>`;
  }
 } else if(!royal){
  // Arcane crescent wings: crescent edges, scalloped membranes, floating runic gems.
  shape+=`<path d="M84 94 C59 70 21 78 8 34 Q2 20 11 5 Q16 36 38 39 Q25 22 38 10 Q40 35 57 49 Q50 28 64 22 Q61 45 79 69 Q93 77 84 94Z" fill="url(#${id}g)" stroke="#edc4ff" stroke-width="1.6" stroke-linejoin="round"/>
   <path d="M83 92 Q55 77 40 51 Q21 51 11 5 Q8 51 39 69 Q51 70 64 77Z" fill="#5422b4" opacity=".58"/>
   <path d="M83 91 Q52 63 11 5 M83 91 Q66 58 38 10 M83 91 Q79 62 64 22" fill="none" stroke="#f6d7ff" stroke-width="1.4"/>
   <path d="M83 94 Q54 105 22 91 Q35 89 31 74 Q46 88 58 76 Q61 89 83 94Z" fill="url(#${id}g)" stroke="#efc5ff" stroke-width="1.1"/>
   <path d="M84 93 Q45 85 16 55" fill="none" stroke="#fff0ff" stroke-width="2" stroke-linecap="round"/>
   <path d="M20 12 L25 22 L20 32 L15 22Z M49 20 L54 30 L49 40 L44 30Z M32 66 L36 73 L32 80 L28 73Z" fill="#fff1ff" stroke="#b66cf8" stroke-width="1"/>`;
 } else {
  // Challenger: three large celestial plumes, gold filigree and a second radiant feather row.
  const plumes=['M84 94 C43 77 5 52 3 9 C20 33 36 27 44 48 C53 66 74 77 84 94Z','M84 94 C63 61 36 25 41 2 C48 24 72 27 73 53 Q73 77 84 94Z','M84 94 C56 94 16 85 8 54 Q30 73 44 68 Q65 71 84 94Z'];
  plumes.forEach((p,i)=>shape+=`<path d="${p}" fill="url(#${id}g)" stroke="#fff4b0" stroke-width="1.6"/><path d="M83 93 Q${34+i*10} ${61+i*7} ${[4,42,9][i]} ${[11,4,56][i]}" stroke="#fffef1" stroke-width="1.6" fill="none"/>`);
  for(let i=0;i<8;i++){
   let tx=12+i*7,ty=25+i*6;
   shape+=`<path d="M83 94 Q${42+i*3} ${81-i*2} ${tx} ${ty} Q${tx+22} ${ty+4} ${tx+22} ${ty+20} Q${74+i*.3} ${82+i} 83 94Z" fill="url(#${id}g)" stroke="#fff8d5" stroke-width=".9"/><path d="M83 94 Q${tx+14} ${ty+25} ${tx+2} ${ty+3}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".9"/>`;
  }
  shape+=`<path d="M81 94 Q38 101 9 79 Q43 85 60 66 Q73 72 81 94Z" fill="url(#${id}g)" stroke="#ffefad" stroke-width="1.2"/><path d="M83 91 Q41 60 3 9 M83 91 Q53 29 41 2 M83 91 Q32 89 8 54" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.7"/>`;
  for(const [px,py] of [[14,18],[44,14],[25,60],[62,49]])shape+=`<path d="M${px} ${py-7} l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" fill="#fff" stroke="#ffe486" stroke-width=".6"/>`;
 }

 e.innerHTML=`<svg viewBox="0 0 184 132"><defs><linearGradient id="${id}g" x1="1" y1="1" x2="0" y2="0"><stop stop-color="${main}" stop-opacity=".45"/><stop offset=".35" stop-color="${main}" stop-opacity=".98"/><stop offset=".75" stop-color="${light}"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><g class="leftWing">${shape}</g><g transform="translate(184 0) scale(-1 1)"><g class="rightWing">${shape}</g></g></svg>`;
 layer.append(e);
 const left=e.querySelector('.leftWing'),right=e.querySelector('.rightWing');
 [left,right].forEach(g=>{g.style.transformOrigin='83px 94px';g.animate([{transform:'rotate(25deg) scale(.18,.72)'},{transform:'rotate(-7deg) scale(1.06,1)',offset:.26},{transform:'rotate(8deg) scale(.9,1)',offset:.42},{transform:'rotate(-4deg) scale(1,1)',offset:.63},{transform:'rotate(12deg) scale(.85,1)',offset:.8},{transform:'rotate(-10deg) scale(1.15,1.1)'}],{duration:1750,fill:'both',easing:'ease-in-out'})});
 e.animate([{opacity:0,transform:'translate(-50%,-71%) scale(.35)'},{opacity:1,transform:'translate(-50%,-71%) scale(1)',offset:.22},{opacity:1,transform:'translate(-50%,-72%) scale(1.04)',offset:.66},{opacity:0,transform:'translate(-50%,-91%) scale(1.18)'}],{duration:1800,fill:'both',easing:'ease-out'}).onfinish=()=>e.remove();
}
function richParticle(x,y,i,n,phase=0){
 const a=i/n*Math.PI*2+random(-.23,.23),rad=random(25,48+tier*8),c=colors()[i%colors().length];
 const px=x+Math.cos(a)*random(12,23),py=y+Math.sin(a)*random(12,21),dx=Math.cos(a)*rad,dy=Math.sin(a)*rad;
 let el=document.createElement('i');let fire=tier===6&&i%3!==0,shard=tier===4&&i%2===0,ray=tier>=5&&i%6===0;
 el.className=fire?'fxFireParticle':shard?'fxShard':ray?'fxRay':'fxSpark';
 let size=random(3,tier>=5?10:8),height=fire?size*2.4:ray?random(15,30):shard?size*1.5:size;
 el.style.cssText=`left:${px-size/2}px;top:${py-height/2}px;width:${ray?2:size}px;height:${height}px;--p:${c}`;layer.append(el);
 let rot=fire?Math.atan2(dx,-dy)*180/Math.PI:random(-130,130),d=random(750,1450)+tier*30;
 el.animate([{opacity:0,transform:`rotate(${rot}deg) scale(.35)`},{opacity:1,transform:`translate(${dx*.28}px,${dy*.28}px) rotate(${rot}deg) scale(1.2)`,offset:.18},{opacity:.88,transform:`translate(${dx*.8}px,${dy*.8-(fire?17:8)}px) rotate(${rot+22}deg) scale(.8)`,offset:.62},{opacity:0,transform:`translate(${dx}px,${dy+(fire?-45:24)}px) rotate(${rot+70}deg) scale(.12)`}],{duration:d,delay:phase,fill:'both',easing:'cubic-bezier(.12,.5,.3,1)'}).onfinish=()=>el.remove();
}
function signatureBurst(x,y){
 if(![4,5,7].includes(tier))return;
 const type=tier, n=type===4?17:type===5?21:30;
 const palette=type===7?rainbow:colors();
 // Second radial burst of substantial, clearly shaped particles, in addition to the original fine dust.
 for(let i=0;i<n;i++){
  const a=2*Math.PI*i/n+random(-.16,.16), r=random(43,type===7?105:86), dx=Math.cos(a)*r,dy=Math.sin(a)*r;
  const e=document.createElement('i'), c=palette[i%palette.length], size=random(6,type===7?13:11);
  e.className=type===4?'fxFacet':type===5?'fxRune':'fxCelestial';
  e.style.cssText=`left:${x-size/2}px;top:${y-size/2}px;width:${size}px;height:${size*(type===4?1.9:1)}px;--p:${c}`;
  if(type===5)e.innerHTML=`<svg viewBox="0 0 24 24"><path d="M12 1L23 12L12 23L1 12Z M12 5V19 M5 12H19" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
  layer.append(e);const rot=a*180/Math.PI+90;
  e.animate([{opacity:0,transform:`translate(0,0) rotate(${rot}deg) scale(.2)`},{opacity:1,transform:`translate(${dx*.45}px,${dy*.45}px) rotate(${rot}deg) scale(1.25)`,offset:.23},{opacity:.9,transform:`translate(${dx*.85}px,${dy*.85}px) rotate(${rot+65}deg) scale(.85)`,offset:.65},{opacity:0,transform:`translate(${dx}px,${dy+(type===4?22:-18)}px) rotate(${rot+140}deg) scale(.1)`}],{duration:random(900,1450),delay:230+i%5*50,fill:'both',easing:'cubic-bezier(.14,.65,.32,1)'}).onfinish=()=>e.remove();
 }
 // Each tier has a recognizably different impact: diamond star flash, master spiral, challenger radiant coronet.
 const f=document.createElement('div');f.className='signatureImpact';f.style.cssText=`left:${x}px;top:${y}px;--p:${palette[0]}`;
 let svg='';
 if(type===4){for(let i=0;i<8;i++)svg+=`<path d="M90 55 L87 33 L90 4 L93 33Z" fill="${i%2?'#88d9ff':'#fff'}" transform="rotate(${i*45} 90 55)"/>`;}
 if(type===5){for(let i=0;i<3;i++)svg+=`<path d="M90 55 C124 13 170 45 137 75 S55 95 33 63 S67 17 97 37" fill="none" stroke="${i%2?'#f6dbff':'#b65bff'}" stroke-width="${i===0?2.5:1.4}" stroke-linecap="round" transform="rotate(${i*120} 90 55)"/>`;}
 if(type===7){for(let i=0;i<12;i++)svg+=`<path d="M90 55 Q86 31 90 ${i%2?7:0} Q94 31 90 55Z" fill="${palette[i%palette.length]}" transform="rotate(${i*30} 90 55)"/>`;svg+='<ellipse cx="90" cy="55" rx="58" ry="26" fill="none" stroke="#fff6b4" stroke-width="2" stroke-dasharray="5 3"/>';}
 f.innerHTML=`<svg viewBox="0 0 180 110">${svg}</svg>`;layer.append(f);
 f.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.22) rotate(-18deg)'},{opacity:.95,transform:'translate(-50%,-50%) scale(.93) rotate(0deg)',offset:.23},{opacity:.55,transform:'translate(-50%,-50%) scale(1.18) rotate(18deg)',offset:.55},{opacity:0,transform:'translate(-50%,-50%) scale(1.6) rotate(45deg)'}],{duration:type===7?1350:1050,delay:130,fill:'both',easing:'ease-out'}).onfinish=()=>f.remove();
}
function burst(x,y){
 const n=[7,13,24,42,64,76,80,108][tier];
 signatureBurst(x,y);
 if(tier>=1)ring(x,y,tier>=3?59:43,0);
 if(tier>=3){ring(x,y,64,170);wings(x,y);}
 if(tier>=5){let sig=document.createElement('div');sig.className='fxSigil';sig.style.left=x+'px';sig.style.top=y+'px';sig.innerHTML=`<svg viewBox="0 0 100 67"><ellipse cx="50" cy="33.5" rx="43" ry="27" fill="none" stroke="${tiers[tier][2]}" stroke-width="1"/><path d="M50 5L88 47H12ZM50 62L88 20H12Z" fill="none" stroke="${tiers[tier][2]}" stroke-width="1.1" opacity=".7"/></svg>`;layer.append(sig);sig.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.4)'},{opacity:.95,transform:'translate(-50%,-50%) scale(1)',offset:.22},{opacity:0,transform:'translate(-50%,-50%) scale(1.8) rotate(40deg)'}],{duration:1300,fill:'both'}).onfinish=()=>sig.remove()}
 for(let i=0;i<n;i++)richParticle(x,y,i,n,i%3===0?180:0);
 if(tier>=3)for(let i=0;i<Math.floor(n*.32);i++)richParticle(x,y,i,Math.floor(n*.32),680+i%5*50);
}

const x=target.left+target.width/2,y=target.top+target.height/2;burst(x,y);const slot=document.elementFromPoint(x,y)?.closest('.mini');if(slot){const shield=slot.cloneNode(true),st=getComputedStyle(slot);shield.className='mini fxProtected';shield.style.cssText=`left:${target.left}px;top:${target.top}px;width:${target.width}px;height:${target.height}px;background:${st.backgroundColor};color:${st.color};font:${st.font};border-radius:${st.borderRadius};margin:0;padding:0`;layer.append(shield);}setTimeout(()=>layer.remove(),2400);}
