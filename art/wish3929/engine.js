
(function(root){
'use strict';
const TAU=Math.PI*2, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>1-Math.pow(1-clamp(t),3), smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const fract=v=>v-Math.floor(v), noise=i=>fract(Math.sin(i*127.1+31.7)*43758.5453);
class WishEngine {
 constructor(canvas,assets,themes,options={}){
  this.canvas=canvas;this.g=canvas.getContext('2d');this.assets=assets;this.themes=themes;
  this.sound=options.sound||(()=>{});this.onChange=options.onChange||(()=>{});
  this.state={money:0,common:0,rare:0,owned:Array(10).fill(0),slots:[false,false],stage:0,candidate:0,sound:true};
  this.screen='lobby';this.seq=null;this.batch=null;this.clock=0;this.buttons=[];this.sprites=new Map();this.catalogScroll=0;this.backgroundOnly=false;this.resize(1280,720,1);
 }
 resize(width,height,dpr=1){
  this.width=width;this.height=height;this.portrait=height>width*1.14;
  this.H=this.portrait?1080*height/width:1080;this.W=this.portrait?1080:1080*width/height;
  this.scale=width/this.W;this.pixelRatio=dpr;this.canvas.width=Math.round(width*dpr);this.canvas.height=Math.round(height*dpr);
  this.g.setTransform(this.canvas.width/this.W,0,0,this.canvas.height/this.H,0,0);
  this.g.imageSmoothingEnabled=true;this.g.imageSmoothingQuality='high';this.layout=this.makeLayout();
 }
 makeLayout(){
  const W=this.W,H=this.H,p=this.portrait,water=this.poolFrame(0);
  const touch=44/this.scale, pad=p?52:70;
  const tabH=Math.max(p?115:95,touch), tabGap=p?24:30;
  const secondRow=!p&&W<1500;
  const tabW=p?480:Math.min(344,(W-(secondRow?2*pad:780)-tabGap)/2);
  const tabY=p?178:secondRow?125:25;
  const footerH=Math.max(p?87:65,touch), footerY=H-footerH-22;
  const mainH=Math.max(112,touch), mainY=footerY-20-mainH;
  return {
   footerH,footerY,
   W,H,p,centre:{x:W*.55,y:p?water.y-90:H*.47},water,
   tabs:[{x:W/2-tabGap/2-tabW,y:tabY,w:tabW,h:tabH},{x:W/2+tabGap/2,y:tabY,w:tabW,h:tabH}],
   main:p?{x:130,y:H-390,w:820,h:130}:{x:W*.55-250,y:mainY,w:500,h:mainH},
   stock:p?{x:90,y:H-620,w:900,h:130}:{x:W*.55-Math.min(900,W*.52)/2,y:Math.min(H-350,mainY-130),w:Math.min(900,W*.52),h:110},
   candidate:p?{x:64,y:H*(H<1900?.43:.54),w:952,h:H<1900?200:280}:{x:W-292,y:H*.29,w:230,h:365},
   slots:p?[{x:W*.30,y:H*.39},{x:W*.74,y:H*.39}]:[{x:W*.405,y:H*.51},{x:W*.705,y:H*.51}],
   gate:{x:W*(p?.52:.55),y:p?H*.345:H*.435,h:p?Math.min(650,H*.31):560},
   pad
  };
 }
 sceneTransform(stage,camera=0){
  const im=stage?this.assets.fusion:this.assets.pond;
  if(this.portrait){
   const base=this.W/im.width,zoom=1+camera*(stage?.40:.12);
   const u=stage?904/1672:1005/1672,v=stage?405/941:496/941;
   const px=u*this.W,py=this.H*.17+v*im.height*base;
   return {x:px-px*zoom,y:py+(this.H*.17-py)*zoom,scale:base*zoom};
  }
  const base=Math.max(this.W/im.width,this.H/im.height);
  const zoom=1+camera*.045,px=this.W*.54,py=this.H*.48;
  const bx=(this.W-im.width*base)/2,by=(this.H-im.height*base)/2;
  return {x:px+(bx-px)*zoom,y:py+(by-py)*zoom,scale:base*zoom};
 }
 projectScenePoint(stage,u,v,camera=0){
  const im=stage?this.assets.fusion:this.assets.pond;
  const f=this.sceneTransform(stage,camera);
  return {x:f.x+u*im.width*f.scale,y:f.y+v*im.height*f.scale};
 }
 poolFrame(camera=0){
  // Calibrated to the inside water ellipse in the 1672 x 941 source illustration.
  const centre=this.projectScenePoint(0,1005/1672,496/941,camera);
  const f=this.sceneTransform(0,camera),im=this.assets.pond;
  return {...centre,rx:im.width*(345/1672)*f.scale,ry:im.height*(52/941)*f.scale};
 }
 castPosition(t){
  const q=this.seq,l=this.layout,k=clamp(t/.82),c=l.centre,w=l.water;
  const startY=c.y+Math.sin((q.startClock||0)*1.4)*6;
  return {
   x:lerp(c.x,w.x,k)+Math.sin(k*Math.PI)*l.W*.018,
   y:lerp(startY,w.y,k)-Math.sin(k*Math.PI)*(l.p?l.W*.18:l.H*.22),
   size:lerp(l.p?330:250,62,smooth(k)),
   alpha:1-clamp((k-.93)/.07),rotation:k*.25
  };
 }
 pearlAccents(x,y,size,t,alpha=1){
  // A brief surface sheen and four small glints keep the pearl restrained.
  const phase=fract((t+.4)/4.2),u=phase*4.2/1.1;
  if(u<1){
   const key='pearl-sheen';
   if(!this.sprites.has(key))this.sprites.set(key,this.canvasFactory(256,256));
   const surface=this.sprites.get(key),ctx=surface.getContext('2d');
   ctx.clearRect(0,0,256,256);ctx.save();
   ctx.drawImage(this.assets.rare,0,0,256,256);
   ctx.globalCompositeOperation='source-in';
   ctx.translate(128,128);ctx.rotate(-.4);
   const at=-190+u*380,band=ctx.createLinearGradient(at-35,0,at+35,0);
   band.addColorStop(0,'#fff5df00');band.addColorStop(.35,'#fff8e970');band.addColorStop(.5,'#fffdf3dd');band.addColorStop(.65,'#fff8e970');band.addColorStop(1,'#fff5df00');
   ctx.fillStyle=band;ctx.fillRect(-256,-256,512,512);ctx.restore();
   this.image(surface,x-size/2,y-size/2,size,size,alpha*Math.sin(u*Math.PI)*.35);
  }
  for(let i=0;i<4;i++){
   const a=-.7+i*1.65,r=size*(.39+(i%2)*.035);
   const brightness=Math.pow(Math.max(0,Math.sin(t*1.6+i*1.8)),5)*.56*alpha;
   this.spark(x+Math.cos(a)*r,y+Math.sin(a)*r,Math.max(3.5,1.8/this.scale),'#fff3de',brightness,.2);
  }
 }
 sealFrame(camera=0){
  const c=this.projectScenePoint(1,904/1672,405/941,camera),f=this.sceneTransform(1,camera);
  const radius=this.assets.fusion.width*(205/1672)*f.scale;
  return {...c,r:radius,d:radius/.44,ports:[{x:c.x-radius*1.16,y:c.y+radius*.35},{x:c.x+radius*1.16,y:c.y+radius*.35}]};
 }

 sealDevice(frame,rotation=0,opening=0,charge=0,alpha=1,withCore=true){
  const g=this.g,im=this.assets.seal,{x,y,r,d}=frame;if(!im)return;
  const o=smooth(clamp(opening));
  g.save();g.globalAlpha*=alpha;g.translate(x,y);
  // Draw the original artwork exactly once, pivoting on its central jewel.
  // Open by smoothly shrinking/fading the intact disk, not by clipping petals.
  g.save();g.rotate(rotation);g.scale(1-o*.28,1-o*.28);
  this.image(im,-d*619/1254,-d*618/1254,d,d,1-o);
  if(charge>0){
   for(let i=0;i<6;i++){
    const a=-Math.PI/2+i*TAU/6;
    if(charge>i/6){this.glow(Math.cos(a)*r*.86,Math.sin(a)*r*.86,r*.10,'#f4dbc0',.45*(1-o));}
   }
  }
  g.restore();g.restore();
 }

 coreAbsorption(frame,t){
  let power=0;
  for(const dock of [.62,1.26]){
   const elapsed=t-dock;if(elapsed<0||elapsed>.55)continue;
   power+=Math.sin(clamp(elapsed/.55)*Math.PI)*.72;
  }
  this.sealCore(frame,Math.min(1,power));
 }

 shadowEllipse(x,y,rx,ry,alpha=.38){
  const g=this.g;g.save();g.translate(x,y);g.scale(1,ry/rx);
  const a=g.createRadialGradient(0,0,0,0,0,rx);a.addColorStop(0,'#020c22c9');a.addColorStop(1,'#020c2200');
  g.globalAlpha*=alpha;g.fillStyle=a;g.fillRect(-rx,-rx,rx*2,rx*2);g.restore();
 }

 focusStage(x,y,r,strength){
  const g=this.g;g.save();const a=g.createRadialGradient(x,y,r*.5,x,y,r*2.8);
  a.addColorStop(0,'#02071500');a.addColorStop(.45,'#02071530');a.addColorStop(1,'#020715dc');g.globalAlpha*=strength;
  g.fillStyle=a;g.fillRect(0,0,this.W,this.H);g.restore();
 }

 waterRefraction(t,amount){
  const g=this.g,w=this.layout.water,im=this.assets.pond;
  const sx=im.width*1005/1672,sy=im.height*496/941,rx=im.width*345/1672,ry=im.height*52/941;
  g.save();g.beginPath();g.ellipse(w.x,w.y,w.rx*.97,w.ry*.95,0,0,TAU);g.clip();
  for(let j=0;j<22;j++){
   const k=j/22,offset=Math.sin(k*18-t*11)*amount*rx*.028;
   g.drawImage(im,sx-rx+offset,sy-ry+k*ry*2,rx*2,ry*2/22+1,w.x-w.rx,w.y-w.ry+k*w.ry*2,w.rx*2,w.ry*2/22+1);
  }
  g.restore();
 }

 contactBurst(x,y,r,t,colour='#d7ece5'){
  const k=clamp(t/.28);if(k>=1)return;
  const g=this.g;g.save();g.globalAlpha*=Math.sin(k*Math.PI)*.8;g.strokeStyle=colour;g.lineWidth=Math.max(2,1.4/this.scale);
  for(let i=0;i<10;i++){
   const a=i*TAU/10,start=r*(.18+k*.5),end=start+r*.18*(1-k);
   g.beginPath();g.moveTo(x+Math.cos(a)*start,y+Math.sin(a)*start*.65);g.lineTo(x+Math.cos(a)*end,y+Math.sin(a)*end*.65);g.stroke();
  }
  g.restore();
 }

 cardBack(x,y,h,widthFactor=1,angle=0,alpha=1){
  const g=this.g,w=h*.595;g.save();g.globalAlpha*=alpha;g.translate(x,y);g.rotate(angle);g.scale(Math.max(.015,widthFactor),1);
  const fill=g.createLinearGradient(-w/2,-h/2,w/2,h/2);fill.addColorStop(0,'#133d47');fill.addColorStop(.5,'#285b5a');fill.addColorStop(1,'#0b2637');
  this.panel(-w/2,-h/2,w,h,fill,'#e5cc94',16);
  this.rounded(-w/2+12,-h/2+12,w-24,h-24,10);g.strokeStyle='#e4d5b966';g.lineWidth=1;g.stroke();
  this.lotus(0,0,w*.31,'#e6d4a7');g.restore();
 }

 setProfile(profile){
  this.state.money=profile.money;
  this.state.common=profile.wish?.common??0;
  this.state.rare=profile.wish?.rare??0;
  this.state.owned=Array.from({length:10},(_,i)=>profile.owned?.[36+i]??0);
  this.state.equipped=profile.equipped;
 }
 // The server has already committed these results. Local changes only drive the reveal.
 startPaid(action,count,response){
  const {result,profile}=response;
  this.finalProfile=profile;
  this.setProfile(profile);
  this.state.common=result.before.common;
  this.state.rare=result.before.rare;
  this.state.stage=action==='skin_wish_fuse'?1:0;
  this.state.slots=[false,false];
  this.backgroundOnly=false;
  if(action==='skin_wish_fuse'){
   this.state.rare-=2;
   const index=result.index??-1;
   if(result.outcomes[0]==='legend')this.state.owned[index]=Math.max(0,this.state.owned[index]-1);
   this.seq={kind:'fusion',outcome:result.outcomes[0],index,t:0,duplicate:!!result.duplicate,rewardCommitted:false};
  }else if(count===5){
   this.batch={total:5,active:true,planned:result.outcomes.map(outcome=>({outcome})),results:[],summaryTime:0,paid:500000};
   this.seq={kind:'draw',outcome:'sealed',t:0,startClock:this.clock,rewardCommitted:false,batchCast:true};
  }else{
   this.seq={kind:'draw',outcome:result.outcomes[0],t:0,startClock:this.clock,rewardCommitted:false};
  }
  this.screen='sequence';
  this.play(action==='skin_wish_fuse'?'click':'cast');
 }
 syncFinalProfile(){
  if(this.finalProfile){this.setProfile(this.finalProfile);this.finalProfile=null;}
 }

 finishSequence(){
  const q=this.seq;if(!q)return;
  q.t=this.duration();
  if(q.batchCast&&this.batch?.active){
   q.rewardCommitted=true;this.batch.summaryTime=0;this.screen='batch-summary';this.seq=null;
  }else{this.revealOutcome();this.screen='prize';}
 }

 drawBatchSummary(){
  const {W,H,p}=this.layout,g=this.g,b=this.batch;
  const shade=g.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#241e34f2');shade.addColorStop(.45,'#18343ae8');shade.addColorStop(1,'#101f30fa');
  g.fillStyle=shade;g.fillRect(0,0,W,H);
  this.glow(W*.28,H*.40,W*.36,'#a8e3d0',.14);
  this.glow(W*.73,H*.46,W*.30,'#f1bfd2',.15);
  for(const side of[-1,1]){
   const cy=H*.155,cx=W/2+side*W*.32;g.save();g.strokeStyle='#dfcda565';g.lineWidth=1.3;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx-side*W*.10,cy);g.stroke();this.spark(cx,cy,5,'#f0d7a9',.8);g.restore();
  }
  this.lotus(W/2,H*.08,p?45:36,'#e5c990');
  this.text('다섯 소원의 선물',W/2,H*.155,Math.max(p?56:59,23/this.scale),'#f3dba8','center',true);
  this.text(`5회 뽑기 · 50만원 · ${b.results.length}/5 공개`,W/2,H*.218,Math.max(25,13/this.scale),'#aebfc3','center');
  const cols=p?3:5,cw=W*(p?.84:.87)/cols,ch=p?H*.19:H*.39,top=p?H*.29:H*.29;
  for(let i=0;i<5;i++){
   const row=Math.floor(i/cols),count=Math.min(cols,5-row*cols),col=i%cols;
   const x=W/2-count*cw/2+col*cw+8,y=top+row*(ch+24);
   const progress=clamp((b.summaryTime-(.25+i*.34))/.42);
   this.rewardCard(b.planned[i],i,{x,y,w:cw-16,h:ch},progress);
  }
  const done=!b.active;
  this.text(done?`현재 일반 ${this.state.common}/5 · 빛나는 구슬 ${this.state.rare}개`:'소원을 하나씩 열고 있어요',W/2,H*.76,Math.max(27,14/this.scale),'#d8cfba','center');
  this.summonButton('main',{x:W/2-(p?380:260),y:H*.83,w:p?760:520,h:p?118:Math.max(100,44/this.scale)},done?'확인':'공개 중',done?'구슬 뽑기로 돌아가기':'잠시만 기다려주세요',!done);
 }

 sealCore(frame,power=0,coverage=1,alpha=1){
  if(coverage<=0||power<=0)return;
  const g=this.g,{x,y,r}=frame;
  g.save();g.globalAlpha*=alpha*coverage*power*.42;g.translate(x,y);
  const light=g.createRadialGradient(0,0,0,0,0,r*.15);
  light.addColorStop(0,'#fff7e6');light.addColorStop(.45,'#f5c6dc');light.addColorStop(1,'#f5c6dc00');
  g.fillStyle=light;g.fillRect(-r*.18,-r*.18,r*.36,r*.36);g.restore();
 }

 fusionInput(frame,index,t){
  const start=index?.72:.08,dock=start+.54,port=frame.ports[index];
  const k=smooth((t-start)/.54),sink=clamp((t-dock)/.28);
  return {dock,sink,x:lerp(port.x,frame.x,k),y:lerp(port.y,frame.y,k)-Math.sin(k*Math.PI)*frame.r*.20-sink*frame.r*.035,size:frame.r*lerp(.50,.36,k)*lerp(1,.82,ease(sink)),alpha:1-smooth((sink-.65)/.35),visible:sink<1};
 }

 applyDrawOutcome(outcome){
  if(outcome==='rare')this.state.rare++;
  else if(outcome==='refined'){this.state.common-=4;this.state.rare++;}
  else this.state.common++;
 }

 revealBatchItem(){
  const batch=this.batch,index=batch.results.length;
  if(index>=batch.total)return;
  const item=batch.planned[index];
  batch.results.push(item);
  this.applyDrawOutcome(item.outcome);this.notify();
  this.play(item.outcome==='common'?'click':'material');
 }

 rewardCard(item,index,rect,progress){
  const {x,y,w,h}=rect,g=this.g,front=progress>=.5;
  const rare=front&&item.outcome!=='common',exchanged=front&&item.outcome==='refined';
  const ink=exchanged?'#555176':rare?'#74465a':'#2b6158';
  const gold=rare?'#b38a66':'#9eaa78',soft=rare?'#fff4df':'#eef9e8';
  const face=Math.max(.015,Math.abs(Math.cos(progress*Math.PI)));
  g.save();g.translate(x+w/2,y+h/2);g.scale(face,1);g.translate(-w/2,-h/2);
  const fill=g.createLinearGradient(0,0,w,h);
  const palette=!front?['#294a50','#16363e','#102b38']:exchanged?['#f5eff4','#dcd8ed','#b4c1d8']:rare?['#fff1dc','#f4d5d9','#dcb5c5']:['#edf7e8','#c9e5d7','#9dcabe'];
  palette.forEach((c,i)=>fill.addColorStop(i/2,c));
  this.panel(0,0,w,h,fill,front?'#e4d5aa':'#a0c5bd',25);
  this.rounded(8,8,w-16,h-16,19);g.strokeStyle=front?'#fff9e6d9':'#b1d5cf44';g.lineWidth=1.4;g.stroke();
  if(!front){
   this.rounded(17,17,w-34,h-34,14);g.strokeStyle='#b1d5cf44';g.lineWidth=1;g.stroke();
   this.lotus(w/2,h*.46,Math.min(w,h)*.21,'#b5c7bd');
   this.text('소원',w/2,h*.78,Math.max(25,13/this.scale),'#a6bdbb','center',true);
   g.restore();return;
  }
  const floret=(px,py,r)=>{
   g.save();g.translate(px,py);g.fillStyle=soft;g.strokeStyle=gold;g.lineWidth=.9;
   for(let i=0;i<5;i++){g.save();g.rotate(i*TAU/5);g.beginPath();g.ellipse(0,-r*.48,r*.29,r*.55,0,0,TAU);g.fill();g.stroke();g.restore();}
   g.fillStyle=gold;g.beginPath();g.arc(0,0,r*.16,0,TAU);g.fill();g.restore();
  };
  const leaf=(px,py,angle,length)=>{
   g.save();g.translate(px,py);g.rotate(angle);g.fillStyle=rare?'#dbc09a9c':'#85b6a89c';g.strokeStyle=gold;g.lineWidth=.8;
   g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-length*.38,-length*.5,-length*.22,-length*.86,0,-length);g.bezierCurveTo(length*.36,-length*.65,length*.25,-length*.28,0,0);g.fill();g.stroke();g.restore();
  };
  // A curved display niche, with all decoration kept inside its own reward card.
  g.save();this.rounded(13,13,w-26,h-26,15);g.clip();
  const glaze=g.createLinearGradient(0,0,w,h*.65);glaze.addColorStop(0,'#fffdf577');glaze.addColorStop(1,'#ffffff00');g.fillStyle=glaze;g.fillRect(0,0,w,h*.65);
  const ax=w*.16,aw=w*.68,ay=h*.17,ah=h*.45;
  const niche=g.createLinearGradient(0,ay,0,ay+ah);niche.addColorStop(0,'#fffef952');niche.addColorStop(.7,rare?'#e3b5c028':'#7fbbac20');niche.addColorStop(1,'#fff8e75c');
  this.rounded(ax,ay,aw,ah,[aw/2,aw/2,20,20]);g.fillStyle=niche;g.fill();g.strokeStyle=rare?'#c9a08786':'#8cae8e99';g.lineWidth=1.5;g.stroke();
  this.rounded(ax+7,ay+7,aw-14,ah-14,[(aw-14)/2,(aw-14)/2,15,15]);g.strokeStyle='#fffbecb0';g.lineWidth=1;g.stroke();
  for(const side of[-1,1]){
   const sx=w*(side<0?.085:.915),sy=h*.55;
   g.strokeStyle=gold;g.lineWidth=1.2;g.beginPath();g.moveTo(sx,sy);g.bezierCurveTo(sx-side*w*.06,h*.40,sx+side*w*.015,h*.28,sx-side*w*.015,h*.235);g.stroke();
   for(let j=0;j<3;j++)leaf(sx-side*w*.012,sy-j*h*.075,side*(.5+j*.13),w*.075);
   floret(sx-side*w*.01,h*.235,w*.042);
  }
  for(const side of[-1,1]){
   const px=side<0?w*.07:w*.93;
   g.strokeStyle=gold;g.lineWidth=1.3;g.beginPath();g.moveTo(px+side*w*.075,h*.10);g.quadraticCurveTo(px,h*.10,px,h*.155);g.stroke();
   floret(px,h*.105,w*.026);
  }
  g.restore();
  const numW=Math.min(w*.22,76),numH=Math.max(30,15/this.scale);
  this.panel(w*.085,h*.035,numW,numH,rare?'#fdf0e6cc':'#edf9ebcc',gold,numH/2);
  this.text(String(index+1).padStart(2,'0'),w*.085+numW/2,h*.035+numH/2,Math.max(22,11/this.scale),ink,'center');
  const size=Math.min(w*.76,h*.46),cx=w/2,cy=h*.395,base=cy+size*.40;
  this.glow(cx,cy,size*.61,rare?'#fff5ce':'#f3fff0',rare?.45:.28);
  const pedestal=g.createLinearGradient(0,base-size*.07,0,base+size*.10);pedestal.addColorStop(0,'#fff7df');pedestal.addColorStop(.55,rare?'#d5b59a':'#a7c8af');pedestal.addColorStop(1,rare?'#b68776':'#75a799');
  g.beginPath();g.ellipse(cx,base+size*.025,size*.40,size*.095,0,0,TAU);g.fillStyle=pedestal;g.fill();g.strokeStyle=gold;g.lineWidth=1.2;g.stroke();
  this.ring(cx,base-size*.01,size*.36,size*.060,.75,'#fff9e8');
  this.shadowEllipse(cx,base-size*.015,size*.25,size*.045,.20);
  this.pearl(rare?1:0,cx,cy,size);
  if(rare)this.pearlAccents(cx,cy,size,this.clock+index,.50);
  // A separate enamel nameplate replaces the plain translucent rectangle.
  const px=w*.08,py=h*.655,pw=w*.84,ph=h*.285;
  const enamel=g.createLinearGradient(0,py,0,py+ph);enamel.addColorStop(0,'#fff8e9e6');enamel.addColorStop(1,rare?'#edd3d6df':'#d5eadee6');
  this.panel(px,py,pw,ph,enamel,rare?'#c7a284':'#9caf87',19);
  this.rounded(px+5,py+5,pw-10,ph-10,14);g.strokeStyle='#fffaf4c9';g.lineWidth=1;g.stroke();
  floret(cx,py,w*.038);
  this.text(exchanged?'자동 교환':rare?'빛나는 구슬':'일반 구슬',cx,h*.726,Math.max(27,13/this.scale),ink,'center',true);
  const pillW=w*.40,pillH=Math.max(h*.10,20/this.scale),pillY=h*.80;
  this.panel(cx-pillW/2,pillY,pillW,pillH,exchanged?'#73708f':rare?'#9a6178':'#527f70','#f9ead1',pillH/2);
  this.text('+1',cx,pillY+pillH/2,Math.max(34,17/this.scale),'#fff6df','center',true);
  for(const side of[-1,1]){
   g.strokeStyle=gold;g.lineWidth=1;g.beginPath();g.moveTo(cx+side*w*.245,h*.853);g.lineTo(cx+side*w*.325,h*.853);g.stroke();
   this.spark(cx+side*w*.34,h*.853,w*.012,soft,.9);
  }

  g.restore();
 }

 notify(){this.onChange(this.state)}
 play(cue){if(this.state.sound)this.sound(cue)}
 act(id){
  if(id==='sound'){this.state.sound=!this.state.sound;this.notify();return}
  if(id==='skip'&&this.seq&&this.screen==='sequence'){this.play('hush');this.finishSequence();return}
  if(id==='back-result'&&this.screen==='prize'){this.backgroundOnly=!this.backgroundOnly;return}
  if(this.screen==='batch-summary'){if(id==='main'&&!this.batch.active){this.batch=null;this.seq=null;this.screen='lobby';}return}
  if(id==='batch5')return
  if(id==='main'){
   if(this.screen==='prize'){this.revealOutcome();this.seq=null;this.screen='lobby';this.backgroundOnly=false;return}
   if(this.screen!=='lobby')return;
   return;
  }
  if(this.screen==='sequence'||this.screen==='ready')return;
  if(id==='to-draw'&&['lobby','prize'].includes(this.screen)){this.state.stage=0;this.seq=null;this.screen='lobby';this.backgroundOnly=false;this.play('click');return}
  if(id==='close'){this.screen='lobby';return}
  if(id==='catalog'){this.screen='catalog';return}
  if(id==='rules'){this.screen='rules';return}
  if(id.startsWith('choose-')){this.state.candidate=Number(id.slice(7));this.seq={kind:'fusion',outcome:'legend',index:this.state.candidate,t:7,preview:true};this.screen='prize';this.backgroundOnly=false;return}
  if(id.startsWith('stage-')){this.state.stage=Number(id.slice(6));this.screen='lobby';this.play('click');return}
  
 }
 revealOutcome(){
  const q=this.seq;
  if(!q||q.rewardCommitted||q.preview||q.batchCast)return;
  // Reveal the server-committed reward exactly once in this animation.
  q.rewardCommitted=true;
  if(q.kind==='draw')this.applyDrawOutcome(q.outcome);
  else if(q.kind==='fusion'){
   if(q.outcome==='legend'){this.state.owned[q.index]++;this.state.candidate=q.index;}
   else this.state.rare++;
  }
  this.syncFinalProfile();this.notify();
 }
 duration(){if(this.seq?.batchCast)return 2.82;return this.seq?.kind==='draw'?(this.seq.outcome==='common'?3.65:4.55):this.seq?.outcome==='legend'?7.1:5.05}
 update(dt){
  const step=Math.min(dt,.1);this.clock+=step;
  if(this.screen==='batch-summary'&&this.batch?.active){
   const b=this.batch;b.summaryTime+=step;
   while(b.results.length<5&&b.summaryTime>=.25+b.results.length*.34+.21)this.revealBatchItem();
   if(b.results.length===5&&b.summaryTime>=2.10){b.active=false;this.syncFinalProfile();}
   return;
  }
  if(this.screen!=='sequence'||!this.seq)return;
  const q=this.seq,before=q.t;q.t+=step;
  const events=q.kind==='draw'?[[.82,'splash'],[1.16,'suspense'],[1.70,'gear'],[2.18,'gear'],[2.50,'hush'],[2.82,q.batchCast?'hush':q.outcome==='common'?'settle':'material']]:[[.62,'lock'],[1.26,'lock'],[1.72,'gear'],[2.12,'gear'],[2.52,'gear'],[2.94,'hush'],[3.55,q.outcome==='legend'?'impact':'fail'],[3.98,q.outcome==='legend'?'whoosh':'click'],[4.62,q.outcome==='legend'?'reveal':'click']];
  for(const [time,cue]of events)if(before<time&&q.t>=time)this.play(cue);
  if(q.t>=this.duration())this.finishSequence();
 }
 text(s,x,y,size=30,color='#fff2d9',align='left',serif=false,alpha=1){const g=this.g;g.save();g.globalAlpha*=clamp(alpha);g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';g.font=`${size}px ${serif?'WishSerif':'WishSans'}, 'Noto Sans CJK KR', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif`;g.fillText(s,x,y);g.restore()}
 rounded(x,y,w,h,r=16){const g=this.g;g.beginPath();g.roundRect(x,y,w,h,r)}
 panel(x,y,w,h,fill='rgba(12,19,38,.78)',stroke='rgba(225,193,143,.45)',r=18){const g=this.g;g.save();this.rounded(x,y,w,h,r);g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=1.2;g.stroke();g.restore()}
 button(id,r,label,options={}){
  const g=this.g,disabled=!!options.disabled;g.save();g.globalAlpha*=disabled?.42:1;
  if(options.gold){const grad=g.createLinearGradient(r.x,r.y,r.x,r.y+r.h);grad.addColorStop(0,'#fff1c6');grad.addColorStop(.38,'#ebc980');grad.addColorStop(1,'#ba8746');this.panel(r.x,r.y,r.w,r.h,grad,'#ffdf9e',options.r||18);this.rounded(r.x+4,r.y+4,r.w-8,r.h-8,(options.r||18)-3);g.strokeStyle='#fff4d48c';g.lineWidth=1;g.stroke();}
  else {this.panel(r.x,r.y,r.w,r.h,options.fill||'rgba(17,24,44,.80)',options.active?'#edcf94':'#b59a745c',options.r||14);if(options.active){this.rounded(r.x+2,r.y+2,r.w-4,r.h-4,options.r||14);g.strokeStyle='#edcf94';g.lineWidth=2;g.stroke();}}
  this.text(label,r.x+r.w/2,r.y+r.h*(options.sub?.40:.5),options.size||29,options.gold?'#4c341e':options.active?'#ffe7b5':'#d3c8bf','center',options.serif||false);
  if(options.sub)this.text(options.sub,r.x+r.w/2,r.y+r.h*.76,options.subSize||19,options.gold?'#72542f':'#ab9ba0','center');
  g.restore();this.buttons.push({id,...r,label,disabled});
 }
 image(image,x,y,w,h,alpha=1){if(!image)return;const g=this.g;g.save();g.globalAlpha*=clamp(alpha);g.drawImage(image,x,y,w,h);g.restore()}
 cover(image,x,y,w,h,alpha=1,focus=.5){if(!image)return;const k=Math.max(w/image.width,h/image.height),sw=w/k,sh=h/k,sx=(image.width-sw)*focus,sy=(image.height-sh)*.5;const g=this.g;g.save();g.globalAlpha*=clamp(alpha);g.drawImage(image,sx,sy,sw,sh,x,y,w,h);g.restore()}
 glow(x,y,r,color='#f5cf8a',alpha=1){const key=color;if(!this.sprites.has(key)){const c=this.canvasFactory(128,128),g=c.getContext('2d'),a=g.createRadialGradient(64,64,0,64,64,62);a.addColorStop(0,'#fff9e9');a.addColorStop(.07,color+'e0');a.addColorStop(.25,color+'60');a.addColorStop(.58,color+'18');a.addColorStop(1,color+'00');g.fillStyle=a;g.fillRect(0,0,128,128);this.sprites.set(key,c)}this.image(this.sprites.get(key),x-r,y-r,r*2,r*2,alpha)}
 canvasFactory(w,h){if(this.factory)return this.factory(w,h);const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 pearl(type,x,y,size,alpha=1,rotation=0){
  const im=type?this.assets.rare:this.assets.common;
  if(!im)return;
  const g=this.g;g.save();g.translate(x,y);g.rotate(rotation);
  this.image(im,-size/2,-size/2,size,size,alpha);g.restore();
 }
 reflect(type,x,y,size,alpha=.18){const g=this.g;g.save();g.translate(x,y);g.scale(1,-.28);this.pearl(type,0,0,size,alpha);g.restore()}
 spark(x,y,r,color,alpha=1,angle=0){const g=this.g;g.save();g.globalAlpha*=clamp(alpha);g.translate(x,y);g.rotate(angle);g.fillStyle=color;g.beginPath();g.moveTo(0,-r);g.quadraticCurveTo(r*.12,-r*.12,r*.7,0);g.quadraticCurveTo(r*.12,r*.12,0,r);g.quadraticCurveTo(-r*.12,r*.12,-r*.7,0);g.quadraticCurveTo(-r*.12,-r*.12,0,-r);g.fill();g.restore()}
 motes(strength=1,colour='#ffe2ae',cx=null,cy=null,spread=null){
  const {W,H}=this,n=Math.round(22+strength*22),c=this.clock;
  for(let i=0;i<n;i++){let x,y;if(cx!==null){const a=i*2.399+c*.15,r=(spread||W*.22)*(.22+noise(i)*.78);x=cx+Math.cos(a)*r;y=cy+Math.sin(a)*r*.62-Math.sin(c*.5+i)*15}else{x=fract(noise(i)+c*.006*(.6+noise(i+8)))*W;y=fract(noise(i+43)-c*.009)*H}const a=(.3+.7*Math.sin(c*.9+i)**2)*(.3+strength*.25);this.glow(x,y,3+noise(i+2)*6,colour,a);if(i%5===0)this.spark(x,y,3+noise(i)*4,'#fff2d0',a,c*.2)}
 }
 ring(x,y,rx,ry,alpha,color='#f5d7a8',rotation=0){const g=this.g;g.save();g.globalAlpha*=clamp(alpha);g.strokeStyle=color;g.lineWidth=1.5;g.beginPath();g.ellipse(x,y,Math.max(1,rx),Math.max(1,ry),rotation,0,TAU);g.stroke();g.restore()}
 rays(x,y,size,alpha,t){const g=this.g;g.save();g.translate(x,y);for(let i=0;i<15;i++){const a=i*TAU/15+t*.025,len=size*(.65+noise(i)*.35);g.save();g.rotate(a);const grad=g.createLinearGradient(0,0,0,-len);grad.addColorStop(0,'#fff3cd85');grad.addColorStop(.18,'#ffe4ad25');grad.addColorStop(1,'#ffdd9b00');g.globalAlpha=alpha;g.fillStyle=grad;g.beginPath();g.moveTo(0,0);g.lineTo(-len*.045,-len);g.lineTo(len*.045,-len);g.fill();g.restore()}g.restore()}
 silk(points,color,alpha=.7,width=2){const g=this.g,a=points[0],b=points[points.length-1],gradient=g.createLinearGradient(a[0],a[1],b[0]+.01,b[1]+.01);gradient.addColorStop(0,color+'00');gradient.addColorStop(.4,color+'66');gradient.addColorStop(1,'#fff0cf');g.save();g.strokeStyle=gradient;g.lineCap='round';for(const [size,op]of[[9,.025],[4,.1],[1,.75]]){g.lineWidth=width*size;g.globalAlpha=alpha*op;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}g.restore()}
 background(stage,cinema=0){
  const {W,H,p}=this.layout,g=this.g,im=stage?this.assets.fusion:this.assets.pond;
  g.fillStyle='#0c1427';g.fillRect(0,0,W,H);
  const f=this.sceneTransform(stage,cinema),imageH=im.height*f.scale;
  this.image(im,f.x,f.y,im.width*f.scale,imageH);
  if(p){const grad=g.createLinearGradient(0,f.y,0,f.y+imageH);grad.addColorStop(0,'#0c142700');grad.addColorStop(.74,'#0c142700');grad.addColorStop(1,'#0c1427');g.fillStyle=grad;g.fillRect(0,f.y,W,imageH+2);}
  let top=g.createLinearGradient(0,0,0,H);top.addColorStop(0,'#050d20dd');top.addColorStop(.19,'#07132705');top.addColorStop(.68,'#07132700');top.addColorStop(1,'#060d20f5');g.fillStyle=top;g.fillRect(0,0,W,H);
  const drawQuiet=this.seq?.kind==='draw'&&['sequence','prize'].includes(this.screen)&&(this.seq.t<2.82||this.seq.outcome==='common');
  if(!drawQuiet)this.motes(.12,'#a8dcd7');
 }
 hud(){
  const {W,H,p,pad,tabs,stock,main,candidate}=this.layout,s=this.state;
  const compact=p&&H<1900;
  this.spark(pad+15,p?83:77,20,'#e6c68a',.9,.2);
  this.text('별빛 서원',pad+52,p?83:77,p?47:38,'#f3d9aa','left',true);
  this.panel(W-(p?355:375),p?54:43,p?250:270,p?79:67,'#0b142aca','#cfb47b66',22);
  this.text('보유 게임머니',W-(p?327:347),p?79:64,p?18:15,'#b8a990');
  this.text((s.money/10000).toLocaleString('ko-KR')+'만원',W-(p?327:347),p?112:92,p?30:27,'#f8e5bf');
  this.soundButton({x:W-(p?90:93),y:p?57:48,w:p?65:60,h:p?70:57});
  tabs.forEach((r,i)=>this.button('stage-'+i,r,i?'2. 전설패 도전':'1. 구슬 뽑기',{active:s.stage===i,size:Math.min(r.w/8.2,Math.max(p?39:32,14/this.scale)),serif:true,fill:s.stage===i?'rgba(42,48,66,.96)':'rgba(17,24,44,.88)'}));
  const c=candidate,cardH=p?c.h-25:240,cardW=cardH*.595;
  this.image(this.assets.cards[s.candidate],c.x+(p?70:(c.w-cardW)/2),c.y,cardW,cardH);
  if(p){
   this.text('전설 화투패 + 전용 배경',c.x+360,c.y+(compact?28:70),compact?25:29,'#dfbd80','left',true);
   this.text(this.themes[s.candidate].name+' · '+this.themes[s.candidate].animal,c.x+360,c.y+(compact?76:125),compact?36:42,'#fff0d5','left',true);
   if(!compact){this.text('10종 중 한 가지를 만나보세요',c.x+360,c.y+180,24,'#baaeb2');this.text('카드와 배경을 크게 볼 수 있어요',c.x+360,c.y+222,23,'#bba590');}
  }else{
   this.text('전설 화투패 · 10종',c.x+c.w/2,c.y+267,21,'#eed49c','center',true);
   this.text(this.themes[s.candidate].name+' · '+this.themes[s.candidate].animal,c.x+c.w/2,c.y+306,27,'#f4e6cd','center');
  }
  this.button('catalog',{x:p?c.x+350:c.x+20,y:p?c.y+(compact?118:255):c.y+332,w:p?390:c.w-40,h:p?66:56},'전설패 도감  ›',{size:p?24:21});
  this.stock(stock);
  const ready=s.rare>=2;
  const hint=s.stage?(ready?'빛나는 구슬 2개 사용 · 성공 확률 10%':`빛나는 구슬 ${2-s.rare}개가 더 필요해요`):(ready?'전설패 도전 준비 완료':`빛나는 구슬 ${2-s.rare}개를 더 모으면 도전 가능`);
  if(p)this.text(s.stage?hint:'일반 구슬 5개는 빛나는 구슬 1개로 자동 교환',main.x+main.w/2,main.y-50,Math.max(26,11/this.scale),'#cfcbc1','center');
  if(s.stage)this.summonButton('main',main,'전설패 도전','구슬 2개 · 성공 10%',!ready);
  else{
   const width=p?820:Math.min(900,W*.57),gap=24,cw=(width-gap)/2,x=main.x+main.w/2-width/2;
   this.summonButton('main',{x,y:main.y,w:cw,h:main.h},'1회 뽑기','10만원',s.money<100000);
   this.summonButton('batch5',{x:x+cw+gap,y:main.y,w:cw,h:main.h},'5회 연속','50만원',s.money<500000);
  }
  const link=p?{x:main.x,y:H-225,w:main.w,h:80}:{x:main.x+main.w+30,y:main.y+(main.h-80)/2,w:Math.min(350,W-main.x-main.w-55),h:80};
  if(s.stage&&!ready)this.textLink('to-draw',link,'구슬 더 뽑으러 가기  ›');
  const fY=this.layout.footerY, fH=this.layout.footerH;
  const exitW=Math.min((W-2*pad-20)/2,Math.max(p?428:338,145/this.scale));
  const rulesW=Math.min((W-2*pad-20)/2,Math.max(p?285:225,115/this.scale));
  this.button('rules',{x:pad,y:fY,w:rulesW,h:fH},'방법 · 확률 안내',{size:Math.min(rulesW/8,Math.max(p?23:18,12/this.scale))});
  this.button('exit-shop',{x:W-pad-exitW,y:fY,w:exitW,h:fH},'상점으로 돌아가기',{size:Math.min(exitW/9,Math.max(p?35:27,14/this.scale)),active:true,fill:'rgba(30,40,55,.96)'});
 }
 soundButton(r){
  this.panel(r.x,r.y,r.w,r.h,'#0d172cae','#bda47366',14);const g=this.g,x=r.x+r.w/2,y=r.y+r.h/2;
  g.save();g.strokeStyle=this.state.sound?'#edcf95':'#8e8995';g.lineWidth=2.3;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x-16,y-6);g.lineTo(x-7,y-6);g.lineTo(x+1,y-14);g.lineTo(x+1,y+14);g.lineTo(x-7,y+6);g.lineTo(x-16,y+6);g.closePath();g.stroke();g.beginPath();if(this.state.sound){g.arc(x+1,y,12,-.8,.8);g.moveTo(x+1+19*Math.cos(-.7),y+19*Math.sin(-.7));g.arc(x+1,y,19,-.7,.7)}else{g.moveTo(x+7,y-7);g.lineTo(x+19,y+7);g.moveTo(x+7,y+7);g.lineTo(x+19,y-7)}g.stroke();g.restore();this.buttons.push({id:'sound',...r,label:this.state.sound?'효과음 끄기':'효과음 켜기',disabled:false});
 }
 stock(r,alpha=1){
  const g=this.g,s=this.state,half=r.w/2;
  const labelSize=Math.max(25,14/this.scale),countSize=Math.max(40,20/this.scale);
  g.save();g.globalAlpha=alpha;
  const fill=g.createLinearGradient(r.x,r.y,r.x,r.y+r.h);
  fill.addColorStop(0,'#152b35ef');fill.addColorStop(1,'#081b27ed');
  this.panel(r.x,r.y,r.w,r.h,fill,'#bec7b365',r.h/2);
  g.strokeStyle='#d7cba444';g.lineWidth=1;g.beginPath();g.moveTo(r.x+half,r.y+23);g.lineTo(r.x+half,r.y+r.h-23);g.stroke();
  for(let i=0;i<2;i++){
   const x=r.x+i*half,y=r.y+r.h*.5;
   this.pearl(i,x+54,y,Math.max(68,23/this.scale));
   this.text(i?'빛나는':'일반',x+100,y,labelSize,i?'#eddaa9':'#c9e7e5');
   this.text(i?`${s.rare} 개`:`${s.common} / 5`,x+half-30,y,countSize,'#fff4da','right',true);
  }
  g.restore();
 }
 textLink(id,r,label){
  const size=Math.max(this.portrait?29:22,14/this.scale);
  this.text(label,r.x+r.w/2,r.y+r.h/2,size,'#ecd9ac','center');
  const g=this.g;g.save();g.strokeStyle='#cbb88277';g.lineWidth=1;
  g.beginPath();g.moveTo(r.x+r.w*.18,r.y+r.h*.80);g.lineTo(r.x+r.w*.82,r.y+r.h*.80);g.stroke();g.restore();
  this.buttons.push({id,...r,label,disabled:false});
 }
 lotus(x,y,size,colour){
  const g=this.g;g.save();g.translate(x,y);g.strokeStyle=colour;g.lineWidth=Math.max(1.7,1/this.scale);g.lineCap='round';
  for(const angle of [-.75,0,.75]){g.save();g.rotate(angle);g.beginPath();g.moveTo(0,size*.35);g.bezierCurveTo(-size*.40,0,-size*.22,-size*.36,0,-size*.50);g.bezierCurveTo(size*.22,-size*.36,size*.40,0,0,size*.35);g.stroke();g.restore();}
  g.beginPath();g.moveTo(-size*.55,size*.26);g.quadraticCurveTo(0,size*.66,size*.55,size*.26);g.stroke();g.restore();
 }
 summonButton(id,r,label,sub,disabled=false){
  const g=this.g;g.save();g.globalAlpha=disabled?.43:1;
  const fill=g.createLinearGradient(r.x,r.y,r.x,r.y+r.h);
  fill.addColorStop(0,'#345852');fill.addColorStop(.48,'#1d393b');fill.addColorStop(1,'#102c34');
  const trim=g.createLinearGradient(r.x,0,r.x+r.w,0);
  trim.addColorStop(0,'#a58b58');trim.addColorStop(.35,'#f0ddb1');trim.addColorStop(.7,'#d7b87d');trim.addColorStop(1,'#a58b58');
  this.rounded(r.x,r.y,r.w,r.h,r.h/2);g.fillStyle=fill;g.fill();g.strokeStyle=trim;g.lineWidth=2.2;g.stroke();
  this.rounded(r.x+6,r.y+6,r.w-12,r.h-12,(r.h-12)/2);g.strokeStyle='#d7efd322';g.lineWidth=1;g.stroke();
  const glow=g.createLinearGradient(0,r.y,0,r.y+r.h*.6);glow.addColorStop(0,'#ecf5d81c');glow.addColorStop(1,'#ecf5d800');
  this.rounded(r.x+9,r.y+9,r.w-18,r.h*.42,r.h*.25);g.fillStyle=glow;g.fill();
  const compact=r.w<500;
  if(!compact)this.lotus(r.x+r.h*.65,r.y+r.h*.5,r.h*.32,'#ead3a0');
  this.text(label,r.x+r.w*(compact?.5:.55),r.y+r.h*.38,Math.max(this.portrait?42:33,16/this.scale),'#fff0ce','center',true);
  this.text(sub,r.x+r.w*(compact?.5:.55),r.y+r.h*.74,Math.max(this.portrait?27:20,12/this.scale),'#cfc7ad','center');
  if(!compact)this.spark(r.x+r.w-r.h*.40,r.y+r.h*.5,5,'#d8c28d',.8);
  g.restore();this.buttons.push({id,...r,label:label+' · '+sub,disabled});
 }
 whirlpool(x,y,radius,depth,t,power){
  const g=this.g;g.save();g.beginPath();g.ellipse(x,y,radius*1.20,depth*1.75,0,0,TAU);g.clip();
  g.save();g.translate(x,y);g.scale(1,depth/radius);
  const core=g.createRadialGradient(0,0,0,0,0,radius);
  core.addColorStop(0,'#001827e0');core.addColorStop(.22,'#092e47c0');core.addColorStop(.63,'#42c8c522');core.addColorStop(1,'#2dacca00');
  g.fillStyle=core;g.fillRect(-radius,-radius,radius*2,radius*2);g.restore();
  g.globalCompositeOperation='screen';
  for(let arm=0;arm<4;arm++){
   const colour=['#baf5ef','#d7e6ff','#78d7da','#c8d8ff'][arm];
   for(const [width,opacity]of[[9,.07],[3,.20],[1,.82]]){
    g.beginPath();
    for(let j=0;j<105;j++){
     const u=j/104,a=u*TAU*1.45-t*5.5+arm*TAU/4;
     const r=radius*(.045+.955*Math.pow(1-u,.8));
     const xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*depth/radius;
     j?g.lineTo(xx,yy):g.moveTo(xx,yy);
    }
    g.strokeStyle=colour;g.globalAlpha=opacity*power;g.lineWidth=Math.max(1.4/this.scale,2)*width;g.stroke();
   }
  }
  for(let i=0;i<16;i++){
   const u=fract(i/16-t*.48),a=u*TAU*1.8-t*3+i;
   const r=radius*(.15+u*.8),xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*depth/radius;
   g.globalAlpha=Math.sin(u*Math.PI)*power*.85;g.fillStyle='#dcf8f2';
   g.beginPath();g.ellipse(xx,yy,Math.max(1.2/this.scale,3),Math.max(.7/this.scale,1.7),a,0,TAU);g.fill();
  }
  g.restore();
 }
 drawIdleObject(){
  const l=this.layout,p=l.p,c=l.centre;
  if(!this.state.stage){
   const size=p?330:250,y=c.y+Math.sin(this.clock*1.4)*6;
   this.reflect(0,c.x,c.y+size*.52,size,.12);this.pearl(0,c.x,y,size);
   this.ring(l.water.x,l.water.y,l.water.rx*.55,l.water.ry*.55,.16,'#c0e1dc');
  }else{
   const f=l.seal||this.sealFrame(0),floor=this.projectScenePoint(1,904/1672,615/941,0);
   this.shadowEllipse(floor.x,floor.y,f.r*1.03,f.r*.16,.42);
   this.sealDevice(f,Math.sin(this.clock*.4)*.008,0,0);
   f.ports.forEach((v,i)=>{
    const available=this.state.rare>i,size=f.r*.50;
    this.shadowEllipse(v.x,v.y+size*.38,size*.42,size*.09,.5);
    this.ring(v.x,v.y,size*.41,size*.41,available?.35:.13,'#d8c9a6');
    if(available){this.pearl(1,v.x,v.y+Math.sin(this.clock*1.6+i)*3,size);this.pearlAccents(v.x,v.y,size,this.clock+i,.4);}
   });
  }
 }

 cinematicCaption(title,subtitle='',kicker=''){
  const {W,H,p}=this.layout,y=p?H*.64:H*.785;
  if(kicker)this.text(kicker,W*.55,y-64,p?28:24,'#e8c98d','center');
  this.text(title,W*.55,y,p?51:55,'#fff1d1','center',true);
  if(subtitle&&this.screen!=='ready')this.text(subtitle,W*.55,y+58,p?28:27,'#c8b7c9','center');
 }
 cinemaHUD(){const {W,H,p,pad}=this.layout,g=this.g,seq=this.seq;
  const b=p?70:45;g.fillStyle='#050b18c9';g.fillRect(0,0,W,b);g.fillRect(0,H-b,W,b);
  this.text(seq.batchCast?'5회 뽑기 · 소원을 모으는 중':seq.kind==='draw'?'1. 구슬 뽑기':'2. 전설패 도전',pad,b/2,p?21:18,'#d9c29c');
  if(this.screen==='sequence')this.button('skip',{x:W-pad-150,y:p?85:61,w:150,h:54},'건너뛰기',{size:22});
  this.soundButton({x:W-pad-60,y:H-(p?135:111),w:60,h:54});
 }
 revealCaption(title,rare,progress){
  const {W,H,p}=this.layout,g=this.g;
  const size=Math.max(p?50:44,21/this.scale);
  g.save();g.globalAlpha*=clamp(progress);g.font=`${size}px WishSerif, sans-serif`;
  const width=Math.min(W-90,Math.max(p?600:550,g.measureText(title).width+100));
  const height=Math.max(p?128:110,48/this.scale);
  const x=W*.55,y=H*(p?.54:.72);
  const shade=g.createLinearGradient(x-width/2,y-height/2,x-width/2,y+height/2);
  shade.addColorStop(0,'#102938ed');shade.addColorStop(1,'#071623ed');
  this.panel(x-width/2,y-height/2,width,height,shade,rare?'#e6c99d88':'#a7d3ce66',height*.35);
  this.text(title,x,y,size,rare?'#ffe8c4':'#d8eee8','center',true);
  g.restore();
 }
 drawSequence(){
  const q=this.seq,t=q.t,l=this.layout,{W,H,p}=l,w=l.water,c=l.centre;
  this.focusStage(w.x,w.y,w.rx,clamp((t-.15)/.6)*.65);
  if(q.batchCast||t<2.82){this.drawAnticipation();return;}
  const rare=q.outcome!=='common',u=t-2.82;
  const size=p?(rare?410:300):(rare?330:220);
  const k=clamp(u/(rare?.76:.50));
  const spring=1-Math.exp(-7*k)*Math.cos(k*9);
  const x=lerp(w.x,c.x,ease(k)),targetY=H*(p?.36:.45);
  const y=lerp(w.y,targetY,Math.min(1.10,spring));
  this.waterRefraction(t,(1-k)*.65);
  this.ring(w.x,w.y,w.rx*(.12+u*.35),w.ry*(.12+u*.35),.38*(1-clamp(u/.7)),rare?'#f3d4bf':'#c2e1e0');
  this.contactBurst(w.x,w.y,w.rx*.4,u,rare?'#f8ddbe':'#cfe9e3');
  if(rare){
   this.glow(x,y,size*.58,'#f1cfb7',.18*ease(k));
   this.pearl(1,x,y,lerp(size*.65,size,ease(k)),clamp(u/.10),Math.sin(u*12)*.045*Math.exp(-u*3));
   this.pearlAccents(x,y,size,this.clock);
  }else this.pearl(0,x,y,lerp(size*.65,size,ease(k)),clamp(u/.10));
  if(u>.12){
   const label=q.outcome==='refined'?'빛나는 구슬로 교환':rare?'빛나는 구슬 당첨':'일반 구슬';
   this.revealCaption(label,rare,clamp((u-.12)/.14));
  }
 }

 drawAnticipation(){
  const q=this.seq,t=q.t,l=this.layout,{W,H,p}=l,w=l.water,g=this.g;
  if(t<.82){
   const bead=this.castPosition(t);
   const squeeze=t<.12?1-Math.sin(t/.12*Math.PI)*.18:1;
   g.save();g.translate(bead.x,bead.y);g.scale(1+(1-squeeze)*.5,squeeze);this.pearl(0,0,0,bead.size,bead.alpha,bead.rotation);g.restore();
   if(t<.16){this.hud();this.buttons=[];}
   return;
  }
  if(t<1.12){
   const k=(t-.82)/.30;this.waterRefraction(t,Math.sin(k*Math.PI));
   for(let i=0;i<3;i++){const v=clamp(k-i*.10);this.ring(w.x,w.y,w.rx*(.08+v*.8),w.ry*(.08+v*.8),Math.sin(v*Math.PI)*.75,'#d1f2e7');}
   this.contactBurst(w.x,w.y,w.rx*.8,t-.82);
   g.save();g.fillStyle='#def4ef';
   for(let i=0;i<14;i++){
    const a=i*2.399,v=w.rx*(.15+noise(i)*.18),x=w.x+Math.cos(a)*v*k,y=w.y-v*k*.55+w.ry*k*k;
    g.globalAlpha=Math.sin(k*Math.PI)*.8;g.beginPath();g.ellipse(x,y,2.2,5.0,-a,0,TAU);g.fill();
   }
   g.restore();return;
  }
  if(t<2.50){
   const power=.35+ease((t-1.12)/1.38)*.65;
   this.waterRefraction(t,power);this.whirlpool(w.x,w.y,w.rx*.8,w.ry*.76,this.clock,power);
   for(const beat of [1.18,1.70,2.18]){
    const k=clamp((t-beat)/.32);if(t>=beat&&k<1)this.ring(w.x,w.y,w.rx*(.84-k*.69),w.ry*(.84-k*.69),Math.sin(k*Math.PI)*.65,'#e0f3e8');
   }
  }else{
   const k=clamp((t-2.50)/.32);
   this.whirlpool(w.x,w.y,w.rx*(.20-k*.08),w.ry*(.20-k*.08),2.5,.35*(1-k));
   this.ring(w.x,w.y,w.rx*.10,w.ry*.10,.15,'#cbe7dc');
  }
 }

 sealRotation(t){
  const steps=ease((t-1.72)/.16)+ease((t-2.12)/.16)+ease((t-2.52)/.16);
  return steps*Math.PI/12;
 }

 fusionSequence(){
  const q=this.seq,t=q.t,l=this.layout,{W,H,p}=l,g=this.g,f=l.seal;
  const body=f.r;
  this.focusStage(f.x,f.y,body,clamp(t/.5)*.85);
  const rotation=this.sealRotation(t),charge=rotation/(Math.PI/4);
  if(t<3.55){
   this.sealDevice(f,rotation,0,charge,1,false);
   f.ports.forEach((port,i)=>{
    const input=this.fusionInput(f,i,t);
    if(input.visible)this.pearl(1,input.x,input.y,input.size,input.alpha);
    if(t>=input.dock)this.contactBurst(f.x,f.y,body*.18,t-input.dock,'#f6d5df');
   });
   this.coreAbsorption(f,t);
   if(t>1.72&&t<2.85){
    const hit=Math.max(...[1.72,2.12,2.52].map(v=>Math.max(0,1-(t-v)/.2)*(t>=v?1:0)));
    this.glow(f.x,f.y,body*.48,'#e5d0c0',hit*.20);
   }
   return;
  }
  const u=t-3.55,win=q.outcome==='legend';
  if(!win){
   const fade=clamp(u/.45);
   this.sealDevice(f,rotation,Math.sin(clamp(u/.35)*Math.PI)*.10,(1-fade)*.9,lerp(1-fade*.25,.28,smooth((u-.90)/.60)));
   this.fusionFailureResult(u);
   return;
  }
  const opening=ease(u/.90),geo=this.rewardGeometry();
  this.glow(f.x,f.y,body*(.8+opening*.4),'#f4d9af',Math.sin(opening*Math.PI)*.75);
  this.sealDevice(f,rotation,opening,1,1-smooth((u-1.25)/.45));
  const flight=ease((u-.15)/1.75),h=lerp(body*1.22,geo.h,flight),x=lerp(f.x,geo.x,flight),y=lerp(f.y,geo.y,flight)-Math.sin(flight*Math.PI)*body*.16;
  const flip=smooth((u-.30)/1.12),angle=(1-flip)*Math.PI,wide=Math.abs(Math.cos(angle));
  const tilt=0;
  if(u>.12){
   if(flip<.5)this.cardBack(x,y,h,wide,tilt);
   else{g.save();g.translate(x,y);g.rotate(tilt);g.scale(Math.max(.018,wide),1);this.image(this.assets.cards[q.index],-h*.595/2,-h/2,h*.595,h);g.restore();}
  }
  if(u>1.55)this.legendReward(smooth((u-1.55)/.65));
 }

 fusionFailureResult(u,interactive=false){
  const {W,H,p,seal:f}=this.layout,g=this.g,q=this.seq;
  const arrive=smooth((u-.12)/1.15),content=smooth((u-.32)/.70),cx=W/2,cy=H*(p?.45:.46);
  const size=p?390:Math.max(260,110/this.scale),x=lerp(f.x,cx,arrive),y=lerp(f.y,cy,arrive)-Math.sin(arrive*Math.PI)*f.r*.16;
  g.save();g.globalAlpha=content;
  const shade=g.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#1b2038e8');shade.addColorStop(.5,'#162b37d9');shade.addColorStop(1,'#101b2bf5');g.fillStyle=shade;g.fillRect(0,0,W,H);
  this.glow(cx,cy,size*.95,'#b1c8db',.14);
  this.lotus(cx,H*.095,p?45:34,'#d3c5ae');
  this.text('전설패 도전 · 미당첨',cx,H*.17,Math.max(27,13/this.scale),'#c5c5d6','center');
  this.text('소원은 다시, 당신에게',cx,H*.247,Math.max(p?55:56,22/this.scale),'#f2dfcf','center',true);
  this.text('돌아온 구슬로 다음 인연을 준비해요',cx,H*.307,Math.max(25,13/this.scale),'#b9c8cd','center');
  const base=cy+size*.39;
  this.shadowEllipse(cx,base+12,size*.48,size*.07,.22);
  this.ring(cx,base,size*.49,size*.10,.55,'#b7c6cf');
  this.ring(cx,base,size*.40,size*.066,.30,'#d6c4bd');
  this.lotus(cx,base-size*.015,size*.36,'#a1bfc1');
  for(const side of[-1,1])this.spark(cx+side*size*.46,cy+Math.sin(this.clock*.9+side)*size*.055,Math.max(4,1.5/this.scale),'#e1d8ca',.42);
  const rw=p?820:Math.min(W*.64,950),rh=p?192:142,rx=cx-rw/2,ry=H*.635;
  const fill=g.createLinearGradient(rx,ry,rx+rw,ry+rh);fill.addColorStop(0,'#30454f');fill.addColorStop(.5,'#3c414d');fill.addColorStop(1,'#273c49');
  this.panel(rx,ry,rw,rh,fill,'#d6c3a173',28);
  this.rounded(rx+7,ry+7,rw-14,rh-14,23);g.strokeStyle='#e8dcca25';g.lineWidth=1;g.stroke();
  this.pearl(1,rx+rh*.56,ry+rh*.5,rh*.60);
  this.text('빛나는 구슬',rx+rh*1.03,ry+rh*.35,Math.max(p?34:30,14/this.scale),'#f0ddc7','left',true);
  this.text('재료 2개 사용 · 1개 반환',rx+rh*1.03,ry+rh*.72,Math.max(p?25:23,12/this.scale),'#bdcdd0');
  this.text('+1',rx+rw-rh*.27,ry+rh*.5,Math.max(48,22/this.scale),'#f4d9b1','right',true);
  g.restore();
  if(u>.12){
   this.glow(x,y,size*.51,'#ead8d5',.13*arrive);
   this.pearl(1,x,y,lerp(f.r*.42,size,arrive)*smooth((u-.12)/.18));
   this.pearlAccents(x,y,size,this.clock,.28*arrive);
  }
  if(interactive)this.summonButton('main',{x:cx-(p?380:260),y:H*.855,w:p?760:520,h:p?118:Math.max(100,44/this.scale)},'소원 간직하기','전설패 도전으로 돌아가기');
 }

 rewardGeometry(){const {W,H,p}=this.layout;return{x:W*(p?.5:.55),y:H*(p?.42:.47),h:p?Math.min(H*.45,890):H*.59}}
 legendReward(alpha=1){
  const q=this.seq,{W,H,p}=this.layout,g=this.g,t=this.themes[q.index],geo=this.rewardGeometry();g.save();g.globalAlpha=alpha;
  if(p){this.cover(this.assets.backgrounds[q.index],0,H*.205,W,W*.5625,1);let grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#080d21f0');grad.addColorStop(.25,'#080d2122');grad.addColorStop(.55,'#080d2133');grad.addColorStop(1,'#080d21f0');g.fillStyle=grad;g.fillRect(0,0,W,H)}else{
   this.cover(this.assets.backgrounds[q.index],0,0,W,H,.95);let grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#080b21a0');grad.addColorStop(.3,'#0a0c2522');grad.addColorStop(.75,'#080d2133');grad.addColorStop(1,'#080d21ec');g.fillStyle=grad;g.fillRect(0,0,W,H)
  }
  if(this.backgroundOnly){this.button('back-result',{x:W-330,y:45,w:260,h:65},'카드 함께 보기',{size:24});this.button('main',{x:W/2-180,y:H-130,w:360,h:75},'이 인연 간직하기',{gold:true,size:29,serif:true});g.restore();return}
  this.rays(geo.x,geo.y,geo.h*.88,.25,this.clock);this.glow(geo.x,geo.y,geo.h*.68,'#ffdb9f',.24);
  const float=Math.sin(this.clock*1.3)*3;this.image(this.assets.cards[q.index],geo.x-geo.h*.595/2,geo.y-geo.h/2+float,geo.h*.595,geo.h);
  this.motes(.9,'#ffdfb0',geo.x,geo.y,geo.h*.75);
  this.text(q.preview?'수호령 도감':'전설의 인연',W*.55,H*(p?.125:.10),p?76:82,'#ffe4a7','center',true);
  this.text(q.preview?'카드 · 전용 배경 · 신수 이펙트':'두 소원이, 하나의 전설이 되었습니다',W*.55,H*(p?.195:.16),p?28:25,'#fff0d1','center');
  this.text(t.name+' · '+t.animal,W*.55,H*(p?.68:.81),p?65:55,'#fff0cd','center',true);
  this.text(q.preview?(this.state.owned[q.index]?'보유 '+this.state.owned[q.index]+'개':'미보유 · 별빛 서원 전용'):q.duplicate?'다시 만난 반가운 인연 · 보유 +1':'전설패 · 배경 · 신수 이펙트 획득',W*.55,H*(p?.728:.865),p?28:24,'#e7cba4','center');
  if(this.screen==='prize'){
   this.button('main',{x:W*.55-(p?380:205),y:H-(p?300:122),w:p?760:410,h:p?115:80},q.preview?'정원으로 돌아가기':'이 인연 간직하기',{gold:true,size:p?39:29,serif:true});
   const previewH=Math.max(p?78:65,44/this.scale),previewW=p?370:Math.max(260,140/this.scale);
   this.button('back-result',{x:p?W/2-390:W-previewW-70,y:p?H-previewH-20:55,w:previewW,h:previewH},'전용 배경 감상',{size:Math.max(p?27:21,13/this.scale)});
   this.button('effect-preview',{x:p?W/2+20:W-previewW-70,y:p?H-previewH-20:55+previewH+16,w:previewW,h:previewH},'이펙트 미리보기',{size:Math.max(p?26:19,13/this.scale),active:true});
  }
  g.restore();
 }
 drawPrize(){
  const q=this.seq,l=this.layout,{W,H,p}=l;if(q.outcome==='legend'){this.legendReward(1);return}
  const g=this.g;if(q.outcome!=='fail'){const shade=g.createLinearGradient(0,H*.53,0,H);shade.addColorStop(0,'#07132700');shade.addColorStop(.35,'#071327aa');shade.addColorStop(1,'#071327ee');g.fillStyle=shade;g.fillRect(0,H*.53,W,H*.47);}
  const failed=q.outcome==='fail',rare=q.outcome!=='common',x=W*(p?.5:.55),y=H*(p?.36:.45),size=p?440:340;
  if(failed){
   this.focusStage(this.layout.seal.x,this.layout.seal.y,this.layout.seal.r,.85);
   this.sealDevice(this.layout.seal,this.sealRotation(q.t),0,0,.28);
   this.fusionFailureResult(q.t-3.55,true);return;
  }
  if(!rare){
   this.pearl(0,x,y,p?300:220);
   this.text('일반 구슬',x,H*(p?.565:.68),p?52:44,'#d5e2e5','center',true);
   this.text('일반 구슬 +1',x,H*(p?.62:.745),p?27:24,'#a8bdc6','center');
   this.text('5개를 모으면 빛나는 구슬 1개로 자동 교환',x,H*(p?.67:.80),p?27:23,'#b7c8cb','center');
   this.button('main',l.main,'구슬 뽑기로 돌아가기',{size:p?36:28,serif:true});
   return;
  }
  this.glow(x,y,size*.57,'#f0d3c7',.12);
  this.pearl(1,x,y+Math.sin(this.clock*1.2)*3,size,1,Math.sin(this.clock*.3)*.012);
  this.pearlAccents(x,y,size,this.clock);
  this.text(q.outcome==='refined'?'일반 구슬 5개 자동 교환':'빛나는 구슬 당첨',x,H*(p?.19:.20),p?31:27,'#e8c68b','center');
  const resultButton={...l.main};
  if(!p){resultButton.h=Math.max(94,44/this.scale);resultButton.y=H-84-resultButton.h;}
  const titleY=p?H*.565:resultButton.y-220;
  const detailY=p?H*.635:resultButton.y-145;
  const hintY=p?H*.69:resultButton.y-85;
  this.text('빛나는 소원구슬',x,titleY,Math.max(p?57:54,22/this.scale),'#fff0d4','center',true);
  this.text('빛나는 구슬 +1',x,detailY,Math.max(p?29:25,14/this.scale),'#e9cda9','center');
  const ready=this.state.rare>=2;
  this.text(ready?'빛나는 구슬 2개 준비 완료':`전설패 도전까지 ${2-this.state.rare}개 더 필요해요`,x,hintY,Math.max(p?25:21,14/this.scale),'#d7bf98','center');
  this.button('main',resultButton,'구슬 뽑기로 돌아가기',{gold:true,size:Math.max(p?38:30,16/this.scale),serif:true});

 }
 overlay(){
  const {W,H,p}=this.layout,g=this.g,x=W*.065,y=H*.11,w=W*.87,h=H*.79;
  g.fillStyle='#030817c9';g.fillRect(0,0,W,H);this.panel(x,y,w,h,'#10192cf5','#d3b87e99',25);
  this.button('close',{x:x+w-(p?112:100),y:y+24,w:p?82:70,h:p?72:62},'×',{size:p?44:33});
  if(this.screen==='catalog'){
   this.text('십이지 수호령',x+45,y+65,p?45:44,'#f4d79e','left',true);this.text('카드를 누르면 배경과 신수 이펙트를 볼 수 있어요',x+45,y+119,p?25:23,'#b3a6b2');
   const cols=p?3:5,rows=Math.ceil(10/cols),cw=(w-70)/cols,ch=(h-190)/rows;
   for(let i=0;i<10;i++){const bx=x+35+(i%cols)*cw,by=y+155+Math.floor(i/cols)*ch,cardH=Math.min(ch-50,cw/.595-40),cardW=cardH*.595;this.image(this.assets.cards[i],bx+(cw-cardW)/2,by,cardW,cardH);this.text(this.themes[i].animal+' · '+this.themes[i].name,bx+cw/2,by+cardH+29,p?24:22,'#dfc59b','center');this.buttons.push({id:'choose-'+i,label:this.themes[i].animal+' 카드와 배경 크게 보기',x:bx+8,y:by-3,w:cw-16,h:cardH+48,disabled:false})}
  }else{
   this.text('작은 소원이 전설이 되기까지',x+45,y+65,p?40:45,'#f4d79e','left',true);
   const lines=['1. 구슬 뽑기 · 1회 10만원 / 5회 50만원','일반 구슬 80% / 빛나는 구슬 20%','일반 구슬 5개 → 빛나는 구슬 1개 자동 정제','2. 전설패 도전 · 빛나는 구슬 2개 자동 사용','전설패 도전 성공 10% / 실패 90%','실패하면 빛나는 구슬 1개 반환','성공하면 십이지 10종 중 1종 · 전용 효과 포함','중복 가능 · 별도 연성 비용 없음'];
   const start=y+165,gap=p?Math.min(110,(h-450)/8):62;
   lines.forEach((t,i)=>this.text(t,x+55,start+i*gap,p?30:31,i===4?'#f1d493':'#c8bdc6'));
   this.text('10%는 전설패 도전 1회 기준입니다.',x+55,y+h-196,p?28:28,'#f0c4df');
   this.text('첫 뽑기부터 계산한 최종 획득률을 뜻하지 않습니다.',x+55,y+h-148,p?24:24,'#b5a3b9');
   this.button('close',{x:x+w-310,y:y+h-84,w:260,h:57},'소원으로 돌아가기',{gold:true,size:23});
  }
 }
 render(){
  this.buttons=[];const g=this.g,l=this.layout,{W,H}=l,q=this.seq;
  g.save();g.clearRect(0,0,W,H);
  const cinema=this.screen==='sequence'||this.screen==='ready'||this.screen==='prize';
  let camera=cinema?.8:0;
  if(cinema&&q?.kind==='draw'){
   const approach=.12+.50*smooth((q.t-.82)/1.70);
   camera=q.t<2.82?approach:lerp(.62,q.outcome==='common'?.12:.8,smooth((q.t-2.82)/.45));
  }
  this.layout.water=this.poolFrame(camera);
  this.layout.seal=this.sealFrame(camera);
  if(cinema&&q?.kind==='fusion')camera=lerp(0,this.portrait?1.75:1.25,ease(q.t/2.5));
  this.layout.water=this.poolFrame(camera);this.layout.seal=this.sealFrame(camera);
  this.background(this.state.stage,camera);
  if(this.screen==='batch-summary'){this.drawBatchSummary();g.restore();return this.buttons;}
  if(!cinema){this.drawIdleObject();this.hud();if(this.screen!=='lobby'){this.buttons=[];this.overlay()}}
  else if(q){
   if(this.screen==='prize')this.drawPrize();
   else if(q.kind==='draw')this.drawSequence();else this.fusionSequence();
   this.cinemaHUD();
  }
  g.restore();return this.buttons;
 }
}
if(typeof module==='object'&&module.exports)module.exports={WishEngine};else root.WishEngine=WishEngine;
})(typeof window!=='undefined'?window:globalThis);

  