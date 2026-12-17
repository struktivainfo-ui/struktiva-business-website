/* A perspective projection of the STRUKTIVA outline. Extruded, bevelled faces, local studio lighting. */
(()=>{
'use strict';
const $=s=>document.querySelector(s), canvas=$('#crystal');
if(!canvas)return;
const ctx=canvas.getContext('2d',{alpha:true});
if(!ctx)return;
const de=document.documentElement.lang==='de',home=!!$('.hero'),stage=home?$('.crystal-stage'):$('.sphere');
const motion=$('.motion-key'),spin=$('.spin-it'),wrap=home?$('.motion-controls'):$('.agency-spin');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduce.matches,active=!home,inView=true,anim=0,last=0,elapsed=0,roll=0,angle=0,drag=null,tilt=0,focus=0;
const TAU=Math.PI*2;
const shape=[[12,2],[40,2],[33,11],[12,11],[9,15],[31,24],[33,30],[25,40],[0,40],[7,31],[23,31],[25.6,27.7],[4,18],[2,14]].map(([x,y])=>[(x-20)/20,(y-21)/20]);
function inset(i,r){
  const n=shape.length,[x,y]=shape[i];
  const normal=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);return [-dy/l,dx/l]};
  const [u,v]=normal(shape[(i+n-1)%n],shape[i]),[a,b]=normal(shape[i],shape[(i+1)%n]);
  const scale=r/(1+a*u+b*v);
  return [x+(a+u)*scale,y+(b+v)*scale];
}
const rings=[[-.155,.054],[-.103,0],[.103,0],[.155,.054]].map(([depth,d])=>shape.map((_,i)=>[...inset(i,d),depth]));
function render(yaw,time){
  const pitch=-.119+.051*Math.sin(time*.9)+tilt,c=Math.cos(yaw),s=Math.sin(yaw),u=Math.sin(pitch),v=Math.cos(pitch);
  const W=canvas.width,scale=W*.412;
  const project=([x,y,z])=>{
    const a=x*c+z*s,b=z*c-x*s,d=b*v+y*u,f=5.8/(5.8-d)*scale;
    return [W/2+a*f,W/2+(y*v-b*u)*f,d];
  };
  const slices=rings.map(r=>r.map(project)),sides=[];
  const path=ps=>{ctx.beginPath();ps.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()};
  const grad=(x,y,x2,y2,cols)=>{const g=ctx.createLinearGradient(x,y,x2,y2);cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g};
  ctx.clearRect(0,0,W,W);
  for(let k=0;k<3;k++){
    const ring=slices[k],other=slices[k+1];
    ring.forEach((a,i)=>{
      const j=(i+1)%ring.length,b=ring[j],p=other[j],q=other[i];
      const normal=(b[0]-a[0])*(q[1]-a[1])-(q[0]-a[0])*(b[1]-a[1]);
      if(normal<0)return;
      const intensity=Math.cos(Math.atan2(b[1]-a[1],b[0]-a[0])-.68+yaw*.66+Math.sin(time)*.15);
      const color=k===1?(intensity>.35?['#011974','#115bff','#4eecff','#021da9']:['#001964','#0735d9','#001347','#0b59ff']):
          (intensity>0?['#33bfff','#eaffff','#1688ff','#0013b7']:['#001166','#247bff','#0958ff','#96ffff']);
      sides.push({z:(a[2]+b[2]+p[2]+q[2])*.25,pts:[a,b,p,q],fill:grad(...[a[0],a[1],p[0],p[1]],color)});
    });
  }
  const front=c>=0?slices[3]:slices[0];
  const blue=grad(W*(.2+.22*s),W*.08,W*(.62-.15*s),W*.96,['#011974','#0766ff','#0b29d7','#031177','#066dff','#0915a6','#0473ff']);
  const draw=f=>{path(f.pts);ctx.fillStyle=f.fill;ctx.fill();ctx.strokeStyle='#c9f8ffae';ctx.lineWidth=W*.0014;ctx.stroke()};
  sides.sort((a,b)=>a.z-b.z);
  const mid=sides.filter(f=>f.z<=0),near=sides.filter(f=>f.z>0);
  mid.forEach(draw);
  draw({pts:front,fill:blue});
  ctx.save();path(front);ctx.clip();
  const triangles=[[0,1,3],[3,4,0],[4,6,5],[4,6,12],[12,6,11],[11,7,6],[9,7,10],[9,7,8],[12,13,0]];
  triangles.forEach(([a,b,d],j)=>{
    path([front[a],front[b],front[d]]);
    const [x,y]=front[a],[x2,y2]=front[b];
    ctx.fillStyle=grad(x,y,x2,y2,j%2?['#00105099','#1787ff12','#60eaff72']:['#0125ee50','#76edff85','#0f359042']);ctx.fill();
  });
  const drift=W*(.51+.7*Math.sin(time*.81+.42+yaw));
  ctx.fillStyle=grad(drift-W*.31,W*.32,drift+W*.15,W*.57,['#52bdff00','#1da2f411','#92ffff9a','#ffffff22','#80faff00']);ctx.fillRect(0,0,W,W);
  ctx.restore();
  near.forEach(draw);
  [0,2,4,8,11].forEach((i,j)=>{
    const g=Math.pow((Math.sin(time*1.6+j*2.7+yaw)+1)*.5,4);
    if(g<.01)return;
    const [x,y]=front[i],r=W*(.017+.055*g);
    const lamp=ctx.createRadialGradient(x,y,0,x,y,r);lamp.addColorStop(0,'white');lamp.addColorStop(.28,'#9bfbff94');lamp.addColorStop(1,'#30aeff00');
    ctx.fillStyle=lamp;ctx.fillRect(x-r,y-r,2*r,2*r);
  });
}
function frame(now){
  anim=0;
  if(!active||!inView||document.hidden)return;
  const dt=Math.max(0,Math.min(.06,(now-last)/1000));last=now;
  if(!paused&&!drag){
    elapsed+=dt;
    roll*=Math.exp(-dt*3);
    tilt+=(focus-tilt)*.12;
  }
  render(angle-roll-.26+.35*Math.sin(elapsed*.82),elapsed);
  if(!paused&&!drag)anim=requestAnimationFrame(frame);
}
function play(){
  cancelAnimationFrame(anim);last=performance.now();frame(last);
  document.body.classList.toggle('motion-off',paused);
  motion.setAttribute('aria-label',paused?(de?'Animation abspielen':'Play motion'):(de?'Animation pausieren':'Pause motion'));
}
function rotate(){
  if(paused){angle+=.76;roll=0}else{angle+=TAU;roll=TAU}
  play();
}
function update(){stage.classList.toggle('live',active);if(home)spin.setAttribute('aria-pressed',String(active));play()}
motion.onclick=()=>{paused=!paused;play()};
spin.onkeydown=e=>{
  if(active&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();angle+=(e.key==='ArrowRight'?.25:-.25);roll=0;play();
  }
};
spin.onclick=()=>{
  if(home){active=!active;update();if(!active)return}
  rotate();
};
canvas.onpointerdown=e=>{
  if(e.button!==0)return;
  drag={x:e.clientX,angle:angle-roll};roll=0;angle=drag.angle;canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove=e=>{
  if(drag){angle=drag.angle+(e.clientX-drag.x)*.014;play()}
  else focus=(e.offsetY/canvas.offsetHeight-.5)*.24;
};
canvas.onpointerleave=()=>focus=0;
canvas.onpointerup=canvas.onpointercancel=()=>{if(drag){drag=null;play()}};
if(home){
  const primary=$('.art-layer');
  const sync=()=>{
    spin.hidden=primary.hidden;
    if(primary.hidden){active=false;update()}
  };
  new MutationObserver(sync).observe(primary,{attributes:true,attributeFilter:['hidden']});
  canvas.addEventListener('touchstart',ev=>ev.stopPropagation(),{passive:true});
  canvas.addEventListener('touchend',ev=>ev.stopPropagation(),{passive:true});
}
if('IntersectionObserver' in window)new IntersectionObserver(items=>{inView=items[0].isIntersecting;play()}).observe(home?$('.art'):stage);
document.addEventListener('visibilitychange',play);
reduce.addEventListener('change',()=>{paused=reduce.matches;play()});
wrap.hidden=false;update();
})();
