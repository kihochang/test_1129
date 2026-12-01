
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';
const worlds=new Map(); const colors=['#ff2253','#ffb90c','#00cf69','#0c90ff','#91acc0'];
function mesh(s,g,c,x,y,z){const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.85}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;s.add(m);return m}
function ball(s,c,x,y,z,a,b=a,d=a){let m=mesh(s,new T.SphereGeometry(1,16,12),c,x,y,z);m.scale.set(a,b,d);return m}
function tree(s,x,z,h){mesh(s,new T.CylinderGeometry(.055,.09,h*.6,8),0x9a673b,x,h*.3,z);for(let k=0;k<3;k++)mesh(s,new T.ConeGeometry(h*(.43-k*.08),h*.65,9),[0x659d56,0x78b966,0x92c875][k],x,h*(.48+k*.22),z)}
function mountain(s,x,z,r,h,warm=false,season=3){let g=new T.BufferGeometry(),v=[],cs=[];let n=24, rings=[0,.24,.53,.78,1], heights=[h,h*.81,h*.47,h*.17,0];let pts=rings.map((a,j)=>Array.from({length:n},(_,i)=>{let t=i/n*Math.PI*2;let rr=r*a*(1+.16*Math.sin(i*7+j));return new T.Vector3(x+Math.cos(t)*rr,heights[j]+(j===0||j===4?0:.09*Math.sin(i*5)),z+Math.sin(t)*rr)}));for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){let k=(i+1)%n;for(let p of [pts[j][i],pts[j+1][i],pts[j+1][k],pts[j][i],pts[j+1][k],pts[j][k]]){v.push(p.x,p.y,p.z);let c=new T.Color(season===3?(j<=1?0xfffaf0:0x7794ad):j===0?0x8b9180:j===1?0x929789:season===2?0xb58a60:0x73965b);c.multiplyScalar(.85+.15*Math.sin(i*4)**2);cs.push(c.r,c.g,c.b)}}g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.computeVertexNormals();let m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}));m.castShadow=true;m.receiveShadow=true;s.add(m)}
let season=0;
const names=['봄 · 벚꽃 정원','여름 · 피크닉','가을 · 단풍길','겨울 · 눈꽃 마을'];const mountains=['봄 · 폭포산','여름 · 푸른 봉우리','가을 · 노을 능선','겨울 · 구름 설산'];
function build(el,k,isMountain,rewards){let s=new T.Scene();let palette=[0xa9ce83,0x91c966,0xd5a35d,0xe9f3fc];s.background=new T.Color([0xf5d9e4,0xc5e7f5,0xffcf9c,0xc9dff6][k]);let renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1));renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;el.append(renderer.domElement);let cam=new T.OrthographicCamera(-2.7,2.7,1.75,-1.75,.1,40);s.add(new T.HemisphereLight(0xfff5e7,0x82916e,1.8));let sun=new T.DirectionalLight(k===2?0xffad70:0xffefd4,2.6);sun.position.set(-4,7,3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-4;sun.shadow.camera.right=4;sun.shadow.camera.top=4;sun.shadow.camera.bottom=-4;s.add(sun);mesh(s,new T.BoxGeometry(5.4,.25,3.6),0xa37b53,0,-.19,0);mesh(s,new T.BoxGeometry(5.35,.12,3.55),palette[k],0,-.03,0);mesh(s,new T.PlaneGeometry(200,200),palette[k],0,-.34,0).rotation.x=-Math.PI/2;let flowers=[],clouds=[],petals=[];
function box(c,x,y,z,a,b,d){return mesh(s,new T.BoxGeometry(a,b,d),c,x,y,z)}
function rock(x,z,r,c){let m=mesh(s,new T.DodecahedronGeometry(r,0),c,x,r*.35,z);m.scale.y=.65;return m}
function decid(x,z,h){mesh(s,new T.CylinderGeometry(.07,.13,h*.75,9),0x98643f,x,h*.37,z);let cs=[[0xf5a6c3,0xffd4e3,0xfbd9ed],[0x72ad49,0xa8d36b,0x8bc45a],[0xe66c38,0xf3b846,0xc84e36],[0xf5faff,0xdce9f5,0xffffff]][k];for(let j=0;j<11;j++){let a=j*2.4;ball(s,cs[j%3],x+Math.cos(a)*h*.29,h*(.78+.17*Math.sin(j)),z+Math.sin(a)*h*.29,h*.27,h*.24,h*.27)}}
function flower(x,z,c){let f=new T.Group();mesh(f,new T.CylinderGeometry(.018,.025,.18,6),0x659b42,0,.09,0);for(let j=0;j<6;j++)ball(f,c,.085*Math.cos(j*1.047),.2,.085*Math.sin(j*1.047),.065,.035,.065);ball(f,0xffcc55,0,.23,0,.06,.04,.06);f.position.set(x,0,z);s.add(f);flowers.push(f)}
function pond(x,z,a,b){ball(s,k===3?0xb0d8ef:0x70c8d8,x,.045,z,a,.045,b);for(let j=0;j<16;j++){let q=j*Math.PI/8;rock(x+a*Math.cos(q),z+b*Math.sin(q),.085,0xd9d0bb)}}
function path(x,z,dx,dz,n){for(let j=0;j<n;j++)ball(s,0xe4d1a9,x+dx*j,.04,z+dz*j+.14*Math.sin(j),.15,.035,.11)}
function lantern(x,z){box(0x98613d,x,.23,z,.07,.46,.07);box(0xffd98b,x,.48,z,.18,.22,.18);mesh(s,new T.ConeGeometry(.17,.12,4),0x9c6446,x,.65,z).rotation.y=.785}
function pine(x,z,h){tree(s,x,z,h);if(k===3)for(let j=0;j<3;j++)mesh(s,new T.ConeGeometry(h*(.34-j*.07),h*.38,9),0xf8fcff,x,h*(.62+j*.22),z)}
if(!isMountain){if(k===0){decid(-1.75,-.65,1.55);decid(1.85,-1.1,.9);pond(.6,.1,1.05,.65);for(let j=0;j<12;j++){let x=-.65+j*.11;box(0xb96a46,x,.16+.28*Math.sin(j*Math.PI/11),.12,.12,.09,.65)}for(let z of [-.24,.48])for(let j=0;j<6;j++)box(0xa8553c,-.65+j*.24,.38+.28*Math.sin(j*Math.PI/5),z,.07,.32,.07);lantern(-1.2,1);lantern(1.65,.9)}if(k===1){decid(1.55,-.75,1.6);pond(-1.4,.6,.7,.48);let tent=mesh(s,new T.CylinderGeometry(0,.65,.85,3),0xffdca2,-1.2,.43,-.75);tent.rotation.y=.5;box(0xf5ae9c,.6,.04,.65,.95,.04,.65);for(let j=0;j<5;j++)box(0xfff3dc,.22+j*.18,.07,.65,.08,.01,.65);path(-.6,1.3,.18,-.12,8)}if(k===2){decid(-1.8,-.8,1.45);decid(1.55,.1,1.25);decid(.6,-1.3,.95);path(-2,1.2,.29,-.19,14);box(0xa36d40,-.7,.25,-.3,.85,.12,.32);box(0xa36d40,-.7,.48,-.46,.85,.3,.08);for(let x of [-1,-.4])box(0x805633,x,.12,-.3,.09,.24,.2);lantern(1.8,-1)}if(k===3){pond(.75,.35,1.1,.7);decid(-1.8,-.7,1.3);pine(1.9,-1,1.1);ball(s,0xffffff,-.8,.32,.6,.32);ball(s,0xffffff,-.8,.78,.6,.23);ball(s,0xe7a14b,-.8,.78,.82,.07,.055,.13);for(let x of [-.88,-.72])ball(s,0x473d39,x,.83,.79,.035);lantern(-2,1);lantern(2,1)}for(let j=0;j<32;j++){let x=2.3*Math.sin(j*12.4),z=1.45*Math.cos(j*8.2);if(k!==3&&Math.abs(x)>1.1)flower(x,z,k===0?0xffc6dd:k===1?0xffe26b:0xf1a347);else if(k===3)ball(s,0xffffff,x,.035,z,.16,.055,.12)}if(k!==1)for(let j=0;j<20;j++)petals.push(ball(s,[0xffb9d4,0,0xe79b43,0xffffff][k],0,0,0,.065,.025,.04));}
else{let peaks=[ [[-1,-.4,1.25,1.65],[.85,-.65,1.1,1.85]], [[.1,-.35,1.65,2.45],[-1.6,.2,.7,.95]], [[-1.4,-.45,.95,1.55],[0,-.7,1.1,2.0],[1.45,-.35,.85,1.45]], [[.1,-.5,1.65,2.65],[1.55,.1,.75,1.35]] ][k];for(let p of peaks)mountain(s,...p,k===2,k);for(let j=0;j<9;j++){let x=-2.2+j*.55,z=1.1+.25*Math.sin(j*2);if(k===0)flower(x,z,0xf6a4cb);else if(k===2)decid(x,z,.45+.12*(j%3));else pine(x,z,.5+.15*(j%3))}if(k===0){pond(.2,.9,.65,.4);for(let j=0;j<14;j++)ball(s,0x8eddf0,.05+.035*Math.sin(j),1.35-j*.085,-.05+j*.075,.13,.10,.10);box(0xa87847,-1.7,.25,.65,.65,.12,.5)}if(k===1){path(-2,1.25,.24,-.07,12);mesh(s,new T.CylinderGeometry(.025,.025,.65,8),0x936c45,.1,2.77,-.35);box(0xffbd62,.27,2.95,-.35,.34,.2,.04)}if(k===2){ball(s,0xffc76b,2,1.65,-1.4,.33);for(let j=0;j<3;j++){box(0xc18a58,1.5,.2+j*.22,.8,.55-j*.1,.2,.45-j*.08);mesh(s,new T.ConeGeometry(.43-j*.06,.2,4),0x9b4c36,1.5,.4+j*.22,.8).rotation.y=.785}}if(k===3){for(let j=0;j<7;j++){let m=mesh(s,new T.OctahedronGeometry(.12+j*.018),0x8dd9f1,-2+j*.24,.18,1.2);m.scale.y=1.8}pond(1.5,1,.55,.32)}for(let j=0;j<3;j++){let g=new T.Group();for(let l=0;l<5;l++)ball(g,k===2?0xffd6b8:0xfffdf7,(l-2)*.22,.07*Math.sin(l),.08*Math.cos(l),.25,.16,.2);g.position.set(-2+j*1.8,1.1+j*.25,-.3+j*.55);s.add(g);clouds.push(g)}}
return {el,s,renderer,cam,flowers,clouds,petals};}


