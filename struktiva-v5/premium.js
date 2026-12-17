/* STRUKTIVA Premium · no analytics, no third-party client scripts */
(() => {
'use strict';
const $=(s,base=document)=>base.querySelector(s), $$=(s,base=document)=>[...base.querySelectorAll(s)];
const en=document.documentElement.lang==='en', t=(d,e)=>en?e:d;
const q=new URLSearchParams(location.search);
const mobile=matchMedia('(max-width:759px)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
const element=(tag,text,cl='')=>{const el=document.createElement(tag);el.className=cl;el.textContent=text;return el};
const actionLink=(href,text,cl='textlink')=>{const a=element('a',text,cl);a.href=href;return a};
const money=(price,from=false)=>(from?t('ab ','from '):'')+(en?'€'+price.toLocaleString('en-GB'):price.toLocaleString('de-DE')+' €');
const runApi=async (route,payload,timeout=24000)=>{
  if(location.protocol==='file:')return {ok:false,error:'offline'};
  const timer=new AbortController(),id=setTimeout(()=>timer.abort(),timeout);
  try{
    if(route==='leads'){
          if(payload.sendConfirmed!==true)return {ok:false,error:'validation'};
          const {sendConfirmed,...data}=payload;
          payload={...data,source:'STRUKTIVA Premium 5.1',landingPage:data.leadType==='digital_check'?'/digital-check':'/kontakt'};
        }
        const r=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:timer.signal});
    const v=await r.json();return {...v,ok:r.ok&&v.ok===true,duplicate:v.deduplicated===true,error:v.errorCode||v.error};
  }catch{return {ok:false,error:'unconfirmed'}}finally{clearTimeout(id)}
};
const layer=$('.art');
if(layer&&!reduced.matches&&matchMedia('(pointer:fine)').matches){
  layer.addEventListener('pointermove',ev=>{
    const rect=layer.getBoundingClientRect();
    layer.style.setProperty('--shift',((ev.clientX-rect.x)/rect.width-.5)*8+'px');
    layer.style.setProperty('--rise',((ev.clientY-rect.y)/rect.height-.5)*6+'px');
  });
  layer.addEventListener('pointerleave',()=>{layer.style.setProperty('--shift','0px');layer.style.setProperty('--rise','0px')});
}
if('IntersectionObserver' in window&&!reduced.matches){
  const show=new IntersectionObserver(ob=>ob.forEach(x=>{
    if(x.isIntersecting){x.target.classList.remove('waiting');show.unobserve(x.target)}
  }),{rootMargin:'0px 0px 40px 0px'});
  $$('.case-card,.steps>div,.team,.review,.planner-promo .split,.service-row').forEach(el=>{
    if(el.getBoundingClientRect().top>innerHeight){el.classList.add('soft-enter','waiting');show.observe(el)}
  });
}
const view=$('.demo-stage');
if(view){
  const frame=$('iframe',view);
  if(frame){
    frame.src=frame.dataset.src;
    const fit=()=>frame.style.transform='scale('+(frame.parentElement.clientWidth/frame.offsetWidth)+')';
    new ResizeObserver(fit).observe(frame.parentElement);fit();
  }
  $$('.device-controls button').forEach(b=>b.onclick=()=>{
    $$('.device-controls button').forEach(n=>n.setAttribute('aria-pressed',String(b===n)));
    view.classList.toggle('is-mobile',b.dataset.size==='mobile');
  });
}
$$('button.print').forEach(b=>b.onclick=()=>window.print());
// Only non-sensitive enumerated options are carried between pages.
const projectNames={start:'Website START',plus:'Website PLUS',custom:t('Website INDIVIDUELL','Website CUSTOM')};
function estimate(values){
  let base=['start','plus','custom'].includes(values.get('scope'))?values.get('scope'):'start';
  const feat=values.getAll('features').filter(s=>['phone','work','booking','journey'].includes(s));
  const care=values.get('care'),m=care==='local-plus'?249:care==='local-start'?149:0;
  let plan=base,why='';
  if(feat.includes('booking')){
    plan='custom';why=t('Die Buchung oder Schnittstelle braucht ein individuelles Angebot.','Booking or integration needs a custom quote.');
  }else if(feat.includes('work')&&base==='start'){
    plan='plus';why=t('Die eigene Projektseite erfordert mehrere Seiten. Daher passt PLUS.','A dedicated portfolio needs multiple pages, so PLUS is a better fit.');
  }
  const customer=feat.includes('journey'),price={start:490,plus:790,custom:990}[plan],one=price+(customer?349:0),monthly=money(m,!!m);
  const once=money(one,customer||plan==='custom');
  const lines=[[projectNames[plan],money(price,plan==='custom')]];
  if(customer)lines.push([t('Kundenführung','Customer journey'),money(349,true)]);
  if(m)lines.push([t('Lokale Sichtbarkeit ','Local SEO ')+(m===249?'PLUS':'START'),monthly+t(' / Monat',' / month')]);
  const brief=[t('Ich interessiere mich für ','I am interested in ')+projectNames[plan]+'.',...feat.map(f=>({phone:t('Telefon und WhatsApp','Phone and WhatsApp'),work:t('Eigene Projektgalerie','Dedicated project gallery'),booking:t('Terminbuchung oder Schnittstelle','Booking or integration'),journey:t('Digitale Kundenführung','Customer journey')})[f]).map(f=>'• '+f),...(m?['• '+lines.at(-1)[0]]:[]),'',t('Unverbindliche Schätzung','Non-binding estimate'),once+t(' einmalig netto',' one-time net')+(m?', '+monthly+t(' monatlich netto',' monthly net'):'')+'.',t('Bitte klären Sie den genauen Umfang mit mir.','Please contact me to discuss the scope.')].join('\n');
  return {why,plan,once,monthly,lines,brief};
}
const historyReplace=u=>window.history.replaceState(null,'',u);
window.struktivaEstimate=estimate;
const planner=$('#plan');
if(planner){
  const sheet=$('.estimate'),jump=$('.estimate-jump'),cta=$('.primary',sheet),destination=cta.href;
  planner.prepend(jump);
  function refresh(){
    const values=new URLSearchParams(new FormData(planner)),quote=estimate(values);
    if(location.protocol!=='file:'){try{const u=new URL(location.href);u.search=values.toString();historyReplace(u)}catch{}}
    $('.quote h2').textContent=projectNames[quote.plan];
    $('.reason').textContent=quote.why;
    $('.order-lines').replaceChildren(...quote.lines.map(([a,b])=>{const row=element('p','');row.append(element('span',a),element('strong',b));return row}));
    $('#once').textContent=quote.once;$('#monthly').textContent=quote.monthly;
    $('span',jump).textContent=quote.once+' · '+quote.monthly+t('/Monat','/mo');
    cta.href=destination+'?topic='+quote.plan+'&'+values+'#anfrage';
    $$('#languages a').forEach(el=>{const u=new URL(el.href);u.search=values.toString();el.href=u.href});
  }
  for(const field of $$('input',planner)){
    if(q.has(field.name)&&q.getAll(field.name).includes(field.value))field.checked=true;
  }
  planner.onchange=refresh;planner.onreset=()=>requestAnimationFrame(refresh);refresh();
  const pin=()=>jump.classList.add('pin-on');
  window.addEventListener('scroll',pin,{passive:true});window.addEventListener('resize',pin);pin();
  jump.onclick=()=>sheet.scrollIntoView({behavior:reduced.matches?'auto':'smooth'});
}
const advisor=$('#advisor'),dialog=$('#counsel'),history=$('.chat-text'),picks=$('.suggestions');
const response={
 help:[t('Was muss die Website leisten? Eine einzelne Seite, mehrere Leistungsseiten oder eine Buchungsfunktion?','What do you need? One page, several service pages or appointment booking?'),'builder',t('Website planen','Plan website')],
 cost:[t('START kostet einmalig 490 € netto, auch in zwei Raten à 245 €. PLUS kostet 790 € netto. Individuelle Projekte beginnen bei 990 € netto. Wie viele Seiten brauchen Sie?','START is €490 net once, also available in two €245 payments. PLUS is €790 net. Custom projects start at €990 net. How many pages do you need?'),'price',t('Preise ansehen','See pricing')],
 start:[t('Ich empfehle Website START für 490 € netto einmalig. Auf einer Seite zeigen wir Ihr Angebot, Ihren Standort und Kontaktmöglichkeiten. Brauchen Sie zusätzlich eine eigene Projektseite?','I recommend Website START at €490 net once. One page covers services, location and contact. Do you also need a dedicated portfolio?'),'builder',t('START planen','Plan START'),'start'],
 plus:[t('Für getrennte Leistungsseiten oder eine eigene Galerie passt Website PLUS für einmalig 790 € netto. Wir besprechen, welche Seiten Sie konkret brauchen.','Website PLUS at €790 net once suits multiple services or a dedicated gallery. We’ll review which pages you need.'),'builder',t('PLUS planen','Plan PLUS'),'plus'],
 custom:[t('Für Buchungen oder Schnittstellen passt Website INDIVIDUELL ab 990 € netto. Das genaue Angebot hängt vom benötigten System ab.','For bookings or integrations, Website CUSTOM starts at €990 net. Your systems determine the exact quote.'),'builder',t('Funktionen wählen','Choose features'),'custom'],
 find:[t('Prüfen Sie zuerst, ob Ihr Google-Profil und Ihre Website dieselben Leistungen, Öffnungszeiten und Kontaktdaten zeigen. Lokale Betreuung beginnt bei 149 € netto monatlich.','First compare services, hours and contact details on Google and your website. Ongoing local SEO starts at €149 net monthly.'),'local',t('Lokale Sichtbarkeit','Local search'),'local'],
 check:[t('Starten Sie mit der öffentlichen Webadresse. Für den kostenlosen persönlichen Digital-Check prüfen wir außerdem Ihr Google-Profil und Kontaktwege. Der Bericht kommt innerhalb von fünf Werktagen, sobald alle Angaben vorliegen.','Enter your website address. A free personal review also covers Google and contact options. Expect a report within five working days of sending all details.'),'check','Digital-Check','check'],
 journey:[t('Wenn Anfragen untergehen, helfen eine gemeinsame Übersicht, klare Zuständigkeiten und ein nächster Schritt je Kontakt. Digitale Kundenführung beginnt bei einmalig 349 € netto.','A shared view, named owner and next step help prevent missed enquiries. Customer journeys start at €349 net once.'),'journey',t('Kundenführung ansehen','Customer journeys'),'journey'],
 auto:[t('Beginnen Sie mit einer Aufgabe, die Ihr Team oft doppelt erledigt. Wir prüfen, welche Werkzeuge wir verbinden können. Aufwand und Preis werden individuell vereinbart.','Start with a repeated task. We identify the tools we can connect and scope the work individually.'),'flow',t('Beispiel ansehen','See an example'),'flow'],
 contact:[t('Sven Matzke und Jessica Wacker erreichen Sie telefonisch unter 07051 8162292 oder per E-Mail an struktiva.info@gmail.com.','Reach Sven Matzke and Jessica Wacker on +49 7051 8162292 or at struktiva.info@gmail.com.'),'contact',t('Kontakt aufnehmen','Contact us')],
 team:[t('Sven Matzke und Jessica Wacker arbeiten von Calw im Schwarzwald aus mit kleinen Betrieben in ganz Deutschland.','Sven Matzke and Jessica Wacker work with small businesses across Germany from Calw in the Black Forest.'),'about',t('Unser Team','Our team')],
 work:[t('Beim Salon Karola führen Google und die mobile Website bis zur Terminanfrage. ZERION Beyond zeigt die Gestaltung einer Coaching-Marke. VYRA One ist unsere interaktive Konzeptstudie.','Salon Karola links mobile discovery with appointments. ZERION Beyond shows coaching brand design. VYRA One is our interactive concept study.'),'work',t('Referenzen','Our projects')],
 partner:[t('Für Agenturen arbeiten wir remote, auf Wunsch unter Ihrer Marke. Für ein erstes Projekt vereinbaren wir ein bezahltes Pilotpaket.','We work remotely for agencies under their brand, starting with a scoped paid pilot.'),'partner',t('Zusammenarbeit','Partnership'),'partner'],
 process:[t('Zuerst klären wir Ihr Ziel, dann erhalten Sie ein Angebot mit Zeitrahmen. Nach dem Auftrag folgen Entwurf, Umsetzung und Abnahme. Den Termin für die Veröffentlichung legen wir mit Ihnen fest.','We discuss your goal, then quote scope and timing. After approval we design, implement and test the site before scheduling launch with you.'),'about',t('Ablauf ansehen','See the process')]
};
let modelReady,topic='',last='';
function loadModel(){
  if(!modelReady)modelReady=new Promise(resolve=>{
    const script=document.createElement('script');
    script.src=advisor.dataset.asset.replace('.json','.js');
    script.onload=()=>resolve(window.STRUKTIVA_MODEL);script.onerror=()=>resolve(null);
    document.head.append(script);
  });
  return modelReady;
}
function classify(text,model){
  if(!model)return 'unknown';
  const input=text.toLowerCase().trim().replace(/\s+/g,' '),freq=new Map();
  for(let i=0;i<input.length;i++)for(let n=3;n<=4&&i+n<=input.length;n++){
    const g=input.slice(i,i+n);if(Object.hasOwn(model.data,g))freq.set(g,1+(freq.get(g)||0));
  }
  const scores=model.bias.slice(),norm=Math.sqrt([...freq].reduce((s,[g,v])=>s+(v*model.data[g][0])**2,0));
  for(const [g,v] of freq){
    const row=model.data[g];
    for(let i=0;i<scores.length;i++)scores[i]+=v*row[0]*row[i+1]/(norm*100);
  }
  const rank=scores.map((s,i)=>[s,model.classes[i]]).sort((a,b)=>b[0]-a[0]);
  if(!norm||rank[0][0]<-.46||rank[0][0]-rank[1][0]<.07)return 'unknown';
  return rank[0][1];
}
window.struktivaIntent=async text=>classify(text,await loadModel());
function followups(list){
  picks.replaceChildren(...list.map(s=>element('button',s)));
}
const initial=picks.innerHTML;
const menuAdvisor=element('button',t('KI-Berater öffnen','Open AI advisor'),'advisormenu');
$('#nav').append(menuAdvisor);
menuAdvisor.onclick=()=>{$('.burger').click();$('.concierge').click()};
const trimBubble=()=>{advisor.classList.toggle('trimmed',scrollY>45||!document.body.classList.contains('page-home'))};
trimBubble();window.addEventListener('scroll',trimBubble,{passive:true});
async function respond(text){
  if(!text.trim())return;
  history.append(element('div',text,'visitor'));
  const model=await loadModel();
  let label=classify(text,model);
  if(last==='start'&&/^(ja|yes)[.! ]*$/i.test(text))label='plus';
  if(last==='start'&&/^(nein|no)[.! ]*$/i.test(text))label='start';
  if(/^(danke|vielen dank|thank you|thanks)([!. ]*)$/i.test(text)){history.append(element('div',t('Sehr gerne. Bei weiteren Fragen bin ich hier.','You’re welcome. Happy to help with more questions.'),'reply'));$('.chat-scroll').scrollTop=$('.chat-scroll').scrollHeight;return}
  if(label==='unknown'&&/^(ja|yes|nein|no)[.! ]*$/i.test(text))label='help';
  if(label==='cost'&&topic&&last!=='cost'&&/^(was kostet (das|es)|und (der preis|was kostet das)|how much)([?!. ]*)$/i.test(text))label=last;
  const [message,key,cta,choice]=response[label]||[t('Das konnte ich keinem Angebot sicher zuordnen. Fragen Sie zum Beispiel nach Website-Preisen, Google oder Automatisierung.','I couldn’t match that to a service. Try asking about website prices, Google or automation.'),'contact',t('Team fragen','Ask the team')];
  last=label;
  if(choice)topic=choice;
  const reply=element('div',message,'reply'),row=element('div','','answerlinks');
  row.append(actionLink(advisor.dataset[key]+(key==='builder'&&choice?'?scope='+choice:''),cta));
  if(topic&&key!=='contact')row.append(actionLink(advisor.dataset.contact+'?topic='+topic+'&from=advisor#anfrage',t('Anfrage vorbereiten','Prepare enquiry')));
  if(topic&&key==='contact')row.firstChild.href=advisor.dataset.contact+'?topic='+topic+'&from=advisor#anfrage';
  reply.append(row);history.append(reply);
  if(['cost','help','unknown'].includes(label))followups([t('Eine Seite','Single page'),t('Mehrere Unterseiten','Multiple pages'),t('Terminbuchung','Online booking')]);
  else if(label==='start')followups([t('Ja, eine Galerie','A gallery'),t('Wie läuft es ab?','How does it work?')]);
  else followups([t('Was kostet eine Website?','Website prices'),t('Digital-Check','Free check'),t('Kontakt','Contact')]);
  $('.chat-scroll').scrollTop=$('.chat-scroll').scrollHeight;
}
$('.concierge').onclick=()=>{loadModel();dialog.showModal();if(!mobile.matches)$('.chat-form input').focus()};
$('.dismiss').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
$('.chat-reset').onclick=()=>{history.replaceChildren(history.firstElementChild);picks.innerHTML=initial;topic=last='';$('.chat-form').reset()};
$('.chat-form').onsubmit=e=>{e.preventDefault();const inp=e.target.elements.question;respond(inp.value.trim());inp.value=''};
picks.onclick=e=>{if(e.target.tagName==='BUTTON')respond(e.target.textContent)};


// The report separates initial HTML observations from real mobile lab scores.
const test=$('#analyse');
if(test){
  const msg=$('#scan-msg'),report=$('#report'),online=$('button',test),local=$('#self-test');
  const contactURL=$('.report .primary').href;
  const formatSeconds=n=>new Intl.NumberFormat(en?'en-GB':'de-DE',{maximumFractionDigits:2}).format(n/1000)+' s';
  let active=0,localLcp;
  if('PerformanceObserver' in window)try{
    const watcher=new PerformanceObserver(entries=>{for(const entry of entries.getEntries())localLcp=entry.startTime});
    watcher.observe({type:'largest-contentful-paint',buffered:true});
  }catch{}
  const hint=t('Ein mobiler Labortest ist eine Momentaufnahme. Die Ladezeit kann je nach Gerät und Verbindung abweichen.','The mobile lab test is a snapshot. Load times vary by device and network.');
  function present(host,html,lab,isLocal=false,pending=false){
    $('.signals',report).replaceChildren();$('.scan-detail',report).replaceChildren();
    $('h2',report).textContent=host;
    $('.tested',report).textContent=new Date().toLocaleDateString(en?'en-GB':'de-DE')+' · '+(isLocal?t('Lokale Messung dieses Browsers','Measured in this browser'):t('Öffentliche Startseite','Public homepage'));
    const stat=(label,val)=>{const s=element('div','');s.append(element('span',label),element('strong',val));$('.signals',report).append(s)};
    if(lab?.performance!=null)stat(t('Leistung mobil','Mobile performance'),lab.performance+' / 100');
    if(lab?.seo!=null)stat('SEO',lab.seo+' / 100');
    if(lab?.lcp!=null)stat(t('Größtes Element (LCP)','Largest element (LCP)'),formatSeconds(lab.lcp));
    if(lab?.fcp!=null)stat(t('Erster Inhalt (FCP)','First content (FCP)'),formatSeconds(lab.fcp));
    if(html?.responseMs!=null)stat(t('Antwortzeit der Startseite','Homepage response time'),Math.round(html.responseMs)+' ms');
    if(html?.load!=null&&html.load>0)stat(t('Ladezeit im Browser','Browser load time'),formatSeconds(html.load));
    const rows=[];
    function check(ok,label,good,improve){if(typeof ok==='boolean')rows.push({ok,label,line:ok?good:improve})}
    const audits=lab?.checks||{};
    check(lab?.lcp==null?undefined:lab.lcp<=2500,t('Größtes sichtbares Element','Largest visible element'),t('Der Messwert liegt bei höchstens 2,5 Sekunden.','Measured at 2.5 seconds or less.'),t('Prüfen Sie zuerst die Dateigröße und Ladepriorität des großen Einstiegsbildes.','Check the file size and loading priority of the main image.'));
    check(audits.viewport??html?.viewport,t('Mobile Darstellung','Mobile layout'),t('Der Viewport richtet sich nach der Gerätebreite.','A viewport is set for the device width.'),t('Richten Sie den Viewport an der Gerätebreite aus und prüfen Sie die Navigation auf einem Handy.','Use a device-width viewport and test navigation on a phone.'));
    check(audits['document-title']??html?.title,t('Seitentitel','Page title'),t('Ein Titel ist vorhanden.','A title is present.'),t('Nennen Sie im Seitentitel Angebot und Betriebsnamen.','Include the main service and business in the title.'));
    check(audits['meta-description']??html?.description,t('Beschreibung','Description'),t('Eine Kurzbeschreibung ist hinterlegt.','A meta description is present.'),t('Ergänzen Sie eine kurze Beschreibung mit Angebot und Einzugsgebiet.','Add a short description including the service area.'));
    check(!html?undefined:html.h1===1,t('Hauptüberschrift','Primary heading'),t('Die Seite hat eine Hauptüberschrift.','The page has one main heading.'),t('Prüfen Sie die Überschriftenstruktur. Erkannte H1-Elemente: ','Review your heading structure. H1 count: ')+(html?.h1??''));
    check(!html?undefined:html.lang,t('Seitensprache','Page language'),t('Die Sprache ist angegeben.','Page language declared.'),t('Kennzeichnen Sie die Sprache für Vorlesesoftware.','Declare the document language for screen readers.'));
    check(audits['image-alt']??(html?.images?html.withoutAlt===0:undefined),t('Bildbeschreibungen','Image descriptions'),t('Die geprüften Bilder besitzen ein Alt-Attribut.','Checked images have alt attributes.'),t('Beschreiben Sie informative Bilder. Dekorative Bilder erhalten ein leeres Alt-Attribut.','Describe informative images and use empty alt attributes for decoration.'));
    check(html?.contact,t('Kontaktweg','Contact path'),t('Ein direkter Kontaktlink wurde gefunden.','A direct contact link was detected.'),t('Prüfen Sie, ob Telefon oder Kontakt von der Startseite direkt erreichbar sind.','Check that a phone number or contact page is linked directly.'));
    check(audits['is-crawlable'],t('Suchmaschinen','Search engines'),t('Der Labortest hat keine Indexierungssperre gemeldet.','The test did not report an indexing block.'),t('Prüfen Sie, ob die Seite für Suchmaschinen freigegeben sein soll.','Confirm whether the page should be available to search engines.'));
    if(lab?.performance==null&&rows.length)stat(t('Erfüllte Prüfpunkte','Checks met'),rows.filter(r=>r.ok).length+' / '+rows.length);
    rows.sort((a,b)=>a.ok-b.ok);
    for(const row of rows){
      const section=element('div','',row.ok?'passed':'review-it');
      section.append(element('b',row.label),element('p',row.line),element('span',row.ok?t('Erkannt','Detected'):t('Prüfen','Review')));
      $('.scan-detail',report).append(section);
    }
    const note=(isLocal?t('Hier zählt nur die aktuell geöffnete Seite. Dies ist kein Google-Labortest.','These values describe the current page in this browser only.'):pending?t('Die Messung von Google läuft noch.','The Google lab test is still running.'):lab?hint:t('Die mobile Labormessung ist derzeit nicht verfügbar. Die Antwortzeit des Servers ist nur ein Teil der Ladezeit.','The mobile lab test is unavailable. The server response is only part of the load time.'))+' '+(html&&!isLocal?t('Die HTML-Prüfung erfasst die ausgelieferte Seite vor dem Ausführen von JavaScript.','The HTML review uses initial markup before JavaScript runs.'):'');
    $('.scan-note',report).textContent=note;
    const topic=rows.find(r=>!r.ok)?.label;
    const ref=$('a.primary',report);
    ref.href=contactURL+'#anfrage';
    ref.onclick=()=>{
      const detail=isLocal?t('Bitte prüfen Sie meine Website und besprechen Sie die wichtigsten nächsten Schritte mit mir.','Please review my website and discuss priorities with me.'):t('Bitte besprechen Sie mit mir den Digital-Check für ','Please discuss the Digital Check with me for ')+host+'.'+(topic?' '+t('Mein Schwerpunkt ist ','My focus is ')+topic+'.':'');
      try{sessionStorage.setItem('struktiva-check',JSON.stringify({site:isLocal?'':host,detail,expires:Date.now()+600000}));ref.href=contactURL+'&from=check#anfrage'}catch{}
    };
    report.hidden=false;
    $('.save-report',report).disabled=pending;
  }
  function focusReport(){
    report.scrollIntoView({block:'start'});$('h2',report).focus({preventScroll:true});
  }
  local.onclick=()=>{
    active++;online.disabled=false;msg.textContent='';
    const nav=performance.getEntriesByType('navigation')[0];
    const data={viewport:!!$('meta[name=viewport]')?.content.includes('device-width'),title:!!document.title,description:!!$('meta[name=description]')?.content,h1:$$('h1').length,lang:!!document.documentElement.lang,images:$$('img').length,withoutAlt:$$('img:not([alt])').length,contact:!!$('a[href^="tel:"]'),load:nav?.loadEventEnd,responseMs:nav&&nav.responseStart-nav.requestStart};
    if(location.protocol==='file:'||!data.responseMs||data.responseMs<=0)delete data.responseMs;
    present('STRUKTIVA · Digital-Check',data,{lcp:localLcp,fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime},true);
    focusReport();
  };
  test.onsubmit=async e=>{
    e.preventDefault();
    let host;
    try{
      const input=test.elements.site.value.trim(),u=new URL(/^https?:\/\//i.test(input)?input:'https://'+input);
      if(!/^([a-z0-9-]+\.)+[a-z]{2,24}$/.test(u.hostname)||u.port||u.username||u.password||input.includes('@')||u.search||u.hash)throw Error();
      host=u.hostname;
    }catch{msg.textContent=t('Bitte eine öffentliche Domain ohne Zugangs- oder Zusatzdaten eingeben.','Enter a public domain without credentials or URL parameters.');return}
    const id=++active;
    report.hidden=true;
    if(location.protocol==='file:'){msg.textContent=t('Für Webadressen öffnen Sie bitte die Online-Version. Die lokale Prüfung bleibt verfügbar.','Please use the online site for external domains. The local test still works.');return}
    online.disabled=true;test.elements.site.value=host;
    msg.textContent=t('Wir prüfen die Startseite. Die mobile Messung kann bis zu 45 Sekunden dauern.','Checking the homepage. The mobile lab test may take up to 45 seconds.');
    const data={site:host,approved:true};
    const mobileTest=runApi('mobile',data,45000);
    const html=await runApi('overview',data,17000);
    if(active!==id)return;
    if(html.ok){
      present(host,html.result,null,false,true);
      msg.textContent=t('Erste Ergebnisse stehen bereit. Der mobile Labortest läuft.','Initial results are ready. The mobile test is running.');
      focusReport();
    }
    const lab=await mobileTest;
    if(active!==id)return;
    online.disabled=false;msg.textContent='';
    if(!html.ok&&!lab.ok){
      msg.textContent=html.error==='url'?t('Bitte eine öffentliche Unternehmensdomain verwenden.','Please use a public company domain.'):t('Wir konnten gerade keine Messwerte abrufen. Prüfen Sie die Adresse oder nutzen Sie den persönlichen Check.','No measurements were available. Check the domain or request a personal review.');
      return;
    }
    present(host,html.result,lab.result);
    if(!html.ok)focusReport();
  };
  $('.save-report',report).onclick=()=>{
    const article=report.cloneNode(true);
    $$('button,.actions',article).forEach(n=>n.remove());
    const html='<!doctype html><html lang="'+document.documentElement.lang+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>STRUKTIVA · Digital-Check</title><style>body{font:17px/1.5 system-ui;max-width:880px;margin:auto;padding:5%;color:#0a101d}strong,h1,h2,.passed span{color:#144dff}h2{overflow-wrap:anywhere}strong{display:block;font-size:26px}.signals{display:flex;flex-wrap:wrap;gap:26px;margin:26px 0}.scan-detail div{border-top:1px solid #d5deef;padding:14px 0;break-inside:avoid}p{margin:6px 0}.scan-detail span{font-size:14px}.review-it span{color:#83450a}</style><h1>STRUKTIVA</h1>'+article.outerHTML+'<p>struktiva.info@gmail.com · +49 7051 8162292</p></html>';
    const address=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
    const anchor=actionLink(address,'Report');anchor.download='STRUKTIVA-Digital-Check.html';anchor.click();setTimeout(()=>URL.revokeObjectURL(address),30000);
  };
}
const form=$('#request');
if(form){
  const f=form.elements,draft=$('.draft'),approval=$('#approval'),send=$('#send-confirmed'),accept=$('input',approval),status=$('.send-feedback');
  const interest={start:'Website / Landingpage',custom:'Website / Landingpage',plus:'Website / Landingpage',web:'Website / Landingpage',local:'Google-Sichtbarkeit','local-start':'Google-Sichtbarkeit','local-plus':'Google-Sichtbarkeit',journey:'Kundenanfragen-System',flow:'KI & Automatisierung'};
  if(q.has('scope')&&!f.deliverable){
    const est=estimate(q);f.topic.value=est.plan;f.message.value=est.brief;
    f.topic.dispatchEvent(new Event('change'));
  }else if(q.get('from')==='advisor'&&f.topic.value!=='check'){
    f.message.value=t('Ich interessiere mich für das Thema ','I am interested in ')+f.topic.selectedOptions[0].textContent+t('. Bitte beraten Sie mich zum passenden Angebot.','. Please advise which option suits me.');
  }else if(q.get('from')==='check'&&f.topic.value==='check'){
    try{
      const data=JSON.parse(sessionStorage.getItem('struktiva-check'));
      if(data?.expires>Date.now()){f.message.value=data.detail;f.website.value=data.site}
      sessionStorage.removeItem('struktiva-check');
    }catch{}
  }
  let pending=null,busy=false;
  function change(){
    const isCheck=f.topic.value==='check';
    $('#industry').hidden=!isCheck;
    if($('#budget-time'))$('#budget-time').hidden=isCheck;
    f.industry.required=isCheck;
    if(!isCheck)f.company.setCustomValidity('');
    f.phone.required=f.reply.value!=='E-Mail';
    f.phone.closest('label').firstChild.textContent=f.phone.required?t('Telefon *','Phone *'):t('Rückrufnummer (optional)','Phone (optional)');
  }
  change();f.topic.addEventListener('change',change);f.reply.addEventListener('change',change);
  const fields=[f.message,f.website,f.phone,f.email];
  fields.forEach(x=>x.addEventListener('input',()=>x.setCustomValidity('')));
  form.addEventListener('submit',e=>{
    e.preventDefault();
    fields.forEach(x=>x.setCustomValidity(''));
    if(f.message.value.trim().length<12)f.message.setCustomValidity(t('Beschreiben Sie Ihr Anliegen mit mindestens 12 Zeichen.','Please use at least 12 characters.'));
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim()))f.email.setCustomValidity(t('Bitte prüfen Sie die E-Mail-Adresse.','Please check the email address.'));
    if(f.phone.required&&f.phone.value.replace(/\D/g,'').length<5)f.phone.setCustomValidity(t('Bitte geben Sie Ihre Telefonnummer ein.','Please enter your phone number.'));
    if(f.website.value.trim()){
      try{
        const site=new URL(/^https?:\/\//i.test(f.website.value.trim())?f.website.value.trim():'https://'+f.website.value.trim());
        if(!site.hostname.includes('.')||site.username||site.password)throw Error();
      }catch{f.website.setCustomValidity(t('Bitte geben Sie eine gültige Website ein.','Enter a valid website.'))}
    }
    if(!form.reportValidity()||f.contactTrap.value){e.stopImmediatePropagation();return}
    const topicName=f.topic.selectedOptions[0].textContent,isCheck=f.topic.value==='check';
    const common={name:f.name.value.trim(),company:f.company.value.trim(),email:f.email.value.trim(),phone:f.phone.value.trim(),preferredContact:f.reply.value,contactTrap:''};
    const detail=(form.briefText?.()||'')+f.message.value.trim();
    if(isCheck)pending={...common,leadType:'digital_check',companyWebsite:f.website.value.trim(),industry:f.industry.value,primaryChallenge:detail,submissionId:pending?.submissionId||crypto.randomUUID()};
    else pending={...common,leadType:'contact',message:topicName+'\n'+detail+(f.website.value.trim()?'\nWebsite: '+f.website.value.trim():''),interest:form.briefType?.()||interest[f.topic.value]||'Ich bin mir noch unsicher',projectStart:f.timing?.value||'Noch offen',budgetRange:f.budget?.value||'Noch offen'};
    status.textContent='';accept.checked=false;send.disabled=true;
    approval.hidden=location.protocol==='file:';
    if(approval.hidden)$('.review-copy').textContent=t('Offline-Fassung. Öffnen Sie den Entwurf in Ihrem E-Mail-Programm und senden Sie ihn dort.','Offline copy. Open your draft in your email app and send it there.');
    queueMicrotask(()=>{
      if(draft.hidden)return;
      const pre=$('pre',draft);
      pre.textContent+='\n'+t('Antwort über ','Reply via ')+f.reply.selectedOptions[0].textContent+(common.phone?' · '+common.phone:'')+(isCheck?'\n'+f.industry.selectedOptions[0].textContent:'');
      $('.mailout').href='mailto:struktiva.info@gmail.com?subject='+encodeURIComponent('STRUKTIVA · '+topicName)+'&body='+encodeURIComponent(pre.textContent);
    });
  },true);
  accept.onchange=()=>send.disabled=busy||!accept.checked;
  send.onclick=async()=>{
    if(!accept.checked||!pending||busy||draft.hidden)return;
    busy=true;accept.disabled=send.disabled=$('.edit').disabled=true;
    status.textContent=t('Übermittlung läuft …','Sending …');
    const result=await runApi('leads',{...pending,sendConfirmed:true,[pending.leadType==='contact'?'privacyConsent':'privacyAccepted']:true});
    busy=false;
    if(result.ok){
      $('.draft h2').textContent=t('Vielen Dank.','Thank you.');
      status.textContent=result.duplicate?t('Diese Anfrage ist bereits eingegangen.','This request has already been received.'):t('STRUKTIVA hat Ihre Anfrage erhalten.','STRUKTIVA received your enquiry.');
      if(result.ref)status.textContent+=' '+result.ref+(result.recorded?'':t(' · Bitte den Vorgang manuell aufnehmen.',' · Please log the reference manually.'));
      pending=null;form.reset();$('.online').hidden=true;
      $$('pre,.actions,#approval,.edit,.review-copy',draft).forEach(el=>el.hidden=true);
      draft.append(actionLink($('.brand').href,t('Zur Startseite','Home'),'textlink'));
    }else{
      accept.checked=false;accept.disabled=false;$('.edit').disabled=false;
      status.textContent=result.error==='preview'?t('Lokaler Test. Die Angaben sind gültig. Der Versand ist hier gesperrt.','Local test. Details validated. Sending is disabled here.'):result.error==='validation'?t('Prüfen Sie bitte die Angaben. Ihre Anfrage wurde nicht angenommen.','Please check your details. The enquiry was not accepted.'):t('Kein bestätigter Eingang. Prüfen Sie vor einem erneuten Versand Ihr Postfach oder rufen Sie uns an.','No confirmation received. Check your email before retrying or call us.');
    }
    status.focus();
  };
}
})();
