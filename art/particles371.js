/* One bounded canvas per effect layer, instead of a DOM node and animation per particle. */
(()=>{
 const states=new WeakMap();
 function spawn(layer,p){
  let st=states.get(layer);
  if(!st){const canvas=document.createElement('canvas');canvas.className='particles371';canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2';canvas.width=innerWidth;canvas.height=innerHeight;layer.append(canvas);st={canvas,ctx:canvas.getContext('2d'),particles:[],raf:0};states.set(layer,st);}
  if(!st.ctx||st.particles.length>=120)return;
  st.particles.push({...p,start:performance.now()+(p.delay||0)});
  if(!st.raf)st.raf=requestAnimationFrame(t=>draw(layer,st,t));
 }
 function draw(layer,st,t){st.raf=0;if(!layer.isConnected||document.hidden){st.canvas.remove();states.delete(layer);return;}const {ctx,canvas}=st;ctx.clearRect(0,0,canvas.width,canvas.height);st.particles=st.particles.filter(p=>t<p.start+p.duration);for(const p of st.particles){if(t<p.start)continue;const f=(t-p.start)/p.duration,u=1-Math.pow(1-f,2),scale=f<.2?.25+f*4.8:1.2*(1-f)+.12;ctx.save();ctx.translate(p.x+p.dx*u,p.y+p.dy*u+(p.kind==='fire'?-38:18)*f*f);ctx.rotate((p.rot||0)+f*1.4);ctx.scale(scale,scale);ctx.globalAlpha=Math.min(1,f*8)*(1-f*f);ctx.fillStyle=p.color;const r=p.size*.5;ctx.beginPath();if(p.kind==='fire'){ctx.fillStyle='#ff8c30';ctx.ellipse(0,0,r*.65,r*2.1,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff0a0';ctx.beginPath();ctx.ellipse(0,r*.4,r*.3,r,0,0,Math.PI*2);}else if(p.kind==='shard'){ctx.moveTo(0,-r*1.6);ctx.lineTo(r,0);ctx.lineTo(0,r*1.6);ctx.lineTo(-r,0);ctx.closePath();ctx.fill();ctx.fillStyle='#ecffff';ctx.beginPath();ctx.moveTo(0,-r*1.6);ctx.lineTo(r,0);ctx.lineTo(0,r*.45);ctx.closePath();}else if(p.kind==='rune'){ctx.strokeStyle=p.color;ctx.lineWidth=1.3;ctx.moveTo(0,-r);ctx.lineTo(r,0);ctx.lineTo(0,r);ctx.lineTo(-r,0);ctx.closePath();ctx.moveTo(-r*.6,0);ctx.lineTo(r*.6,0);ctx.moveTo(0,-r*.6);ctx.lineTo(0,r*.6);ctx.stroke();ctx.restore();continue;}else if(p.kind==='ray'){ctx.ellipse(0,0,1,r*2.2,0,0,Math.PI*2);}else{for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?r*.27:r*1.25;const x=Math.sin(a)*rr,y=Math.cos(a)*rr;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();}ctx.fill();ctx.restore();}if(st.particles.length)st.raf=requestAnimationFrame(t=>draw(layer,st,t));else{canvas.remove();states.delete(layer);}}
 window.particle371=spawn;
})();
