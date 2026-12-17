(() => {
  'use strict';
  const $ = (q, base=document) => base.querySelector(q);
  const $$ = (q, base=document) => [...base.querySelectorAll(q)];
  const en = document.documentElement.lang === 'en';
  const tr = (de, eng) => en ? eng : de;
  const query = new URLSearchParams(location.search);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const bar=$('#bar'), burger=$('.burger'), triggers=$$('.trigger');
  const updateBar = () => bar.classList.toggle('stuck', scrollY > 8);
  window.addEventListener('scroll',updateBar,{passive:true});
  updateBar();
  function expand(button,open){
    button.setAttribute('aria-expanded',String(open));
    document.getElementById(button.getAttribute('aria-controls')).hidden=!open;
  }
  function menu(open){
    bar.classList.toggle('open',open);
    burger.setAttribute('aria-expanded',String(open));
    triggers.forEach(b=>expand(b,false));
  }
  burger.addEventListener('click',()=>{
    const show=!bar.classList.contains('open');menu(show);
    if(show)$('#nav a').focus({preventScroll:true});
  });
  $('#nav').addEventListener('click',ev=>{if(ev.target.closest('a'))menu(false)});
  triggers.forEach(b=>b.addEventListener('click',()=>{
    const open=b.getAttribute('aria-expanded')!=='true';
    if(b.closest('.globe'))menu(false);
    triggers.forEach(t=>expand(t,t===b && open));
  }));
  function outside(e){
    if(!bar.contains(e.target))menu(false);
    else triggers.forEach(b=>{ if(!b.parentNode.contains(e.target))expand(b,false); });
  }
  document.addEventListener('click',outside);
  document.addEventListener('focusin',outside);
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    const open=triggers.find(b=>b.getAttribute('aria-expanded')==='true');
    if(open){expand(open,false);open.focus();}
    else if(bar.classList.contains('open')){menu(false);burger.focus();}
  });
  window.matchMedia('(max-width:999px)').addEventListener('change',()=>menu(false));
  function syncLanguage(key,value){
    for(const a of $$('#languages a')){
      const u=new URL(a.href);
      u.searchParams.set(key,value);
      a.href=u.href;
    }
  }
  // Manual topic selection. A swipe and keyboard controls offer the same choices.
  const thumbs=$$('[data-thumb]');
  if(thumbs.length){
    let current=0;
    const select=(index,focus=false)=>{
      current=(index+thumbs.length)%thumbs.length;
      thumbs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
      for(const q of ['.panel','.art-layer'])$$(q).forEach((el,i)=>el.hidden=i!==current);
      $('.counter b').textContent=String(current+1).padStart(2,'0');
      $('.counter').style.setProperty('--progress',((current+1)*25)+'%');
      if(focus)thumbs[current].focus({preventScroll:true});
    };
    thumbs.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
    $('.gallery').addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();select(current+(e.key==='ArrowRight'?1:-1),true);
    });
    let x,y;
    $('.art').addEventListener('touchstart',e=>{
      if(e.touches.length!==1){x=null;return;}
      x=e.touches[0].clientX;y=e.touches[0].clientY;
    },{passive:true});
    $('.art').addEventListener('touchend',e=>{
      if(x==null)return;
      const dx=x-e.changedTouches[0].clientX,dy=y-e.changedTouches[0].clientY;
      if(Math.abs(dx)>44 && Math.abs(dx)>Math.abs(dy)*1.5)select(current+Math.sign(dx));
      x=null;
    },{passive:true});
  }
  const reel=$('#reel');
  if(reel){
    const frames=$$('.frame',reel), control=$('.playback',reel);
    const interval=6600;
    let active=0,elapsed=0,start=0,anim=0,running=false;
    const paint=()=>$('.timeline div',reel).style.transform='scaleX('+Math.min(elapsed/interval,1)+')';
    function show(i){
      active=(i+frames.length)%frames.length;
      frames.forEach((frame,index)=>frame.hidden=active!==index);
      $('.position',reel).textContent=String(active+1).padStart(2,'0')+' / 04';
      elapsed=0;start=performance.now();paint();
    }
    function tick(now){
      if(!running)return;
      elapsed+=Math.max(0,now-start);start=now;
      paint();
      if(elapsed>=interval){
        if(active===frames.length-1){toggle(false);return;}
        show(active+1);
      }
      anim=requestAnimationFrame(tick);
    }
    function toggle(value){
      cancelAnimationFrame(anim);
      if(value && elapsed>=interval)show(0);
      running=value;
      control.setAttribute('aria-label',value?control.dataset.pause:control.dataset.play);
      control.classList.toggle('running',running);
      reel.classList.toggle('playing',running);
      if(running){start=performance.now();anim=requestAnimationFrame(tick);}
    }
    $$('[data-showreel]').forEach(b=>b.addEventListener('click',()=>{
      show(0);reel.showModal();toggle(!reduced.matches);
    }));
    control.addEventListener('click',()=>toggle(!running));
    $('.close',reel).addEventListener('click',()=>reel.close());
    $('.prev',reel).addEventListener('click',()=>show(active-1));
    $('.forward',reel).addEventListener('click',()=>show(active+1));
    reel.addEventListener('click',e=>{if(e.target===reel)reel.close();});
    reel.addEventListener('close',()=>toggle(false));
    reel.addEventListener('keydown',e=>{
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(active+(e.key==='ArrowRight'?1:-1));}
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden)toggle(false);});
    window.addEventListener('pagehide',()=>{if(reel.open)reel.close();});
  }
  const filters=$$('[data-plan]');
  if(filters.length){
    function plans(key,update){
      if(!filters.some(b=>b.dataset.plan===key))key='web';
      for(const b of filters){
        const selected=b.dataset.plan===key;
        b.setAttribute('aria-pressed',String(selected));
        document.getElementById(b.getAttribute('aria-controls')).hidden=!selected;
      }
      syncLanguage('view',key);
      if(update && location.protocol!=='file:'){
        const url=new URL(location.href);
        url.searchParams.set('view',key);
        try{history.replaceState(null,'',url);}catch{}
      }
    }
    filters.forEach(b=>b.addEventListener('click',()=>plans(b.dataset.plan,true)));
    plans(query.get('view'),false);
  }
  const quiz=$('.quiz');
  if(quiz){
    const questions=$$('.question',quiz), next=$('.continue',quiz), back=$('.back',quiz);
    const choices=[];
    let i=0;
    function step(focus=true){
      questions.forEach((q,j)=>{
        q.hidden=i!==j;
        $$('.answer',q).forEach((b,n)=>b.setAttribute('aria-pressed',String(choices[j]===n)));
      });
      const done=i===questions.length;
      $('.quiz-actions').hidden=done;
      $('.results').hidden=!done;
      $('.q-top b').textContent=done?tr('Ergebnis','Result'):('0'+(i+1)+' / 03');
      $('.q-progress div').style.transform='scaleX('+Math.min(1,(i+1)/3)+')';
      back.disabled=i===0;next.disabled=choices[i]==null;
      next.textContent=i===2?next.dataset.end:next.dataset.next;
      if(done){
        const [web,local,process]=choices;
        const key=web===0?'web':process===0?'journey':local===0?'local':web===1?'web':local===1?'local':process===1?'flow':'strategy';
        $$('.result').forEach(el=>el.hidden=el.dataset.result!==key);
        $('.result:not([hidden]) h2').focus();
      }else if(focus)$('h2',questions[i]).focus();
    }
    $$('.answer').forEach(b=>b.addEventListener('click',()=>{choices[i]=Number(b.dataset.value);step(false);}));
    next.addEventListener('click',()=>{if(choices[i]!=null){i++;step();}});
    back.addEventListener('click',()=>{if(i>0){i--;step();}});
    $('.reset').addEventListener('click',()=>{i=0;choices.length=0;step();});
    step(false);
  }
  const form=$('#request');
  if(form){
    const f=form.elements, draft=$('.draft'), online=$('.online a');
    const regular=online.href;
    const initial=query.get('topic');
    if(initial==='customer')f.topic.value='journey';
    else if([...f.topic.options].some(o=>o.value===initial))f.topic.value=initial;
    const checkMessage=tr('Ich möchte den kostenlosen Digital-Check für mein Unternehmen anfragen.','I would like to request the free Digital Check for my business.');
    function choose(){
      const check=f.topic.value==='check';
      f.company.required=check||form.hasAttribute('data-agency');
      $('[data-required]').hidden=!check;
      online.href=check?'https://struktiva.de/digital-check/index.html':regular;
      if(check && !f.message.value.trim())f.message.value=checkMessage;
      if(!check && f.message.value===checkMessage)f.message.value='';
      syncLanguage('topic',f.topic.value);
    }
    f.topic.addEventListener('change',choose);
    choose();
    for(const el of [f.message,f.company,f.name])el.addEventListener('input',()=>el.setCustomValidity(''));
    form.addEventListener('submit',e=>{
      e.preventDefault();
      for(const el of [f.name,f.company,f.message]){
        if(el.required && !el.value.trim()){
          el.setCustomValidity(tr('Bitte füllen Sie dieses Feld aus.','Please fill in this field.'));
          el.reportValidity();return;
        }
      }
      const fields=[tr('Guten Tag, liebes STRUKTIVA-Team,','Hello STRUKTIVA team,'),'',(form.briefText?.()||'')+f.message.value.trim(),''];
      if(f.company.value.trim())fields.push(tr('Unternehmen','Company')+': '+f.company.value.trim());
      if(f.website.value.trim())fields.push(tr('Website oder Profil','Website or profile')+': '+f.website.value.trim());
      fields.push('',tr('Viele Grüße','Kind regards'),f.name.value.trim(),f.email.value.trim());
      const subject='STRUKTIVA · '+f.topic.selectedOptions[0].textContent;
      const text=fields.join('\r\n');
      $('pre',draft).textContent=subject+'\n\n'+text;
      $('.mailout',draft).href='mailto:struktiva.info@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text);
      $('[role=status]',draft).textContent='';
      form.hidden=true;draft.hidden=false;$('h2',draft).focus();
    });
    $('.edit',draft).addEventListener('click',()=>{form.hidden=false;draft.hidden=true;(f.deliverable||f.topic).focus();});
    $('.copy',draft).addEventListener('click',async()=>{
      const el=$('pre',draft);
      try{
        await navigator.clipboard.writeText(el.textContent);
        $('[role=status]',draft).textContent=tr('Entwurf kopiert.','Draft copied.');
      }catch{
        const r=document.createRange();r.selectNodeContents(el);
        window.getSelection().removeAllRanges();window.getSelection().addRange(r);
        $('[role=status]',draft).textContent=tr('Text markiert. Wählen Sie „Kopieren“.','Text selected. Choose Copy.');
      }
    });
  }
})();
