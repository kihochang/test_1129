/* v3.9.32 — approved zodiac effects, shared by preview and match. */
(function(global){'use strict';
const data=[{"name": "성화", "animal": "쥐", "color": "#a8caff", "accent": "#ff9ecb", "card": "/art/wish3929/card-0.webp", "bg": "/art/wish3929/bg-0.webp"}, {"name": "청림", "animal": "소", "color": "#b7f87a", "accent": "#ffe3a0", "card": "/art/wish3929/card-1.webp", "bg": "/art/wish3929/bg-1.webp"}, {"name": "홍풍", "animal": "호랑이", "color": "#ff793b", "accent": "#ffdd70", "card": "/art/wish3929/card-2.webp", "bg": "/art/wish3929/bg-2.webp"}, {"name": "자련", "animal": "뱀", "color": "#c997ff", "accent": "#f4a8ff", "card": "/art/wish3929/card-3.webp", "bg": "/art/wish3929/bg-3.webp"}, {"name": "천마", "animal": "말", "color": "#b7e9ff", "accent": "#ffe9a5", "card": "/art/wish3929/card-4.webp", "bg": "/art/wish3929/bg-4.webp"}, {"name": "화몽", "animal": "양", "color": "#ffb9e0", "accent": "#d8c5ff", "card": "/art/wish3929/card-5.webp", "bg": "/art/wish3929/bg-5.webp"}, {"name": "도원", "animal": "원숭이", "color": "#ff9b80", "accent": "#ffe4a4", "card": "/art/wish3929/card-6.webp", "bg": "/art/wish3929/bg-6.webp"}, {"name": "금명", "animal": "닭", "color": "#ffcf55", "accent": "#fff0bb", "card": "/art/wish3929/card-7.webp", "bg": "/art/wish3929/bg-7.webp"}, {"name": "송휘", "animal": "개", "color": "#b8ee8c", "accent": "#ffd572", "card": "/art/wish3929/card-8.webp", "bg": "/art/wish3929/bg-8.webp"}, {"name": "복연", "animal": "돼지", "color": "#ff92c9", "accent": "#ffe081", "card": "/art/wish3929/card-9.webp", "bg": "/art/wish3929/bg-9.webp"}];
let seed=1;
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(x,y,p)=>x+(y-x)*p,ease=x=>1-Math.pow(1-clamp(x),3);
const rand=i=>{let x=Math.sin(i*127.1+seed*311.7)*43758.5453123;return x-Math.floor(x)};
const rgba=(hex,a)=>{let h=hex.replace('#','');return 'rgba('+parseInt(h.slice(0,2),16)+','+parseInt(h.slice(2,4),16)+','+parseInt(h.slice(4,6),16)+','+clamp(a)+')'};
function halo(c,x,y,r,color,a){if(r<=0||a<=0)return;let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(color,a*.8));g.addColorStop(.2,rgba(color,a*.45));g.addColorStop(.55,rgba(color,a*.12));g.addColorStop(1,rgba(color,0));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function stroke(c,pts,color,a,width=1){if(pts.length<2||a<=0)return;c.strokeStyle=rgba(color,a);c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
function ribbon(c,pts,color,a,w=3){if(a<=0)return;stroke(c,pts,color,a*.12,w*4);stroke(c,pts,color,a*.32,w*1.9);stroke(c,pts,color,a*.87,w);stroke(c,pts,'#fff4d2',a*.78,Math.max(.65,w*.26))}
function path(fn,n=36){return Array.from({length:n+1},(_,i)=>fn(i/n))}
function arc(c,x,y,rx,ry,s,e,col,a,w=1){stroke(c,path(p=>[x+Math.cos(mix(s,e,p))*rx,y+Math.sin(mix(s,e,p))*ry]),col,a,w)}
function ring(c,x,y,rx,ry,color,a,w=1){arc(c,x,y,rx,ry,0,TAU,color,a,w)}
function spark(c,x,y,r,col,a,rot=0){if(r<=0||a<=0)return;c.save();c.translate(x,y);c.rotate(rot);halo(c,0,0,r*2.7,col,a*.55);c.fillStyle=rgba(col,a);c.beginPath();c.moveTo(0,-r);c.quadraticCurveTo(r*.15,-r*.15,r*.64,0);c.quadraticCurveTo(r*.15,r*.15,0,r);c.quadraticCurveTo(-r*.15,r*.15,-r*.64,0);c.quadraticCurveTo(-r*.15,-r*.15,0,-r);c.fill();c.fillStyle=rgba('#fff8e4',a*.9);c.fillRect(-.55,-r*.45,1.1,r*.9);c.restore()}
function petal(c,x,y,r,col,a,rot=0,kind=0){if(r<.3||a<=0)return;c.save();c.translate(x,y);c.rotate(rot);let g=c.createLinearGradient(0,-r,0,r);g.addColorStop(0,rgba('#fff7df',a));g.addColorStop(.48,rgba(col,a*.9));g.addColorStop(1,rgba(col,a*.15));c.fillStyle=g;c.beginPath();c.moveTo(0,r);c.bezierCurveTo(-r*.92,r*.18,-r*.78,-r*.78,0,-r);c.bezierCurveTo(r*.78,-r*.78,r*.92,r*.18,0,r);c.fill();if(kind){stroke(c,[[0,r*.88],[0,-r*.78]],'#fff8df',a*.65,.8);for(let j=0;j<4;j++)for(let k of [-1,1])stroke(c,[[0,r*.5-j*r*.33],[k*r*.29,-j*r*.28]],'#fff2cd',a*.45,.7)}c.restore()}
function paw(c,x,y,r,col,a,rot=0,hoof=false){c.save();c.translate(x,y);c.rotate(rot);halo(c,0,0,r*1.7,col,a*.33);c.fillStyle=rgba(col,a);c.strokeStyle=rgba('#fff1d1',a*.8);c.lineWidth=.8;const oval=(xx,yy,rx,ry,q=0)=>{c.beginPath();c.ellipse(xx,yy,rx,ry,q,0,TAU);c.fill();c.stroke()};if(hoof){oval(-r*.31,0,r*.25,r*.59,-.15);oval(r*.31,0,r*.25,r*.59,.15)}else{oval(0,r*.25,r*.50,r*.36);for(let j=0;j<4;j++){let q=Math.PI*1.12+j*.59;oval(Math.cos(q)*r*.78,Math.sin(q)*r*.72,r*.18,r*.25,q+Math.PI/2)}}c.restore()}
function blossom(c,x,y,r,col,a,rot=0){for(let j=0;j<5;j++){let q=rot+j*TAU/5;petal(c,x+Math.cos(q)*r*.4,y+Math.sin(q)*r*.4,r*.58,col,a,q+Math.PI/2)}spark(c,x,y,r*.27,'#ffe6a0',a)}
function scaleGlyph(c,x,y,r,col,a,q){c.save();c.translate(x,y);c.rotate(q);stroke(c,path(p=>[Math.cos(p*Math.PI)*r,Math.sin(p*Math.PI)*r*.62]),col,a,1.25);c.restore()}
function coin(c,x,y,r,col,a,rot){c.save();c.translate(x,y);c.scale(.28+.72*Math.abs(Math.cos(rot)),1);halo(c,0,0,r*1.8,col,a*.4);c.fillStyle=rgba('#d99632',a*.68);c.beginPath();c.arc(0,0,r,0,TAU);c.fill();ring(c,0,0,r,r,'#fff2ac',a,1.4);ring(c,0,0,r*.71,r*.71,col,a,.7);c.strokeStyle=rgba('#fff3c0',a);c.lineWidth=1;c.strokeRect(-r*.22,-r*.22,r*.44,r*.44);c.restore()}
function cloud(c,x,y,r,col,a){for(let j=0;j<4;j++)halo(c,x+(j-1.5)*r*.47,y-Math.sin(j*1.3)*r*.18,r*.75,col,a*.37);arc(c,x,y,r*.9,r*.42,Math.PI*1.05,TAU-.05,'#fff7e5',a*.48,1)}
function frame(c,x,y,rx,ry,t,d){const q=(t*.25)%1;let corners=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let [sx,sy] of corners){let xx=x+sx*rx,yy=y+sy*ry;stroke(c,[[xx-sx*rx*.28,yy],[xx,yy],[xx,yy-sy*ry*.22]],d.accent,.55,1.15);spark(c,xx,yy,2.5+Math.sin(t*2+sx+sy)*.7,d.accent,.65)}const side=Math.floor(q*4),f=q*4-side;let a=corners[side],b=corners[(side+1)%4],xx=x+mix(a[0],b[0],f)*rx,yy=y+mix(a[1],b[1],f)*ry;spark(c,xx,yy,3.8,d.color,.8)}
function animalFX(c,i,x,y,rx,ry,t,burst,front,d,low){
 let col=d.color,ac=d.accent,gl=burst>0?Math.sin(Math.PI*burst):0, a=front?.85:.66;
 let R=rx*(1+gl*.46),Y=ry*(1+gl*.21),w=(front?1.7:3.1)*(1+gl*1.5);
 switch(i){
 case 0: // mouse: two looping tracks, petals and little pawprints
  for(let j=0;j<5;j++){let q=t*.85-j*.38+(front?0:Math.PI),xx=x+Math.cos(q)*R*1.12,yy=y+Math.sin(q)*Y*.91;if(front&&(Math.abs(xx-x)<rx*.84&&Math.abs(yy-y)<ry*.85))continue;paw(c,xx,yy,4.5+gl*2,col,a*(1-j*.13),q+1.5);if(j%2===0)petal(c,xx+9,yy-6,5+gl*2,ac,a*.8,q)}
  if(!front)ribbon(c,path(p=>{let q=t*.85-p*2.7;return[x+Math.cos(q)*R*1.14,y+Math.sin(q)*Y*.92]}),col,.55,w);
  break;
 case 1: // ox: horns and earth sigil
  if(!front){for(let k of [-1,1]){let P=path(p=>[x+k*(R*.65+R*.64*Math.sin(p*2.25)),y+Y*.68-Y*(p*.25+p*p*.92)]);ribbon(c,P,ac,.75,w*1.45);spark(c,...P[P.length-1],4,ac,.8)}ring(c,x,y+Y*.87,R*1.32,Y*.19,col,.55,1.4)}
  else for(let k of [-1,1])for(let j=0;j<4;j++){let p=(t*.45+j*.25)%1;let xx=x+k*R*(.66+p*.65),yy=y+Y*(.82+p*.11);paw(c,xx,yy,4.4,ac,(1-p)*.76,0,true);if(gl>.05)ribbon(c,[[x+k*rx*.55,y+ry*.87],[x+k*R*(.8+p*.4),yy-6],[x+k*R*(1.08+p*.6),yy+4]],col,gl*.8,1.3)}
  break;
 case 2: // tiger: staggered flame claw blades
  if(!front)for(let k of [-1,1]){let q=t*.6+k;const p=path(v=>[x+k*(R*.94+Math.sin(v*Math.PI)*R*.24),y+Y*(.9-v*1.8)]);ribbon(c,p,col,.45+gl*.35,w*1.5);for(let j=0;j<5;j++){let v=(t*.8+j*.2)%1,xx=x+k*(R*.92+Math.sin(v*Math.PI)*R*.23),yy=y+Y*(.9-v*1.8);petal(c,xx,yy,6+gl*4,ac,.6,q+j)}}
  else if(gl>.02)for(let j=0;j<3;j++){let bx=x-R*1.05+j*R*.42,by=y-Y*.70;let P=path(p=>[bx+R*1.08*p,by+Y*1.35*p+Math.sin(p*Math.PI)*Y*.12]);ribbon(c,P,col,gl*(1-j*.13),6+gl*3);stroke(c,P,ac,gl*.95,1.3)}
  break;
 case 3: // snake: segmented silk serpent with gold scales
  for(let k=0;k<2;k++){let q=t*.9+k*Math.PI;let P=path(p=>{let z=q-p*3.4;return[x+Math.cos(z)*R*(1+.09*Math.sin(z*3)),y+Math.sin(z)*Y*.94]},48);if(!front)ribbon(c,P,col,.65,w*1.6);else{for(let j=0;j<32;j+=3){let z=q-j/32*3.4,xx=x+Math.cos(z)*R*(1+.09*Math.sin(z*3)),yy=y+Math.sin(z)*Y*.94;if(Math.abs(xx-x)>rx*.91||Math.abs(yy-y)>ry*.89)scaleGlyph(c,xx,yy,5,ac,.85*(1-j/40),z+Math.PI/2)}spark(c,...P[0],4+gl*2,ac,.78)}}
  break;
 case 4: // horse: horizontal cloud-sweeps / hoof sparks
  for(let k of [-1,1])for(let j=0;j<3;j++){let p=(t*.63+j/3)%1,yy=y+k*Y*(.72+j*.10),xx=x+mix(-1.5,1.5,p)*R;let alpha=Math.sin(p*Math.PI)*.8;if(!front){cloud(c,xx,yy,15+gl*10,col,alpha);ribbon(c,[[xx-R*.9,yy+5],[xx-R*.35,yy+2],[xx,yy]],ac,alpha*.75,w)}else if(Math.abs(xx-x)>rx*.8||Math.abs(yy-y)>ry*.9)paw(c,xx,yy,5+gl*2,ac,alpha,.8,true)}
  break;
 case 5: // sheep: hydrangea clouds, soft petal clusters
  for(let j=0;j<6;j++){let q=t*.22+j*TAU/6,xx=x+Math.cos(q)*R*1.10,yy=y+Math.sin(q)*Y*.90;let z=.8+.2*Math.sin(t*1.5+j);if(!front)cloud(c,xx,yy,19+gl*10,col,.7*z);else if(Math.abs(xx-x)>rx*.88||Math.abs(yy-y)>ry*.87)for(let k=0;k<3;k++){let b=k*TAU/3+q;blossom(c,xx+Math.cos(b)*7,yy+Math.sin(b)*7,4.6+gl*2,k%2?col:ac,.86*z,b)}}
  break;
 case 6: // monkey: braided peach gold loops
  for(let j=0;j<2;j++){let q=t*1.08+j*Math.PI;let P=path(p=>{let z=q-p*2.6;return[x+Math.cos(z)*R*(1+.13*Math.sin(z*2)),y+Math.sin(z*2)*Y*.82]},48);if(!front)ribbon(c,P,j?col:ac,.75,w);else{let [xx,yy]=P[0];if(Math.abs(xx-x)>rx*.86||Math.abs(yy-y)>ry*.87){petal(c,xx,yy,7+gl*4,col,.9,q);spark(c,xx-5,yy-5,4,ac,.85)}}}
  break;
 case 7: { // rooster: drifting vermilion-gold plumage, no wings or sun
  // The feather has an asymmetric tapered contour, a curved quill and individually drawn barbs.
  const drawFeather=(xx,yy,len,q,alpha,tint)=>{
   if(alpha<=.02)return;
   c.save();c.globalCompositeOperation='source-over';c.translate(xx,yy);c.rotate(q);
   const width=len*.27;
   let g=c.createLinearGradient(-width,-len*.45,width,len*.5);
   g.addColorStop(0,rgba('#fff2bd',alpha));g.addColorStop(.24,rgba(tint?'#ffc85f':'#ff8460',alpha));
   g.addColorStop(.58,rgba(tint?'#e79b31':'#ec3f2c',alpha*.96));g.addColorStop(1,rgba('#a83d20',alpha*.72));
   c.fillStyle=g;c.beginPath();c.moveTo(-width*.12,-len*.5);
   c.bezierCurveTo(width*.73,-len*.35,width*.92,-len*.03,width*.43,len*.18);
   c.lineTo(width*.18,len*.13);c.lineTo(width*.38,len*.24);
   c.quadraticCurveTo(width*.05,len*.38,-width*.08,len*.39);
   c.quadraticCurveTo(-width*.78,len*.18,-width*.75,-len*.02);
   c.lineTo(-width*.45,-len*.04);c.lineTo(-width*.71,-len*.13);
   c.quadraticCurveTo(-width*.52,-len*.37,-width*.12,-len*.5);c.fill();
   c.strokeStyle=rgba('#fff2bf',alpha*.76);c.lineWidth=Math.max(.65,len*.036);c.beginPath();c.moveTo(-width*.10,-len*.46);c.quadraticCurveTo(-width*.12,len*.08,width*.08,len*.52);c.stroke();
   for(let j=0;j<6;j++){let p=j/6,yy2=mix(-len*.32,len*.25,p),span=width*(.38+.24*Math.sin(p*Math.PI));stroke(c,[[-width*.05,yy2],[-span,yy2-len*.09]],'#ffe3a2',alpha*.46,.65);stroke(c,[[0,yy2],[span,yy2-len*.07]],'#fff1ba',alpha*.55,.65)}
   c.restore();
  };
  if(!front){
   // A pair of fine, warm light streaks behind the feather path, rather than a graphic attached to the card.
   for(let k of [-1,1]){
    let p=(t*.39+(k===1?.46:0))%1,op=Math.sin(p*Math.PI)*.55;
    let pts=path(z=>{let u=clamp(p-z*.34);return[x+k*rx*(1.01+.23*Math.sin(u*Math.PI)),y+ry*(.95-1.9*u)]},24);
    ribbon(c,pts,k>0?'#ffb448':'#f36b45',op,1.2);
   }
   if(gl>.02){
    let spread=ease(burst),ground=y+ry*.87;
    for(let k of [-1,1]){
     const trail=path(p=>[x+k*rx*(.68+(1.26+spread*.43)*p),ground-ry*(.05+.78*Math.sin(p*Math.PI*.70))*spread],28);
     ribbon(c,trail,k>0?'#ffc65b':'#f7753f',gl*.74,2.4);
    }
   }
  }else{
   // Slow individual feathers float upward at different speeds, then dissolve.
   for(let j=0;j<6;j++){
    const k=j%2?1:-1,p=(t*(.18+(j%3)*.022)+j*.176)%1;
    let xx=x+k*rx*(1.10+.27*Math.sin(p*Math.PI+j*.7)),yy=y+ry*(.94-1.88*p);
    let alpha=Math.sin(p*Math.PI)*.91,len=16+(j%3)*3.0;
    halo(c,xx,yy,len*.75,j%2?'#ffc968':'#fb7850',alpha*.12);
    drawFeather(xx,yy,len,k*(.66+.32*Math.sin(p*TAU+j)),alpha,j%3!==0);
    if(j%2===0)spark(c,xx-k*4,yy+len*.40,2.1,'#ffe5a8',alpha*.67);
   }
   // A small flock of real feather shapes lifts from the contact point on play.
   if(gl>.03)for(let j=0;j<(low?4:8);j++){
    const k=j%2?1:-1,v=(j%4)/3,p=clamp((burst-v*.08)*1.13);
    const xx=x+k*rx*(.85+ease(p)*(1.1+v*.82)),yy=y+ry*(.79-1.17*Math.sin(p*Math.PI)*(1-v*.32)+p*.23);
    const alpha=(1-p)*Math.min(1,p*6)*.97;
    drawFeather(xx,yy,17+v*8,k*(1.05+p*2.3+v*.21),alpha,j%3!==1);
   }
  }
  break;
 }
 case 8: // dog: guardian seal, constellation paw marks
  if(!front){ring(c,x,y,R*1.24,Y*1.06,col,.44,1.4);ring(c,x,y,R*1.34,Y*1.13,ac,.43,1);for(let j=0;j<8;j++){let q=t*.25+j*TAU/8;let xx=x+Math.cos(q)*R*1.29,yy=y+Math.sin(q)*Y*1.095;stroke(c,[[xx,yy],[x+Math.cos(q)*R*1.39,y+Math.sin(q)*Y*1.18]],ac,.7,1.4)}}
  else for(let j=0;j<4;j++){let q=t*.24+j*TAU/4;let xx=x+Math.cos(q)*R*1.29,yy=y+Math.sin(q)*Y*1.09;paw(c,xx,yy,6+gl*2,ac,.86,q+Math.PI/2)}
  break;
 case 9: // pig: layered lotus cradle, falling golden coins
  if(!front){for(let j=0;j<9;j++){let p=j/8,xx=x+mix(-1.15,1.15,p)*R,yy=y+Y*(.80+.14*Math.cos(p*Math.PI*2));petal(c,xx,yy,22+gl*12,col,.68, mix(-1.2,1.2,p));petal(c,xx,yy+9,15+gl*8,ac,.46,mix(-1.2,1.2,p))}ring(c,x,y+Y*.90,R*1.2,Y*.18,ac,.55)}
  else for(let j=0;j<5;j++){let q=(t*.29+j*.2)%1,k=j%2?1:-1;coin(c,x+k*R*(1.03+.13*Math.sin(j)),y+Y*(.82-q*1.65),5.5+gl*2,ac,Math.sin(q*Math.PI)*.92,t*2+j)}
  break;
 }
}

function draw(c,index,rect,t,p=-1,front=true,low=false){
 if(!data[index]||!rect||rect.w<=0||rect.h<=0)return;
 const d=data[index],scale=rect.w/100,x=50,y=rect.h/scale/2,rx=53,ry=rect.h/scale*.52;
 const active=p>=0&&p<1,burst=active?Math.max(.001,p):0;
 seed=index+1;c.save();c.translate(rect.x,rect.y);c.scale(scale,scale);c.globalCompositeOperation='screen';
 if(!front){halo(c,x,y,ry*1.7,d.color,.19+.04*Math.sin(t*2));halo(c,x,y+ry*.65,rx*2.15,d.accent,.16)}
 animalFX(c,index,x,y,rx,ry,t,burst,front,d,low);
 if(front){
  frame(c,x,y,rx*.96,ry*.96,t,d);
  for(let j=0;j<(low?7:16);j++){let q=t*(.35+rand(j)*.16)+j*2.4,xx=x+Math.cos(q)*rx*(1.11+rand(j+44)*.6),yy=y+Math.sin(q)*ry*(.83+rand(j+32)*.24);if(Math.abs(xx-x)<rx*.94&&Math.abs(yy-y)<ry*.94)continue;spark(c,xx,yy,1.2+rand(j+70)*2.3,d.accent,.36+.43*Math.pow(Math.sin(t*1.7+j),2),q)}
 }
 if(active){
  let opacity=Math.pow(1-p,.8),expand=ease(p),ground=y+ry*.84;
  if(!front){halo(c,x,ground,rx*(1.8+expand*1.2),d.accent,.6*opacity);ring(c,x,ground,rx*(.8+expand*2),ry*(.10+expand*.31),d.color,opacity*.7,2.2);ring(c,x,ground,rx*(.6+expand*1.6),ry*(.06+expand*.25),d.accent,opacity*.8,1)}
  for(let i=0;i<(low?24:52);i++){
   let v={q:rand(i+1)*TAU,v:.45+rand(i+50)*1.1,r:2+rand(i+90)*4,delay:rand(i+170)*.12,spin:rand(i+210)*TAU},s=clamp((p-v.delay)*1.25);
   if(s<=0||s>=1)continue;
   let distance=ease(s)*rx*2.6*v.v,xx=x+Math.cos(v.q)*distance,yy=ground+Math.sin(v.q)*distance*.42-ry*1.10*Math.sin(s*Math.PI)*v.v;
   let a=Math.pow(1-s,1.2)*.85,r=v.r*(.75+.3*(1-s));
   let inside=Math.abs(xx-x)<rx*.96&&yy<y+ry*.94&&yy>y-ry*.94;if(front===inside)continue;
   if(i%3===0){switch(index){case 0:paw(c,xx,yy,r,d.color,a,v.spin);break;case 1:case 4:paw(c,xx,yy,r,d.accent,a,v.spin,true);break;case 2:petal(c,xx,yy,r*1.6,d.color,a,v.q+1.5);break;case 3:scaleGlyph(c,xx,yy,r,d.accent,a,v.q);break;case 5:blossom(c,xx,yy,r,d.color,a,v.spin);break;case 6:petal(c,xx,yy,r,d.color,a,v.spin+s);break;case 7:petal(c,xx,yy,r*1.8,d.accent,a,v.spin+s,1);break;case 8:paw(c,xx,yy,r,d.accent,a,v.spin);break;case 9:coin(c,xx,yy,r,d.accent,a,v.spin+s*8);break}}else spark(c,xx,yy,r*.61,d.accent,a,v.q)
  }
 }
 c.restore();
}
global.MatgoWishEffects3932={data,draw};
})(typeof window==='undefined'?globalThis:window);