function dispose(w){
 for(const scene of [w.s])scene.traverse(o=>{o.geometry?.dispose();if(o.material)o.material.dispose()});
 w.env?.dispose();w.disposed=true;w.renderer.dispose();w.renderer.forceContextLoss();w.el.remove();
}
let raf=0,last=0,t=0,failed=false;
function resize(w){const a=w.el.clientWidth,b=w.el.clientHeight;if(!a||!b)return false;
 if(w.width!==a||w.height!==b){w.width=a;w.height=b;w.renderer.setSize(a,b,false);w.cam.left=-2.85;w.cam.right=2.85;w.cam.top=2.85*b/a;w.cam.bottom=-w.cam.top;w.cam.updateProjectionMatrix();}
 return true;
}
function frame(now){raf=0;if(!worlds.size||document.hidden)return;if(now-last<100){raf=requestAnimationFrame(frame);return;}if(document.querySelector('#rankmodal31,#dv340,#pudding353,#modal8,.trade372,.exchangeShade372,.gameResult365')){last=now;raf=requestAnimationFrame(frame);return;}const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!reduced)t+=Math.min(.10,(now-(last||now))/1000);last=now;
 if(!document.hidden)for(const w of worlds.values()){
 if(!resize(w)||!w.el.isConnected||w.el.closest("#app")?.getBoundingClientRect().width===0)continue;const a=35*Math.PI/180;w.cam.position.set(0,8*Math.sin(a),8*Math.cos(a));w.cam.lookAt(0,.35,0);
 w.clouds.forEach((c,j)=>c.position.x=((t*.23+j*1.8)%6)-3);w.flowers.forEach((f,j)=>f.rotation.z=.12*Math.sin(t*2+j));
 if(w.flowers.butterfly){w.flowers.butterfly.position.set(Math.sin(t*.8)*1.6,.65+.15*Math.sin(t*2),Math.cos(t*.7));w.flowers.wings.forEach((v,j)=>v.rotation.z=(j?1:-1)*Math.sin(t*15)*.8)}
 w.petals.forEach((p,j)=>{p.position.set(-2.3+((t*.35+j*.71)%4.6),.12+((3+j*.37-t*.22)%1.6+1.6)%1.6,-1.3+((j*.47)%2.6)+.12*Math.sin(t+j));p.rotation.set(t+j,t*.7,j)});
 if(w.flowers.flag)w.flowers.flag.rotation.y=.3*Math.sin(t*3);w.renderer.autoClear=true;w.renderer.render(w.s,w.cam);
 

 }
 if(worlds.size)raf=requestAnimationFrame(frame);
}
function sync(){if(failed)return;const live=new Set();try{
 for(const land of document.querySelectorAll('body.purin.ingame .board8 .land[data-gems365]')){
 const i=Number(land.closest('[data-tile]').dataset.tile);const rewards=JSON.parse(land.dataset.gems365);const k=Number(land.dataset.season365);const mountain=land.classList.contains('mount');const key=[i,k,mountain].join(':');live.add(key);
 let w=worlds.get(key);if(!w){const el=document.createElement('div');el.className='terrain365';w=build(el,k,mountain,rewards);worlds.set(key,w);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate([{opacity:0,transform:'scale(.91)'},{opacity:1,transform:'scale(1)'}],{duration:420,easing:'ease-out'});w.renderer.domElement.addEventListener('webglcontextlost',()=>{if(w.disposed||!worlds.has(key)||worlds.get(key)!==w)return;failed=true;for(const x of worlds.values())dispose(x);worlds.clear();document.querySelectorAll('.land.has3d365').forEach(x=>x.classList.remove('has3d365'));});}
 if(w.el.parentElement!==land)land.append(w.el);land.classList.add('has3d365');
 }
 for(const [key,w] of worlds)if(!live.has(key)){dispose(w);worlds.delete(key);}
 if(worlds.size&&!raf&&!document.hidden)raf=requestAnimationFrame(frame);
 }catch(e){console.warn('3D 경기장 대신 기존 배경을 사용합니다.',e);failed=true;for(const w of worlds.values())dispose(w);worlds.clear();document.querySelectorAll('.land.has3d365').forEach(x=>x.classList.remove('has3d365'));}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else if(worlds.size&&!raf){last=0;raf=requestAnimationFrame(frame);}});window.syncArena365=sync;sync();
