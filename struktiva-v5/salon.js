/* Isolated walkthrough. No network, identifiers, timers, storage or real appointment actions. */
(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const en=document.documentElement.lang==='en',t=(de,eng)=>en?eng:de;
const rail=all('[data-station]'),picker=$('#station-picker'),back=$('#demo-back'),next=$('#demo-next'),screen=$('#station');
const initial=()=>({step:0,service:0,slot:0,requested:false,booked:false,reminder:0,seenReminder:false,preference:0,visited:false,stamp:false,stars:0,finished:false});
let state=initial();
const services=[t('Waschen & Schneiden','Wash & cut'),t('Schneiden & Föhnen','Cut & blow-dry'),t('Styling','Styling')];
const times=['09:30','14:00','16:30'];
const prefs=[t('Keine Präferenz','No preference'),t('Vormittags','Mornings'),t('Nachmittags','Afternoons')];
const notices=[t('Am Vortag','One day before'),t('2 Stunden vorher','2 hours before'),t('Keine Erinnerung','No reminder')];
const day=t('Dienstag, 12. Mai','Tuesday, 12 May');
const readableTime=()=>day+' · '+times[state.slot]+t(' Uhr','');
const summary=()=>services[state.service]+' · '+readableTime();
const titles=[t('Was darf es sein?','Choose a service'),t('Die Terminanfrage','Appointment request'),t('Ein Platz im Kalender','Reserve a time'),t('An den Termin denken','Remember the visit'),t('Alles an einem Ort','One client record'),t('Die digitale Kundenkarte','A digital loyalty card'),t('Wie war der Besuch?','How was the visit?')];
const actions=[t('Anfrage vorbereiten','Prepare request'),t('Anfrage simulieren','Simulate request'),t('Demo-Termin bestätigen','Confirm demo slot'),t('Zur Kundenkartei','View client record'),t('Besuch abschließen','Complete visit'),t('Zur Bewertung','Leave feedback'),t('Bewertung simulieren','Simulate review')];
const card=(title,value)=>'<div class="detail-line"><span>'+title+'</span><b>'+value+'</b></div>';
const chips=(key,choices,group)=>'<div class="choices" role="group" aria-label="'+group+'">'+choices.map((item,i)=>'<button data-prop="'+key+'" data-value="'+i+'" aria-pressed="'+(state[key]===i)+'">'+item+'</button>').join('')+'</div>';
const note=s=>'<p class="station-note">'+s+'</p>';
const profile=()=>'<div class="guest"><strong>LW</strong><div><b>Lina Weber</b><span>'+t('Fiktive Kundin','Fictional client')+'</span></div></div>';
function segment(n){
  const k=state;
  switch(n){
  case 0:
    return '<div class="salon-banner"><strong>Salon Karola</strong><span>Calw-Wimberg</span></div>'+note(t('Wählen Sie als Lina Weber eine Leistung auf der Beispiel-Website.','Choose a service as Lina Weber on the sample website.'))+chips('service',services,t('Leistung','Service'));
  case 1:
    return note(t('So könnte die Nachricht aussehen. WhatsApp bleibt geschlossen.','Preview the message without opening WhatsApp.'))+'<div class="messages"><small>WhatsApp · '+t('Vorschau','Preview')+'</small><div class="bubble">'+t('Hallo, ich würde gerne am Dienstag einen Termin für „','Hi, could I book “')+services[k.service]+t('“ vereinbaren. Haben Sie noch etwas frei? Viele Grüße, Lina','” on Tuesday? Best, Lina')+'</div>'+(k.requested?'<div class="reply-demo">'+t('Hallo Lina! Wir schauen gleich in den Kalender.','Hi Lina! We’ll check our calendar.')+'</div>':'')+'</div>'+note(t('Im nächsten Schritt wechseln Sie zur Ansicht des Salons.','The next step shows the salon’s side of the process.'));
  case 2:
    return (k.requested?'<div class="request-ok">'+t('WhatsApp-Anfrage simuliert','WhatsApp request simulated')+'</div>':'')+profile()+card(t('Anfrage','Request'),services[k.service])+card(t('Beispieltag','Sample date'),day)+chips('slot',times,t('Uhrzeit','Time'))+note(k.booked?t('Dieser Termin ist in der Simulation eingetragen.','The slot is reserved in this demo.'):t('Wählen Sie eine Uhrzeit für den Demo-Termin.','Choose a time for the simulated appointment.'));
  case 3:
    return card(k.booked?t('Bestätigter Demo-Termin','Confirmed demo appointment'):t('Beispieltermin','Sample appointment'),readableTime())+chips('reminder',notices,t('Erinnerungszeitpunkt','Timing'))+(k.reminder===2?note(t('Die Kundin erhält keine Erinnerung.','The customer won’t receive a reminder.')):'<div class="reminder-preview"><strong>'+t('Automatische Erinnerung','Automatic reminder')+' · '+(k.reminder===0?t('Montag','Monday')+' '+times[k.slot]:t('Dienstag','Tuesday')+' '+['07:30','12:00','14:30'][k.slot])+'</strong><p>'+t('Hallo Lina, wir freuen uns auf Ihren Besuch am Dienstag um ','Hi Lina, we look forward to seeing you on Tuesday at ')+times[k.slot]+t(' Uhr im Salon Karola.',' at Salon Karola.')+'</p></div>')+note(t('Simulierte Vorschau. Die Demo plant keinen Versand.','Simulated preview. No message is scheduled.'));
  case 4:
    return profile()+card(t('Leistung','Service'),services[k.service])+card(t('Termin','Appointment'),readableTime())+card(t('Besuche','Visits'),k.visited?'4':'3')+note(t('Terminwunsch für den nächsten Besuch','Preferred time for the next appointment'))+chips('preference',prefs,t('Vorliebe','Preference'));
  case 5:
    return '<div class="pass"><div><strong>Salon Karola</strong><span>SK · 004</span></div><div class="stamps">'+Array.from({length:6},(_,i)=>'<i class="'+(i<(k.stamp?4:3)?'ink':'')+'">'+(i<(k.stamp?4:3)?'✓':'')+'</i>').join('')+'</div><div>Lina Weber <b>'+(k.stamp?4:3)+' / 6</b></div></div>'+note(k.stamp?t('Der vierte Besuch ist auf der Beispielkarte vermerkt.','Visit four is stamped on this example card.'):t('Drei Besuche sind eingetragen. Fügen Sie den heutigen Besuch als Beispiel hinzu.','Three visits are recorded. Add today’s visit as an example.'))+'<button class="textlink" data-stamp>'+ (k.stamp?t('Letzten Stempel entfernen','Remove latest stamp'):t('Demo-Stempel hinzufügen','Add demo stamp'))+'</button>';
  case 6:
    return k.finished?'<div class="end-demo"><b>'+t('Demo abgeschlossen','Walkthrough complete')+'</b><p>'+t('Die Sterne bleiben in dieser Vorschau. Bei Google wurde keine Bewertung veröffentlicht.','Your stars stay in this demo. No Google review was posted.')+'</p></div>'+card(t('Leistung','Service'),services[k.service])+card(t('Beispieltermin','Sample appointment'),readableTime())+card(t('Feedback','Feedback'),'★'.repeat(k.stars)+'☆'.repeat(5-k.stars)):note(t('Ein QR-Code im Salon kann die Google-Bewertung öffnen. Testen Sie hier eine rein lokale Nachbildung des Formulars.','A QR code in the salon can open Google reviews. Try a local sample of the rating form here.'))+
      '<div class="star-area"><strong>Salon Karola</strong><div class="demo-stars" role="group" aria-label="'+t('Sterne','Stars')+'">'+[1,2,3,4,5].map(i=>'<button data-prop="stars" data-value="'+i+'" aria-pressed="'+(i===k.stars)+'" class="'+(i<=k.stars?'chosen':'')+'" aria-label="'+i+t(i===1?' Stern':' Sterne',i===1?' star':' stars')+'">★</button>').join('')+'</div><span>'+(k.stars?k.stars+' / 5':t('Sterne zum Testen auswählen','Choose a test rating'))+'</span></div>'+note(t('Jede Auswahl führt zum gleichen Abschluss.','All ratings lead to the same finish.'));
  }
}
function draw(focus=''){
  const n=state.step;
  const done=[true,state.requested,state.booked,state.seenReminder,state.visited,state.stamp,state.finished];
  rail.forEach((b,i)=>{b.setAttribute('aria-pressed',String(n===i));b.classList.toggle('seen',done[i]&&(i!==0||n>0))});
  picker.value=n;
  screen.innerHTML='<div class="salon-step">'+t('Station ','Step ')+(n+1)+' / 7</div><h2>'+titles[n]+'</h2>'+segment(n);
  back.disabled=n===0;
  next.textContent=n===3&&!state.seenReminder&&state.reminder!==2?t('Erinnerung simulieren','Simulate reminder'):n===4&&state.visited?t('Karte ansehen','View card'):actions[n];
  if(n===3&&state.seenReminder)screen.insertAdjacentHTML('beforeend','<div class="sim-ok" role="status">'+t('Vorschau erstellt. Kein Versand.','Preview generated. Nothing sent.')+'</div>');
  next.hidden=n===6&&state.finished;$('#discuss-salon').hidden=!next.hidden;
  next.disabled=n===6&&state.stars===0;
  if(focus)$(focus)?.focus({preventScroll:true});
}
function go(n){
  state.step=Math.max(0,Math.min(6,n));
  draw('#station');
  const box=$('#experience').getBoundingClientRect(),top=$('#bar').getBoundingClientRect().height;
  if(box.top<top-12||box.top>innerHeight*.32)$('#experience').scrollIntoView({block:'start'});
}
rail.forEach((btn,i)=>btn.onclick=()=>go(i));
picker.onchange=()=>go(+picker.value);
$('.demo-reset').onclick=()=>{state=initial();go(0)};
screen.onclick=ev=>{
  const c=ev.target.closest('button');
  if(!c)return;
  if(c.hasAttribute('data-stamp')){
    state.stamp=!state.stamp;
    if(state.stamp)state.visited=true;
    draw('[data-stamp]');return;
  }
  const key=c.dataset.prop,idx=+c.dataset.value;
  if(!key||state[key]===idx)return;
  if(key==='service'||key==='slot'){
    if(key==='service')state.requested=false;
    state.booked=state.visited=state.stamp=state.finished=false;state.stars=0;
  }
  if(['reminder','slot','service'].includes(key))state.seenReminder=false;
  state[key]=idx;draw('[data-prop="'+key+'"][data-value="'+idx+'"]');
};
back.onclick=()=>{if(state.finished){state.finished=false;draw('#station')}else go(state.step-1)};
next.onclick=()=>{
  const n=state.step;
  if(n===1)state.requested=true;
  if(n===2)state.booked=true;
  if(n===3&&!state.seenReminder&&state.reminder!==2){state.seenReminder=true;draw('#demo-next');return}
  if(n===4)state.visited=true;
  if(n===6){if(state.stars){state.finished=true;draw('#station')}return}
  go(n+1);
};
draw();
})();
