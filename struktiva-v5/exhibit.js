/* Interactive version of the same meshes as our offline product renders. */
(()=>{
'use strict';
const exhibit=document.querySelector('[data-mesh]');
if(!exhibit||!window.STRUKTIVA_MESH)return;
const canvas=exhibit.querySelector('canvas'),freeze=exhibit.querySelector('.freeze-it'),rotate=exhibit.querySelector('.rotate-it');
const en=document.documentElement.lang==='en',reduce=matchMedia('(prefers-reduced-motion: reduce)');
let gl=canvas.getContext('webgl',{antialias:true,alpha:true,powerPreference:'low-power'});
// Use a depth buffer and the same model if the browser lacks accelerated WebGL.
// Keep the full-detail product render visible until the user asks to turn it.
function manualViewer(){
 const w=540,half=w/2,ctx=canvas.getContext('2d');if(!ctx)return;
 canvas.width=w;canvas.height=w;
 const [n,src]=window.STRUKTIVA_MESH,raw=Uint8Array.from(atob(src),c=>c.charCodeAt(0));
 const idx=new Uint16Array(raw.buffer,n*10),v=new DataView(raw.buffer),p=new Float32Array(n*6);
 const surface=ctx.createImageData(w,w),buf=surface.data,depth=new Float32Array(w*w);
 const size=half*(['web','flow','hub','fitness'].includes(exhibit.dataset.mesh)?.48:.52);
 const base=[[19,71,249],[236,245,255],[169,192,226],[12,37,93],[12,153,252]];
 function show(angle){
  const c=Math.cos(angle),s=Math.sin(angle),u=Math.cos(.31),b=Math.sin(.31);
  buf.fill(0);depth.fill(-10);
  for(let j=0;j<n;j++){
   const k=j*10,f=j*6;
   const x=v.getInt16(k,true)/6000,y=v.getInt16(k+2,true)/6000,z=v.getInt16(k+4,true)/6000;
   const a=x*s+y*c;p[f]=half+(x*c-y*s)*size;p[f+1]=half-(z*u+a*b)*size;p[f+2]=z*b-a*u;
   const nx=v.getInt8(k+6)/126,ny=v.getInt8(k+7)/126,nz=v.getInt8(k+8)/126;
   const t=nx*s+ny*c,xx=nx*c-ny*s,yy=nz*u+t*b,zz=nz*b-t*u;
   const r=yy*zz*2,co=base[raw[k+9]];
   const shade=.70+.30*Math.max(0,yy*.76+zz*.59-xx*.38)+r*.14+(raw[k+9]===2?.18*Math.sin(r*8):0);
   const accent=100*Math.pow(1-Math.abs(zz),3)+105*Math.max(0,1-7*Math.abs(.58-r-xx*.2))+68*Math.max(0,1-6*Math.abs(-.71-r));
   for(let h=0;h<3;h++)p[f+3+h]=Math.min(255,co[h]*shade+accent*(.72+h*.14));
  }
  for(let k=0;k<idx.length;k+=3){
   const a=6*idx[k],q=6*idx[k+1],d=6*idx[k+2];
   const x=p[a],y=p[a+1],x1=p[q],y1=p[q+1],x2=p[d],y2=p[d+1];
   const det=(y1-y2)*(x-x2)+(x2-x1)*(y-y2);if(Math.abs(det)<.01)continue;
   const x0=Math.max(0,Math.ceil(Math.min(x,x1,x2))),xn=Math.min(w-1,Math.floor(Math.max(x,x1,x2)));
   const yn=Math.min(w-1,Math.floor(Math.max(y,y1,y2)));
   for(let j=Math.max(0,Math.ceil(Math.min(y,y1,y2)));j<=yn;j++)for(let i=x0;i<=xn;i++){
    const l=((y1-y2)*(i-x2)+(x2-x1)*(j-y2))/det,m=((y2-y)*(i-x2)+(x-x2)*(j-y2))/det,o=1-l-m;
    if(l<-.00001||m<-.00001||o<-.00001)continue;
    const z=l*p[a+2]+m*p[q+2]+o*p[d+2],h=j*w+i;if(z<depth[h])continue;
    depth[h]=z;
    for(let b=0;b<3;b++)buf[h*4+b]=l*p[a+3+b]+m*p[q+3+b]+o*p[d+3+b];
    buf[h*4+3]=255;
   }
  }
  ctx.putImageData(surface,0,0);exhibit.classList.add('ready');
 }
 let yaw=-.351,dragging=null,frame=0;
 const stop=()=>{cancelAnimationFrame(frame);frame=0;freeze.hidden=true};
 const turn=delta=>{stop();yaw+=delta;show(yaw)};
 rotate.onclick=()=>{
  stop();if(reduce.matches)return turn(.72);
  freeze.hidden=false;
  const start=performance.now(),from=yaw;
  function spin(now){
   const t=Math.max(0,Math.min(1,(now-start)/1480));
   yaw=from+Math.PI*(1-Math.cos(t*Math.PI));show(yaw);
   if(t<1)frame=requestAnimationFrame(spin);else{stop();if(Math.abs(Math.cos(yaw+.351)-1)<.001)exhibit.classList.remove('ready')}
  }
  frame=requestAnimationFrame(spin);
 };
 freeze.onclick=stop;freeze.hidden=true;
 rotate.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowLeft'?-.3:.3)}};
 canvas.style.pointerEvents='auto';canvas.style.touchAction='pan-y';canvas.style.cursor='grab';
 canvas.onpointerdown=e=>{if(e.button)return;stop();dragging=e.clientX;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(dragging!==null){turn((e.clientX-dragging)*.016);dragging=e.clientX}};
 canvas.onpointerup=canvas.onpointercancel=()=>{dragging=null};
 exhibit.querySelector('.ex-controls').hidden=false;
}


if(!gl)return manualViewer();
const vs=`
  attribute vec3 aPos,aNormal;
  attribute float aMat;
  varying vec3 normal,position;
  varying float metal;
  uniform vec2 angle;
  uniform float scale;
  vec3 pivot(vec3 p){
    float c=cos(angle.x),s=sin(angle.x),u=cos(angle.y),v=sin(angle.y);
    vec3 r=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);
    return vec3(r.x,r.z*u+r.y*v,r.z*v-r.y*u);
  }
  void main(){
    position=pivot(aPos/6000.0);
    normal=normalize(pivot(aNormal));
    metal=aMat;
    gl_Position=vec4(position.xy*scale,-position.z*.24,1.0-position.z*.035);
  }`;
const fs=`
  precision mediump float;
  varying vec3 normal,position;
  varying float metal;
  void main(){
    vec3 n=normalize(normal),v=normalize(vec3(0.,0.,9.)-position);
    vec3 r=reflect(-v,n);
    float k=max(0.,dot(n,normalize(vec3(-.43,.76,.63))));
    float f=pow(1.-clamp(dot(n,v),0.,1.),3.);
    vec3 color=vec3(.025,.186,.938);
    if(metal>.5)color=vec3(.91,.967,1.);
    if(metal>1.5)color=vec3(.59,.71,.90);
    if(metal>2.5)color=vec3(.018,.056,.204);
    if(metal>3.5)color=vec3(.066,.60,1.);
    vec3 env=mix(vec3(.21,.49,.95),vec3(.94,.99,1.),smoothstep(-.4,.78,r.y));
    float l=clamp(.53+.40*k+.15*r.y,.29,1.12);
    float a=smoothstep(.86,.95,abs(dot(r,normalize(vec3(.86,.08,-.2)))));
    float b=pow(max(0.,dot(r,normalize(vec3(-.36,.74,.5)))),18.);
    float c=pow(max(0.,dot(r,normalize(vec3(.1,-.82,.38)))),26.);
    float streak=(1.-smoothstep(.0,.09,abs(r.y-.39+r.x*.24)))*.32;
    vec3 result=color*l + env*(.09+.70*f) + (.44*a+b*.79+.73*c+streak)*vec3(.69,.84,1.);
    if(metal>1.5 && metal<2.5)result*=.82+.17*sin(8.*r.y+1.)+.12*cos(14.*r.y);
    gl_FragColor=vec4(result,1.);
  }`;
const program=gl.createProgram();
function shader(code,type){
 const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))return false;
 gl.attachShader(program,s);return true;
}
if(!shader(vs,gl.VERTEX_SHADER)||!shader(fs,gl.FRAGMENT_SHADER))return;
gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;gl.useProgram(program);
const [count,base64]=window.STRUKTIVA_MESH;
const data=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
const buf=(target,arr)=>{const ob=gl.createBuffer();gl.bindBuffer(target,ob);gl.bufferData(target,arr,gl.STATIC_DRAW)};
buf(gl.ARRAY_BUFFER,data.subarray(0,count*10));buf(gl.ELEMENT_ARRAY_BUFFER,data.subarray(count*10));
for(const [name,n,type,offset] of [['aPos',3,gl.SHORT,0],['aNormal',3,gl.BYTE,6],['aMat',1,gl.UNSIGNED_BYTE,9]]){
 const arg=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(arg);gl.vertexAttribPointer(arg,n,type,false,10,offset);
}
const angle=gl.getUniformLocation(program,'angle');
gl.uniform1f(gl.getUniformLocation(program,'scale'),['web','flow','hub','fitness'].includes(exhibit.dataset.mesh)?.48:.52);
gl.enable(gl.DEPTH_TEST);
let yaw=-.351, pitch=.31,time=0, roll=0, frame=0, old=0, grabbed=null, playing=!reduce.matches, seen=false, aimed=.31;
function draw(now){
 frame=0;if(!seen||document.hidden)return;
 if(now-old<32&&playing&&!grabbed){frame=requestAnimationFrame(draw);return}
 const dt=Math.min(.08,(now-old)/1000);old=now;
 if(!grabbed&&playing){time+=dt;roll*=Math.exp(-dt*3.1);pitch+=(aimed-pitch)*.1}
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform2f(angle,yaw-roll+.33*Math.sin(.85*time),pitch+.035*Math.sin(time));
 gl.drawElements(gl.TRIANGLES,(data.length-count*10)/2,gl.UNSIGNED_SHORT,0);
 exhibit.classList.add('ready');
 if(playing&&!grabbed)frame=requestAnimationFrame(draw);
}
function refresh(){
 cancelAnimationFrame(frame);old=0;draw(performance.now());
 freeze.setAttribute('aria-label',playing?(en?'Pause motion':'Animation pausieren'):(en?'Play motion':'Animation starten'));
 freeze.querySelector('use').setAttribute('href',playing?'#i-pause':'#i-play');
}
freeze.onclick=()=>{playing=!playing;refresh()};
rotate.onclick=()=>{if(playing){yaw+=2*Math.PI;roll=2*Math.PI}else yaw+=.75;refresh()};
rotate.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();yaw+=e.key==='ArrowLeft'?-.31:.31;refresh()}};
canvas.onpointerdown=e=>{if(e.button)return;grabbed={start:e.clientX,from:yaw-roll};roll=0;canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(grabbed){yaw=grabbed.from+(e.clientX-grabbed.start)*.014;refresh()}else aimed=.31+(.5-e.offsetY/canvas.offsetHeight)*.48};
canvas.onpointerleave=()=>aimed=.31;
canvas.onpointerup=canvas.onpointercancel=()=>{grabbed=null;refresh()};
canvas.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(frame);seen=false;exhibit.classList.remove('ready');exhibit.querySelector('.ex-controls').hidden=true});
exhibit.querySelector('.ex-controls').hidden=false;
document.addEventListener('visibilitychange',refresh);reduce.addEventListener('change',()=>{playing=!reduce.matches;refresh()});
if('IntersectionObserver' in window)new IntersectionObserver(items=>{seen=items[0].isIntersecting;refresh()}).observe(exhibit);
else{seen=true;refresh()}
})();
