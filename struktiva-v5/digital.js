/* STRUKTIVA 5.0 • deterministic recommendations. No uploads or analytics. */
(()=>{
'use strict';
const $=(s,b=document)=>b.querySelector(s),all=(s,b=document)=>[...b.querySelectorAll(s)];
const en=document.documentElement.lang==='en',locale=en?'en-GB':'de-DE',t=(de,eg)=>en?eg:de;
const estimate=window.struktivaEstimate,benefit=window.struktivaBenefit;
const num=n=>n.toLocaleString(locale,{maximumFractionDigits:2});
const currency=n=>en?'€'+num(n):num(n)+' €';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const sectorNames={
 trade:t('Handwerk','Trades'),food:t('Gastronomie','Hospitality'),salon:t('Friseur & Kosmetik','Hair & beauty'),
 store:t('Einzelhandel','Retail'),local:t('Lokale Dienstleistung','Local services'),agency:t('Agenturen','Agencies')};
const examples={
 trade:[t('Projekt, Ort und Wunschtermin','project, location and preferred date'),t('Ihr Einsatzgebiet und typische Aufträge','your service area and typical projects'),t('die Übergabe von der Besichtigung zum Angebot','the handover from site visit to estimate'),t('abgeschlossene Aufträge mit Bildern und Leistungsumfang','completed projects with visuals and scope')],
 food:[t('Datum, Uhrzeit und Personenzahl','date, time and party size'),t('Öffnungszeiten, Speisekarte und Anfahrt','opening hours, menu and directions'),t('die Bestätigung von Tischreservierungen','table booking confirmations'),t('die aktuelle Speisekarte und eine Tischanfrage','your latest menu and a table enquiry')],
 salon:[t('Behandlung, Wunschtermin und Rückrufnummer','treatment, preferred date and contact number'),t('Leistungen, Öffnungszeiten und Standort','services, opening hours and location'),t('die Übernahme bestätigter Termine in den Kalender','adding confirmed appointments to the calendar'),t('Behandlungen mit Preisen und direktem Terminwunsch','treatments with prices and a direct booking enquiry')],
 store:[t('Artikel, Variante und gewünschte Abholung','item, variant and preferred collection time'),t('Sortiment, Abholung und Öffnungszeiten','products, collection and opening hours'),t('die Benachrichtigung zur Abholung','collection notifications'),t('ausgewählte Produkte mit einer Anfrage zur Verfügbarkeit','selected products with a stock enquiry')],
 local:[t('Leistung, Einsatzort und Zeitfenster','service, location and time window'),t('Einzugsgebiet, Angebot und Erreichbarkeit','service area, offering and availability'),t('die Zuweisung von Rückrufen im Team','assignment of callbacks within your team'),t('Ihr Angebot anhand eines typischen Auftrags','your service through a typical job')],
 agency:[t('Projektziel, Lieferumfang und Abgabetermin','project goals, scope and deadline'),t('Ihre Schwerpunkte, Referenzen und Kontaktdaten','your specialisms, references and contact details'),t('die Übergabe vom Briefing zur Projektfreigabe','the handover from brief to project approval'),t('ausgewählte Projekte mit Aufgaben und Ergebnissen','selected projects with scope and outcomes')]
};
Object.assign(sectorNames,{hair:t('Friseure','Hair salons'),beauty:t('Kosmetikstudios','Beauty studios'),fitness:t('Fitnessstudios','Fitness studios'),coach:t('Coaches','Coaches'),industry:t('Industrie','Manufacturing')});
Object.assign(examples,{
 hair:examples.salon,
 beauty:[t('Behandlung, Zeitfenster und Kontaktweg','treatment, availability and preferred channel'),t('Öffnungszeiten, Angebot und Standort','opening hours, services and location'),t('die Bestätigung des Erstgesprächs','consultation confirmations'),t('Behandlungen mit Dauer und Preis','treatments with duration and price')],
 fitness:[t('Standort, Trainingsbereich und Termin','location, activity and preferred time'),t('Kurszeiten, Ausstattung und Anfahrt','classes, equipment and location'),t('die Zuteilung zum Probetraining','trial session assignments'),t('Ihr Kursangebot und eine Einladung zum Probetraining','classes and a trial invitation')],
 coach:[t('Programm, Gesprächsformat und Zeitfenster','programme, format and availability'),t('Themen, Ort und Beratungsform','topics, location and format'),t('die Terminabstimmung für Erstgespräche','initial call scheduling'),t('den Ablauf des ersten Gesprächs','the structure of a first meeting')],
 industry:[t('Produktgruppe, Stückzahl und Lieferfenster','product, quantity and delivery window'),t('Produktgruppen, Standorte und Kontaktwege','products, locations and contacts'),t('die Übergabe ins technische Angebotsteam','technical quote handover'),t('ausgewählte Produkte mit technischen Daten','selected products with technical details')]
});
const featureNames={phone:t('Telefon und WhatsApp','Phone and WhatsApp'),work:t('Projektgalerie','Project gallery'),booking:t('Terminbuchung oder Schnittstelle','Booking or integration'),journey:t('Digitale Kundenführung','Customer journey')};
const goals=['enquiry','find','time','web'];
function valid(values){
  const [sector,scope,goal,minutes,days,rate]=values;
  return values.length===6 && Object.hasOwn(examples,sector) && ['keep','start','plus','custom'].includes(scope) && goals.includes(goal) &&
   [minutes,days,rate].every((v,i)=>/^\d{1,3}$/.test(String(v))&&+v>=(i===1?1:0)&&+v<=[120,31,250][i]);
}
function recommendation(values){
  if(!valid(values))return null;
  const [sector,scope,goal,minutes,days,rate]=values,keep=scope==='keep';
  const params=new URLSearchParams({scope:keep?'start':scope,care:goal==='find'?'local-start':'none'});
  if(!keep)params.append('features','phone');
  if(scope==='custom')params.append('features','booking');
  if(goal==='enquiry')params.append('features','journey');
  const selection=estimate(params);
  const onRequest=t('Auf Anfrage','On request');
  const topic=keep?({find:'local-start',enquiry:'journey',time:'flow',web:'web'})[goal]:selection.plan;
  const quote={...selection,lines:selection.lines.slice(+keep),features:params.getAll('features').filter(f=>f!=='journey').map(f=>featureNames[f])};
  if(keep)quote.once=goal==='enquiry'?quote.lines[0][1]:currency(0);
  const extra=goal==='time',review=keep&&goal==='web';
  if(extra){
    quote.lines.push([t('Automatisierung','Automation'),onRequest]);
    quote.monthly=t('Zu klären','To confirm');
    if(keep)quote.once=onRequest;
    else quote.once=t('ab ','from ')+currency(Number(quote.once.replace(/\D/g,'')));
  }
  if(review)quote.lines.push([t('Persönlicher Digital-Check','Personal Digital Check'),currency(0)]);
  const item=examples[sector][goals.indexOf(goal)];
  const advice={
    enquiry:t('Fragen Sie direkt nach diesen Angaben – '+item+'. Legen Sie anschließend fest, wer die Rückmeldung übernimmt.','Ask for '+item+' up front. Assign a team member to follow up.'),
    find:t('Gleichen Sie die Angaben bei Google und auf der Website ab. Besonders wichtig sind '+item+'.','Check that your site and Google listing agree on '+item+'.'),
    time:t('Prüfen Sie zuerst, wie sich '+item+' vereinfachen lässt. Die Automatisierung kalkulieren wir nach Prüfung Ihrer Werkzeuge separat.','Start by simplifying '+item+'. Automation is quoted separately after we review your tools.'),
    web:t('Zeigen Sie '+item+'. Stellen Sie die Kontaktmöglichkeit direkt daneben.','Show '+item+'. Put the contact option next to it.')
  }[goal];
  const title=keep?({find:t('Lokal sichtbar werden','Improve local visibility'),enquiry:t('Anfragen bündeln','Unify enquiries'),time:t('Abläufe verbinden','Connect workflows'),web:t('Website prüfen lassen','Review your site')})[goal]:selection.lines[0][0];
  const setup=Number(quote.once.replace(/\D/g,'')),recurring=Number(quote.monthly.replace(/\D/g,''));
  const time=benefit({minutes:+minutes,days:+days,rate:+rate,setup,recurring});
  const timeText=time.hours?num(time.hours)+' h · '+currency(time.gross)+t(' Zeitwert pro Monat',' time value per month'):'';
  const assumption=minutes+t(' min pro Tag × ',' min per day × ')+days+t(' Tage × ',' days × ')+currency(+rate)+'/h';
  const explanation=t('Rechenbeispiel vor Kosten. Freie Zeit ist kein garantierter Gewinn.','Example before costs. Available time is not guaranteed income.');
  quote.subject=sectorNames[sector]+'  /  '+title;
  quote.notes=extra?t('Automatisierung zusätzlich auf Anfrage.','Automation quoted separately.'):'';
  quote.saving=timeText?timeText+'   ·   '+assumption:'';
  quote.topic=topic;quote.keep=keep;quote.review=review;quote.extra=extra;
  const priority={
    enquiry:t('Ich möchte eingehende Anfragen besser bearbeiten.','I would like to handle enquiries more efficiently.'),
    time:t('Ich möchte prüfen, welche wiederkehrenden Aufgaben sich automatisieren lassen.','I would like to explore automating repetitive tasks.'),
    find:t('Ich möchte vor Ort besser gefunden werden.','I would like to be found locally.'),
    web:t('Ich möchte mein Angebot klarer präsentieren.','I would like to present my services more clearly.')
  }[goal];
  const brief=[t('Betriebsanalyse','Business analysis')+' · '+sectorNames[sector],priority,
    ...(keep?[t('Ich möchte meine bestehende Website behalten.','I would like to keep my current website.')]:[]),'',
    ...quote.lines.map(([a,b])=>'• '+a+' – '+b),...quote.features.map(a=>'• '+a),'',
    ...(timeText?[t('Meine Annahme','My assumption')+' · '+assumption]:[]),
    t('Bitte besprechen Sie mit mir die nächsten Schritte und die tatsächlichen Kosten.','Please contact me to discuss next steps and costs.')].join('\n');
  return {quote,topic,params:keep?null:params,title,advice,brief,timeText,assumption,explanation,roi:[minutes,days,rate,setup,recurring]};
}
function forPlanner(vals){
  const quote=estimate(vals);
  quote.subject=quote.lines[0][0];
  quote.features=vals.getAll('features').filter(f=>f!=='journey'&&Object.hasOwn(featureNames,f)).map(f=>featureNames[f]);
  return quote;
}
function download(read){
  const button=$('.pdf-get'),feedback=$('.pdf-feedback'),recipient=$('#pdf-for');
  let old;
  const clear=()=>{feedback.replaceChildren();if(old){URL.revokeObjectURL(old);old=null}};
  recipient.oninput=clear;
  button.onclick=()=>{
    clear();
    try{
      const data=window.struktivaPDF(read(),recipient.value,en);
      const a=document.createElement('a');
      old=URL.createObjectURL(new Blob([data],{type:'application/pdf'}));
      a.href=old;a.download=en?'STRUKTIVA-Proposal.pdf':'STRUKTIVA-Angebotsentwurf.pdf';
      a.textContent=t('PDF erneut speichern','Save PDF again');a.className='textlink';
      feedback.append(a);a.click();
    }catch(error){feedback.textContent=t('Der Download ist fehlgeschlagen. Bitte die Druckfunktion verwenden.','Download unavailable. Please use the print option.')}
  };
  return clear;
}
const plan=$('#plan');
if(plan){
  const clear=download(()=>forPlanner(new URLSearchParams(new FormData(plan))));
  plan.addEventListener('change',clear);plan.addEventListener('reset',()=>{clear();$('#pdf-for').value=''});
}
const root=$('#analysis');
if(root){
  const steps=all('.a-step'),back=$('#a-back'),reset=$('#a-reset'),sliders=all('.a-slider input'),summary=$('.a-summary div');
  const talk=$('.a-result .primary'),adjust=$('.a-result .textlink:not(.a-potential a)'),calc=$('.a-potential a');
  const dest=[talk.href,adjust.href,calc.href];
  let step=0,chosen=[],current=null;
  const clear=download(()=>current.quote);
  function output(){
    const values=[...chosen,...sliders.map(el=>el.value)];
    current=recommendation(values);
    window.buildRoadmap?.(values,current);
    const {quote,title,params,topic,advice,timeText,assumption,explanation,roi}=current;
    $('.a-result h2').textContent=title;
    $('.a-advice').textContent=advice;
    $('#a-lines').replaceChildren(...quote.lines.map(([label,price])=>{
      const row=document.createElement('div'),b=document.createElement('b');
      b.textContent=price;row.append(label,b);return row;
    }));
    $('#a-once').textContent=quote.once;$('#a-month').textContent=quote.monthly;
    $('.a-potential').hidden=!timeText;$('.a-potential strong').textContent=timeText;
    $('.a-potential p').textContent=assumption+'. '+explanation;
    talk.href=dest[0]+'?topic='+topic+'#analyse='+values.join(',');
    calc.hidden=quote.extra;if(quote.extra)calc.removeAttribute('href');else calc.href=dest[2]+'#roi='+roi.join(',');
    adjust.hidden=!params;if(params){adjust.href=dest[1]+'?'+params;adjust.textContent=quote.extra?t('Website anpassen','Adjust website'):t('Auswahl anpassen','Adjust selection')}
    all('#languages a').forEach(el=>{const target=new URL(el.href);target.hash='analyse='+values.join(',');el.href=target.href});
  }
  function show(n,focus=true){
    clear();step=n;$('.road-note').textContent='';$('#my-roadmap').replaceChildren();
    root.classList.toggle('has-result',n===4);
    steps.forEach((s,i)=>s.hidden=n!==i);back.hidden=reset.hidden=!n;
    $('.a-meter span').textContent=n===4?t('Ihre Auswertung','Your results'):t('Schritt ','Step ')+(n+1)+t(' von 4',' of 4');
    $('.a-meter b').style.width=Math.min(100,(n+1)*25)+'%';
    summary.replaceChildren();
    for(let i=0;i<3;i++)for(const opt of all('.sector',steps[i])){
      opt.ariaPressed=String(chosen[i]===opt.dataset.val);
      if(opt.ariaPressed==='true'&&i<n){
        const line=document.createElement('button');line.type='button';line.textContent=opt.textContent;line.onclick=()=>show(i);
        line.setAttribute('aria-label',t('Ändern – ','Edit – ')+opt.textContent);summary.append(line);
      }
    }
    if(n===4)output();
    else all('#languages a').forEach(el=>{const h=new URL(el.href);h.hash='';el.href=h.href});
    if(focus&&location.hash.startsWith('#analyse=')&&location.protocol!=='file:'){try{history.replaceState(null,'',location.pathname)}catch{}}
    if(focus){
      $('h2',steps[n]).focus({preventScroll:true});
      const card=$('.a-card');
      if(card.getBoundingClientRect().top<80||innerWidth<960)card.scrollIntoView({block:'start'});
    }
  }
  all('.sector').forEach(b=>b.onclick=()=>{chosen[step]=b.dataset.val;show(step+1)});
  $('#show-choice').onclick=()=>show(4);
  function sync(el){const v=el.value+' '+el.dataset.unit;el.previousElementSibling.textContent=v;el.setAttribute('aria-valuetext',v)}
  sliders.forEach(el=>el.oninput=()=>sync(el));
  back.onclick=()=>show(Math.max(0,step-1));
  reset.onclick=()=>{chosen=[];sliders.forEach(el=>{el.value=el.defaultValue;sync(el)});$('#pdf-for').value='';show(0)};
  const resume=location.hash.startsWith('#analyse=')?location.hash.slice(9).split(','):[];
  if(valid(resume)){chosen=resume.slice(0,3);sliders.forEach((el,i)=>el.value=resume[3+i]);step=4}
  sliders.forEach(sync);show(step,false);
  const preset=new URLSearchParams(location.search).get('branche');
  if(!step&&Object.hasOwn(examples,preset)){chosen=[preset];show(1,false)}
}
const request=$('#request');
if(request&&location.hash.startsWith('#analyse=')){
  const rec=recommendation(location.hash.slice(9).split(','));
  if(rec&&!request.elements.deliverable){
    request.elements.topic.value=rec.topic;request.elements.topic.dispatchEvent(new Event('change'));
    request.elements.message.value=rec.brief;
    all('#languages a').forEach(el=>{const u=new URL(el.href);u.hash=location.hash;el.href=u.href});
    $('#anfrage')?.scrollIntoView({block:'start'});
  }
}

if(request&&/^#system=[0-5]$/.test(location.hash)&&!request.elements.deliverable){
  const n=+location.hash.slice(-1);
  const title=['STRUKTIVA ONE (WATCH & CHANGE)',t('Kundenverwaltung','Customer records'),t('Terminverwaltung','Appointment management'),t('Digitale Kundenkarten','Digital loyalty cards'),t('Individuelle Apps','Custom apps'),t('Automatisierung','Automation')][n];
  request.elements.message.value=t('Ich habe die Simulation ausprobiert. Können wir den möglichen Einsatz in meinem Betrieb besprechen?','I tried the simulation. Could we discuss its use in my business?')+'\n'+title;
  $('#anfrage')?.scrollIntoView({block:'start'});
}
const comparison=$('.cmp-window');
if(comparison){
  const slider=$('input',comparison);
  function refresh(){
    comparison.style.setProperty('--reveal',slider.value+'%');
    slider.setAttribute('aria-valuetext',slider.value+t(' % vorher,','% before,')+' '+(100-slider.value)+t(' % nachher','% after'));
  }
  slider.oninput=refresh;
  all('[data-compare]').forEach((el,i)=>el.onclick=()=>{
    all('[data-compare]').forEach((b,j)=>b.ariaPressed=String(i===j));
    for(const key of ['.viewpair','.cmp-copy'])all(key).forEach((b,j)=>b.hidden=i!==j);
    slider.value=33;refresh();
  });
  refresh();
}
const systems=all('[data-system]');
if(systems.length){
  const modules=all('.module');
  systems.forEach((b,i)=>b.onclick=()=>{
    systems.forEach((el,j)=>el.ariaPressed=String(i===j));modules.forEach((el,j)=>el.hidden=i!==j);
    if(innerWidth<760) $('.modules').scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'});
  });
  for(const panel of all('.console')){
    const next=$('.sim-step',panel),reset=$('.sim-clear',panel);
    function advance(level){
      panel.dataset.level=String(level);$('.console-values div:nth-child(2)',panel).hidden=level<1;
      $('.console-values b',panel).hidden=level<2;next.textContent=[next.dataset.first,next.dataset.second,t('Erneut testen','Try again')][level];
    }
    next.onclick=()=>advance((Number(panel.dataset.level)+1)%3);reset.onclick=()=>advance(0);
  }
}
const movie=$('.movie');
if(movie){
  const scenes=all('.scene'),chapters=all('.chapter'),prev=$('#film-prev'),next=$('#film-next'),toggle=$('#film-play'),expand=$('#expand-film');
  const duration=60000,period=duration/scenes.length;
  let elapsed=0,playing=false,origin=0,frame=0,index=-1,swipe=null;
  function paint(){
    const n=Math.min(scenes.length-1,Math.floor(elapsed/period));
    if(index!==n){
      index=n;
      scenes.forEach((s,i)=>s.hidden=n!==i);chapters.forEach((b,i)=>b.ariaPressed=String(n===i));
      if(n+1<scenes.length)$('img',scenes[n+1]).loading='eager';
      $('.movie-header span').textContent='0'+(n+1)+' / 06';
      prev.disabled=n===0;next.disabled=n===scenes.length-1;
    }
    const sec=Math.floor(elapsed/1000);
    $('time',movie).textContent=(sec===60?'1:00':'0:'+String(sec).padStart(2,'0'))+' / 1:00';
    chapters.forEach((b,i)=>b.style.setProperty('--progress',Math.min(1,Math.max(0,elapsed/period-i))));
  }
  function controls(){
    movie.classList.toggle('is-playing',playing);movie.classList.toggle('is-done',elapsed===duration);
    $('span',toggle).textContent=playing?t('Pause','Pause'):elapsed===duration?t('Erneut','Replay'):elapsed?t('Weiter','Resume'):t('Starten','Play');
    toggle.setAttribute('aria-label',$('span',toggle).textContent);
  }
  function tick(now){
    if(!playing)return;
    elapsed=Math.min(duration,Math.max(elapsed,now-origin));paint();
    if(elapsed>=duration){playing=false;controls()}else frame=requestAnimationFrame(tick);
  }
  function play(on){
    cancelAnimationFrame(frame);
    if(on&&elapsed===duration)elapsed=0;
    origin=performance.now()-elapsed;playing=on;paint();controls();
    if(on)frame=requestAnimationFrame(tick);
  }
  function jump(n){elapsed=Math.max(0,Math.min(n,scenes.length-1))*period;play(playing)}
  prev.onclick=()=>jump(index-1);next.onclick=()=>jump(index+1);
  toggle.onclick=()=>play(!playing);chapters.forEach((b,i)=>b.onclick=()=>jump(i));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)play(false)});
  window.addEventListener('pagehide',()=>play(false));
  movie.addEventListener('focusin',e=>{if(playing&&e.target.closest('.scene a'))play(false)});
  movie.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key==='ArrowRight')jump(index+1);
    else if(e.key==='ArrowLeft')jump(index-1);
    else if(e.code==='Space'&&!e.target.closest('button,a'))play(!playing);
    else return;
    e.preventDefault();
  });
  $('.movie-frame').addEventListener('touchstart',ev=>{swipe=ev.touches[0]},{passive:true});
  $('.movie-frame').addEventListener('touchend',ev=>{
    if(!swipe)return;
    const dx=ev.changedTouches[0].clientX-swipe.clientX,dy=ev.changedTouches[0].clientY-swipe.clientY;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)jump(index+(dx<0?1:-1));swipe=null;
  },{passive:true});
  if(document.fullscreenEnabled&&movie.requestFullscreen){
    expand.hidden=false;
    expand.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await movie.requestFullscreen()}catch{expand.hidden=true}};
    document.addEventListener('fullscreenchange',()=>expand.setAttribute('aria-label',document.fullscreenElement?t('Vollbild beenden','Exit full screen'):t('Vollbild','Full screen')));
  }
  play(!reduced.matches&&!document.hidden);
}
})();
