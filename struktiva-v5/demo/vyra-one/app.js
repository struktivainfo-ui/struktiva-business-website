(() => {
  'use strict';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const hero = $('.hero'), nav = $('#nav'), bar = $('#topbar');
  const menu = $('.burger'), switcher = $('.language-trigger'), languages = $('#languages');
  const viewer = $('#viewer'), contact = $('#contact'), detail = $('#detail');
  const scene = $('.use-content'), caseTabs = $$('.segmented button');
  const controls = $$('.gallery .thumb');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let locale = 'de', current = 0, selectedCase = 0;
  const t = pair => pair[locale === 'de' ? 0 : 1];
  const shots = [
    {
      title:['Den Raum erfassen.', 'Reading the room.'],
      text:['Zwei Kameras hinter dem dunklen Visier liefern leicht versetzte Bilder. So kann VYRA den Abstand zwischen seiner Hand und einem Bauteil abschätzen.', 'Two cameras behind the dark visor see slightly different images. VYRA uses that difference to estimate the distance between its hand and a part.'],
      points:[
        [32,39,['Tiefenkameras','Depth cameras'],['Die Kameras betrachten das Werkstück aus zwei Blickwinkeln. VYRA leitet daraus die Tiefe ab und kann die Vorderkante vom Hintergrund unterscheiden.','Two cameras observe the part from different angles. VYRA estimates depth and separates the near edge from the background.']],
        [57,65,['Halsgelenk','Neck joint'],['Die bewegliche Kopfhalterung dreht und neigt das Visier. So bleibt das Werkstück beim Anheben im Blickfeld der Kameras.','The articulated neck turns and tilts the visor. This keeps the part in the cameras’ field of view as the hand lifts it.']]
      ]
    },
    {
      title:['Mit Gefühl greifen.', 'A precise touch.'],
      text:['Die Finger legen sich an zwei Seiten des Würfels. Drucksensoren in den Fingerkuppen helfen VYRA, den Griff beim Anheben anzupassen.', 'The fingers settle against opposite sides of the cube. Pressure sensors in the fingertips help VYRA adjust its grip as it lifts.'],
      points:[
        [52,34,['Tastsensoren','Touch sensors'],['Die dunklen Flächen an den Fingerkuppen registrieren den Druck. Beginnt das Bauteil zu rutschen, können die Finger nachfassen.','The dark pads on the fingertips register pressure. If a part starts to slip, the fingers can adjust their grip.']],
        [69,69,['Handgelenk','Wrist'],['Das Gelenk richtet die Hand nach der Lage des Bauteils aus. Beim Anreichen kann VYRA das Teil so drehen, dass die andere Person direkt zugreifen kann.','The wrist aligns with the part. For a handover, VYRA can rotate the part so that the other person can take it directly.']]
      ]
    },
    {
      title:['In Balance bleiben.', 'Staying balanced.'],
      text:['Beim Gehen verschiebt VYRA sein Gewicht von einem Bein auf das andere. Trägt der Roboter eine Kiste, berücksichtigt die Steuerung die veränderte Gewichtsverteilung.', 'With each step, VYRA shifts its weight from one leg to the other. When carrying a tote, the controls account for the change in weight distribution.'],
      points:[
        [58,27,['Schultergelenk','Shoulder joint'],['Mehrere Drehachsen erweitern den Bewegungsraum der Arme. So kann VYRA einen Behälter dicht am Körper tragen und vor sich abstellen.','Multiple axes of rotation extend the reach of the arms. VYRA can hold a container close to its body and place it on a surface ahead.']],
        [45,65,['Knieantrieb','Knee actuator'],['Der Antrieb beugt das Knie beim Schritt und streckt es beim Aufrichten. Ein Winkelsensor meldet der Steuerung die aktuelle Stellung zurück.','An actuator flexes the knee during a step and straightens it as the robot rises. An angle sensor reports the position to the controller.']]
      ]
    }
  ];
  const caseAlts = [
    ['VYRA One reicht einem Mitarbeiter ein Bauteil.', 'VYRA One offers a part to a technician.'],
    ['VYRA One trägt eine blaue Kiste durch ein Lager.', 'VYRA One carries a blue tote through a warehouse.'],
    ['VYRA One betrachtet ein Kugellager aus der Nähe.', 'VYRA One examines a ball bearing up close.']
  ];
  function groupKeys(buttons) {
    buttons.forEach((button, index) => {
      button.addEventListener('keydown', e => {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
        e.preventDefault();
        const i = e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1 :
          (index + (e.key === 'ArrowLeft' ? -1 : 1) + buttons.length) % buttons.length;
        buttons[i].focus({preventScroll:true});
        buttons[i].click();
      });
    });
  }
  function swipe(target, onMove, allowed = () => true) {
    let origin = null;
    target.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' || !e.isPrimary || e.target.closest('button') || !allowed()) return;
      origin = [e.clientX,e.clientY];
    });
    target.addEventListener('pointercancel', () => origin = null);
    target.addEventListener('pointerup', e => {
      if (!origin || !allowed()) return;
      const dx = e.clientX - origin[0], dy = e.clientY - origin[1];
      origin = null;
      if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.7) onMove(dx < 0 ? 1 : -1);
    });
  }
  function showMenu(show) {
    bar.classList.toggle('menu-open',show);
    menu.setAttribute('aria-expanded',String(show));
    $('use',menu).setAttribute('href',show ? '#i-close' : '#i-menu');
  }
  function showLang(show) {
    languages.hidden = !show;
    switcher.setAttribute('aria-expanded',String(show));
  }
  menu.onclick = () => showMenu(menu.getAttribute('aria-expanded') === 'false');
  switcher.onclick = () => showLang(languages.hidden);
  function closeOutside(e) {
    if (!e.target.closest('.language')) showLang(false);
    if (!e.target.closest('.burger,nav') || e.target.closest('nav a')) showMenu(false);
  }
  document.addEventListener('click',closeOutside);
  document.addEventListener('focusin', e => {
    if (!e.target.closest('.language')) showLang(false);
    if (!e.target.closest('#topbar')) showMenu(false);
  });
  document.addEventListener('keydown',e => {
    if (e.key !== 'Escape') return;
    if (!languages.hidden) {showLang(false);switcher.focus();}
    if (bar.classList.contains('menu-open')) {showMenu(false);menu.focus();}
  });
  menu.addEventListener('keydown',e=>{
    if (e.key === 'Tab' && !e.shiftKey && bar.classList.contains('menu-open')) {e.preventDefault();$('a',nav).focus();}
  });
  const links = $$('a',nav);
  const sections = links.map(a=> $(a.hash));
  function onScroll(){
    bar.classList.toggle('stuck',scrollY > 26);
    const y = Math.max(bar.offsetHeight + 20,innerHeight * .38);
    let highlighted = 0;
    sections.forEach((el,i) => {if (el.getBoundingClientRect().top <= y) highlighted = i;});
    links.forEach((a,i)=> {
      if (highlighted===i) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  let pending = false;
  function refreshScroll(){
    if (pending) return;
    pending = true;
    requestAnimationFrame(()=>{onScroll();pending = false;});
  }
  window.addEventListener('scroll',refreshScroll,{passive:true});
  window.addEventListener('resize',()=>{refreshScroll();if(innerWidth>999)showMenu(false);});
  onScroll();

  function showDetail(point) {
    const [x,y,title,text] = point;
    const photo = $('img',detail);
    photo.src = $('.product.active img').src;
    photo.style.objectPosition = x + '% ' + y + '%';
    photo.style.transformOrigin = x + '% ' + y + '%';
    photo.style.transform = 'scale(' + (current===2 ? 1.75 : 1.22) + ')';
    $('#detail-title').textContent = t(title);
    $('p',detail).textContent = t(text);
    detail.showModal();
  }
  function showPhoto(n){
    current = (n + shots.length) % shots.length;
    hero.dataset.view = current;
    controls.forEach((button,i) => button.setAttribute('aria-pressed',String(i===current)));
    $$('.product').forEach((el,i)=>{
      el.classList.toggle('active',i===current);
      el.inert = i!==current;
      el.setAttribute('aria-hidden',String(i!==current));
    });
    $('.index strong').textContent = '0'+(current+1);
    $('.meter').style.setProperty('--progress',(current+1)/shots.length);
    $('.hotspots').replaceChildren(...shots[current].points.map(point=>{
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pin';
      btn.style.left = point[0]+'%';
      btn.style.top = point[1]+'%';
      btn.innerHTML = '<span class="pin-mark"><svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg></span><span class="pin-name"></span>';
      $('.pin-name',btn).textContent = t(point[2]);
      btn.setAttribute('aria-haspopup','dialog');
      btn.setAttribute('aria-label',t(point[2]));
      btn.onclick = () => showDetail(point);
      return btn;
    }));
  }
  controls.forEach((btn,i)=>btn.onclick=()=>showPhoto(i));
  groupKeys(controls);
  swipe($('.art'), step=>showPhoto(current+step));
  function changeCase(n){
    selectedCase = (n + caseTabs.length) % caseTabs.length;
    caseTabs.forEach((b,i)=> b.setAttribute('aria-pressed',String(i===selectedCase)));
    $$('article',scene).forEach((el,i)=>el.hidden = i!==selectedCase);
    scene.dataset.case = selectedCase;
    $('img',scene).alt = t(caseAlts[selectedCase]);
    if (!reduce.matches) $('.case-photo',scene).animate([{opacity:.55},{opacity:1}],{duration:380,easing:'ease-out'});
  }
  caseTabs.forEach((b,i)=>b.onclick=()=>changeCase(i));
  groupKeys(caseTabs);
  swipe($('.case-photo'),step=>changeCase(selectedCase+step));

  // Tour and full-screen detail viewer share the same gallery.
  const chapters = controls.map((el,i)=>{
    const b = el.cloneNode(true);
    b.onclick = ()=> {stopTour();setChapter(i);};
    $('.chapters').append(b);
    return b;
  });
  groupKeys(chapters);
  const photoBox = $('.viewer-img'), image = $('img',photoBox);
  const playback = $('.playback'), duration = 8000;
  let chapter = 0, elapsed = 0, last = 0, running = false, frame = 0;
  let scale = 1, pan = [0,0], drag = null;
  const finished = () => chapter === shots.length-1 && elapsed >= duration;
  function progress(){
    $('.tour-time').style.setProperty('--progress',(chapter+elapsed/duration)/shots.length);
    const caption = running ? ['Pause','Pause'] : finished() ? ['Wiederholen','Replay'] :
      chapter===0 && elapsed===0 ? ['Tour starten','Start tour'] : ['Fortsetzen','Resume'];
    $('.caption',playback).textContent = t(caption);
    $('use',playback).setAttribute('href',running ? '#i-pause' : finished() ? '#i-reset' : '#i-play');
  }
  function stopTour(){
    running = false; cancelAnimationFrame(frame); progress();
  }
  function tick(now){
    if (!running || !viewer.open) return;
    elapsed += Math.max(0,now-last);
    last = now;
    if (elapsed >= duration){
      if(finished()){elapsed=duration;stopTour();return;}
      setChapter(chapter+1);
    }
    $('.tour-time').style.setProperty('--progress',(chapter+elapsed/duration)/shots.length);
    frame = requestAnimationFrame(tick);
  }
  function runTour(){
    if (finished()) setChapter(0);
    setZoom(1);
    running = true;
    last = performance.now();
    progress();
    frame = requestAnimationFrame(tick);
  }
  function setZoom(value){
    scale = Math.max(1,Math.min(3,value));
    $('.minus').disabled = scale===1;
    $('.magnify').disabled = scale===3;
    photoBox.classList.toggle('can-pan',scale>1);
    const maxX = (scale-1)*photoBox.clientWidth/2, maxY = (scale-1)*photoBox.clientHeight/2;
    pan[0] = Math.min(maxX,Math.max(-maxX,pan[0]));
    pan[1] = Math.min(maxY,Math.max(-maxY,pan[1]));
    image.style.transform = 'translate('+pan[0]+'px,'+pan[1]+'px) scale('+scale+')';
  }
  function setChapter(n){
    chapter = (n + shots.length) % shots.length;
    const data = shots[chapter], source = $$('.product img')[chapter];
    elapsed = 0;
    setZoom(1);
    image.src=source.src;
    image.alt=source.alt;
    photoBox.classList.toggle('full',chapter===2);
    if (!reduce.matches) image.animate([{opacity:.4},{opacity:1}],{duration:450,easing:'ease-out'});
    $('#viewer-title').textContent=t(data.title);
    $('.viewer-copy p').textContent=t(data.text);
    chapters.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chapter)));
    progress();
  }
  function moveChapter(step){stopTour();setChapter(chapter+step);}
  playback.onclick=()=> running ? stopTour() : runTour();
  $('.magnify').onclick=()=>{stopTour();setZoom(scale+.5);};
  $('.minus').onclick=()=>{stopTour();setZoom(scale-.5);};
  photoBox.addEventListener('pointerdown',e=>{
    if(scale===1)return;
    drag=[e.clientX-pan[0],e.clientY-pan[1]];
    photoBox.setPointerCapture(e.pointerId);
  });
  photoBox.addEventListener('pointermove',e=>{
    if(!drag)return;
    pan=[e.clientX-drag[0],e.clientY-drag[1]];
    setZoom(scale);
  });
  photoBox.addEventListener('lostpointercapture',()=>drag=null);
  viewer.addEventListener('keydown',e=>{
    if(e.target.closest('.chapters') || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    if(scale===1){
      if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();moveChapter(e.key==='ArrowLeft'?-1:1);}
    } else{
      e.preventDefault();
      pan[0]+=e.key==='ArrowLeft'?40:e.key==='ArrowRight'?-40:0;
      pan[1]+=e.key==='ArrowUp'?40:e.key==='ArrowDown'?-40:0;
      setZoom(scale);
    }
  });
  swipe(photoBox,moveChapter,()=>scale===1);
  viewer.addEventListener('close',stopTour);
  document.addEventListener('visibilitychange',()=> {if(document.hidden && running)stopTour();});

  $$('[data-dialog]').forEach(btn=>{
    btn.setAttribute('aria-haspopup','dialog');
    btn.onclick=()=>{
      showMenu(false);showLang(false);
      if(btn.dataset.dialog==='contact'){
        $('.feedback').textContent='';
        contact.showModal();
        return;
      }
      viewer.showModal();
      viewer.scrollTop = 0;
      setChapter(btn.dataset.dialog==='tour'?0:current);
      if(btn.dataset.dialog==='tour')runTour();
    };
  });
  $$('dialog').forEach(d=>{
    $$('.close,.done',d).forEach(b=>b.onclick=()=>d.close());
    d.addEventListener('click',e=>{
      if(e.target!==d)return;
      const r=d.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
    });
  });
  $('.copy').onclick = async()=>{
    const el=$('.email span');
    try{
      await navigator.clipboard.writeText(el.textContent);
      $('.feedback').textContent=t(['E-Mail-Adresse kopiert.','Email address copied.']);
    }catch{
      const range = document.createRange();
      range.selectNodeContents(el);
      const selection = window.getSelection();
      selection.removeAllRanges();selection.addRange(range);
      $('.feedback').textContent=t(['Die Adresse ist zum Kopieren markiert.','The address is selected for copying.']);
    }
  };

  const localized = [];
  for(const [suffix,attr] of [['',null],['-label','aria-label'],['-alt','alt']]){
    $$('[data-en'+suffix+']').forEach(el=>{
      const values = [attr?el.getAttribute(attr):el.textContent,el.getAttribute('data-en'+suffix)];
      localized.push(()=>{if(attr)el.setAttribute(attr,t(values));else el.textContent=t(values);});
    });
  }
  function setLanguage(lang){
    locale = lang==='en'?'en':'de';
    document.documentElement.lang=locale;
    document.title=t(['VYRA One – Humanoide Robotik | STRUKTIVA','VYRA One – Humanoid robotics | STRUKTIVA']);
    localized.forEach(update=>update());
    $('[data-lang=de]').setAttribute('aria-pressed',String(locale==='de'));
    $('[data-lang=en]').setAttribute('aria-pressed',String(locale==='en'));
    $('span',switcher).textContent=locale.toUpperCase();
    $('#data-sheet').href='/demo/vyra-one/assets/VYRA-One-'+locale.toUpperCase()+'.pdf';
    $('#email-link').href='mailto:struktiva.info@gmail.com?subject='+encodeURIComponent(t(['Website-Anfrage zu VYRA One','Website enquiry about VYRA One']));
    $('img',scene).alt=t(caseAlts[selectedCase]);
    showPhoto(current);
    document.dispatchEvent(new Event('vyra-language'));
  }
  $$('[data-lang]').forEach(b=>b.onclick=()=>{
    setLanguage(b.dataset.lang);
    showLang(false);
    switcher.focus({preventScroll:true});
    try{
      const url = new URL(location.href);
      if(locale==='de')url.searchParams.delete('lang');else url.searchParams.set('lang',locale);
      history.replaceState(null,'',url);
    }catch{}
  });
  setLanguage(new URLSearchParams(location.search).get('lang'));
})();
