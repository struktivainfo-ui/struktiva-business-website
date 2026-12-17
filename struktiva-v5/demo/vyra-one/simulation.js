(() => {
  'use strict';
  // Orthographic scene. A world-space unit is half the edge of the workpiece.
  const canvas=document.getElementById('simulation'), ctx=canvas.getContext('2d');
  const panel=canvas.parentElement, buttons=Array.from(document.querySelectorAll('.step'));
  const player=panel.querySelector('.run'), time=panel.querySelector('.time'), track=panel.querySelector('.timeline');
  let elapsed=0,frame=0,last=0,playing=false, active=0, w=0,h=0, unit=0;
  let sx=.84,sz=.54,sy=.42,cy=.91;
  const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
  function project(x,y,z){
    return [w*.5+(x*sx-z*sz)*unit,h*.49+((x*sz+z*sx)*sy-(y-1.08)*cy)*unit];
  }
  function polygon(points,fill,stroke,width=1,open=false){
    ctx.beginPath();
    points.forEach(([x,y],i)=>{if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);});
    if(!open)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}
  }
  const line=(a,b,color,width=1)=>polygon([a,b],null,color,width,true);
  function paint(points,colors){
    if(typeof colors==='string')return colors;
    const g=ctx.createLinearGradient(...points[0],...points[2]);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function box(x,y,z,dx,dy,dz,palette,edge,stroke=1){
    const l=x-dx/2,r=x+dx/2,b=y-dy/2,t=y+dy/2,f=z+dz/2,a=z-dz/2;
    const A=project(l,t,a),B=project(r,t,a),C=project(r,t,f),D=project(l,t,f),
          E=project(l,b,f),F=project(r,b,f),G=project(r,b,a);
    const faces=[[D,C,F,E],[C,B,G,F],[A,B,C,D]];
    faces.forEach((p,i)=>polygon(p,paint(p,palette[i]),edge,stroke));
    return {A,B,C,D,E,F,G};
  }
  function halo(x,y,r,color){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#0c479100');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function drawGrid(lift){
    for(let i=-12;i<=12;i++){
      const c=i===0?'#4c81c255':'#6089bb26';
      line(project(i*.65,0,-8),project(i*.65,0,8),c,.7);
      line(project(-8,0,i*.65),project(8,0,i*.65),c,.7);
    }
    const p=project(0,0,0);
    ctx.save();ctx.translate(...p);ctx.scale(1,.38);halo(0,0,unit*2.7,'#0e58ffd4');ctx.restore();
    const ground=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>project(x,0,z));
    ctx.save();ctx.shadowBlur=unit*.37;ctx.shadowColor='#030718';
    polygon(ground,'#00102ca1','#4590ff9a',1);ctx.restore();
    if(lift>0){
      ctx.save();ctx.setLineDash([2,4]);ground.forEach(([x,y])=>line([x,y],[x,y-unit*lift*cy],'#82cafcaa'));ctx.restore();
    }
  }
  function marker(x,y,d){
    const color='#b6eeff';
    halo(x,y,unit*.38,'#60dfffbb');
    ctx.beginPath();ctx.arc(x,y,unit*.12*d,0,Math.PI*2);ctx.strokeStyle=color;ctx.lineWidth=1.4;ctx.stroke();
    ctx.beginPath();ctx.arc(x,y,unit*.042,0,Math.PI*2);ctx.fillStyle='white';ctx.fill();
  }
  function reticle(t){
    const s=unit*(1.63+.2*(1-smooth(t/1.3)));
    for(const i of [-1,1])for(const j of [-1,1]){
      const x=w*.5+i*s, y=h*.49+j*s*.92;
      polygon([[x-i*unit*.32,y],[x,y],[x,y-j*unit*.32]],null,'#d7f0ff98',1.5,true);
    }
  }
  const white=[['#ffffff','#b0c4e7','#6682a6'],['#6885ae','#2b4367'],'#e2f2ff'];
  const black=[['#223b5e','#0d192f'],'#0a1a33','#365371'];
  const led=['#3aceff','#1978e8','#abedff'];
  function finger(side,open,lift,reveal,pressure){
    const x=side*(1+open+.13), y=1+lift, rear=x+side*.31;
    const shift=(1-reveal)*1.1;
    ctx.save();ctx.globalAlpha=reveal;
    ctx.translate(shift*unit*side*.31,-shift*unit);
    box(rear+side*.1,y+.91,0,.47,1.18,.66,black,'#738cae',.6);
    box(rear+side*.1,y+1.15,0,.54,.73,.77,white,'#8eb1d6',.8);
    box(rear,y+.22,0,.5,1.31,.84,white,'#85a5ca',1);
    box(x,y,0,.26,.95,.9,black,'#6a8bb2',.7);
    for(let k=0;k<4;k++)box(x,y-.31+k*.21,.46,.18,.036,.027,['#507096','#294464','#496698'],null);
    box(rear,y+.2,.43,.105,.63,.03,black,null);
    box(rear,y+.18,.456,.067,.14+pressure*.45,.017,led,'#8fecff',.6);
    const axle=project(rear,y+.68,.43);
    ctx.save();ctx.translate(...axle);ctx.rotate(.25);ctx.scale(.83,1);
    for(const [r,color] of [[.155,'#40526b'],[.122,'#0c213f'],[.085,'#7793b3'],[.045,'#c7e9ff']]){
      ctx.beginPath();ctx.arc(0,0,unit*r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
    }
    ctx.restore();ctx.restore();
  }
  function draw(){
    if(!w||!h)return;
    const t=elapsed/1000;
    const angle=.58+.16*Math.sin(Math.PI*t/6);
    sx=Math.cos(angle);sz=Math.sin(angle);
    const reveal=smooth((t-5.8)/1.4), open=.56*(1-smooth((t-7.3)/1.55));
    const lift=smooth((t-9.5)/2.2)*.94;
    const pressure=smooth((t-8.7)/.78);
    ctx.clearRect(0,0,w,h);
    ctx.save();ctx.translate(0,h*.108*smooth((t-5.8)/6.2));
    ctx.lineJoin='round';ctx.lineCap='round';
    drawGrid(lift);
    if(reveal>0)finger(-1,open,lift,reveal,pressure);
    const shade=[['#3386ff','#0d55fe','#072dd6','#0a1ea5'],['#001eaf','#063cda','#001181'],['#74c9ff','#247aff','#3b9eff']];
    const geom=box(0,1+lift,0,2,2,2,shade,'#a8daff',1.35);
    const {A,B,C,D,E,F,G}=geom;
    ctx.save();ctx.shadowColor='#30bcff';ctx.shadowBlur=15;
    polygon([A,B,C,D],'#188bff20','#b6ecff',1.25);
    line(D,C,'#efffff',1.7);line(C,F,'#78f2ff',1.6);ctx.restore();
    if(t<4.4){
      ctx.save();ctx.globalAlpha=1-smooth((t-3.68)/.7);
      const y=1+.98*Math.sin(t*2.45+.7);
      for(let i=1;i<9;i++){
        const s=i*.25-1;
        const col='#a1deff40';
        line(project(s,2,1),project(s,0,1),col,.7);
        line(project(1,2,s),project(1,0,s),col,.7);
        line(project(-1,i/4,1),project(1,i/4,1),col,.7);
        line(project(1,i/4,1),project(1,i/4,-1),col,.7);
        line(project(s,2,1),project(s,2,-1),col,.7);
        line(project(1,2,s),project(-1,2,s),col,.7);
      }
      const plane=[[-1.38,-1.38],[1.38,-1.38],[1.38,1.38],[-1.38,1.38]].map(([x,z])=>project(x,y,z));
      ctx.shadowColor='#34faff';ctx.shadowBlur=9;
      polygon(plane,'#41eaff30','#7cecff9e',1);
      polygon([project(-1,y,1),project(1,y,1),project(1,y,-1)],null,'#abfcff',2,true);
      for(const [x0,y0] of [A,B,C,D,E,F,G]){
        ctx.fillStyle='#edffff';ctx.beginPath();ctx.arc(x0,y0,2.4,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();reticle(t);
    }
    if(t>=4&&t<9.3){
      ctx.save();ctx.globalAlpha=.95*(1-smooth((t-8.4)/.86));
      for(const s of [-1,1]){
        const v=project(s*1.01,1,0);
        ctx.save();ctx.setLineDash([4,5]);line(project(s*(2.15+open),1,0),v,'#a8ebff',1.5);ctx.restore();
        marker(...v,1+.2*Math.sin(t*7));
      }
      ctx.restore();
    }
    if(reveal>0)finger(1,open,lift,reveal,pressure);
    if(pressure>0){
      const p=project(1.05,1+lift,.45);
      halo(...p,.57*unit,'#45eaffaa');
      marker(...p,.72);
    }
    ctx.restore();
  }
  function setStep(n){
    active=n;
    panel.dataset.step=n;
    buttons.forEach((b,i)=>{
      b.setAttribute('aria-expanded',String(n===i));
      document.getElementById(b.getAttribute('aria-controls')).hidden=i!==n;
    });
  }
  function labels(){
    const en=document.documentElement.lang==='en';
    player.setAttribute('aria-label',playing ? (en?'Pause simulation':'Simulation pausieren'):
       elapsed>=12000?(en?'Replay simulation':'Simulation wiederholen'):(en?'Play simulation':'Simulation starten'));
    player.querySelector('use').setAttribute('href',playing?'#i-pause':elapsed>=12000?'#i-reset':'#i-play');
  }
  function update(){
    const step=Math.min(2,Math.floor(elapsed/4000));
    if(active!==step)setStep(step);
    track.style.setProperty('--progress',elapsed/12000);
    const text='0:'+String(Math.floor(elapsed/1000)).padStart(2,'0')+' / 0:12';
    if(time.textContent!==text)time.textContent=text;
    draw();
  }
  function pause(){playing=false;cancelAnimationFrame(frame);labels();}
  function tick(now){
    if(!playing)return;
    elapsed=Math.min(12000,elapsed+Math.max(0,now-last));
    last=now;update();
    if(elapsed>=12000)pause();else frame=requestAnimationFrame(tick);
  }
  player.onclick=()=>{
    if(playing){pause();return;}
    if(elapsed>=12000)elapsed=0;
    playing=true;last=performance.now();labels();
    frame=requestAnimationFrame(tick);
  };
  buttons.forEach((b,i)=>b.onclick=()=>{
    pause();
    if(active===i){setStep(-1);return;}
    elapsed=[0,5150,11400][i];update();labels();
  });
  document.addEventListener('vyra-language',labels);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)pause();}).observe(panel);
  new ResizeObserver(()=>{
    const dpr=Math.min(window.devicePixelRatio || 1,2.5);
    w=canvas.clientWidth;h=canvas.clientHeight;unit=Math.min(w*.15,h*.16);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);draw();
  }).observe(canvas);
  labels();
})();
