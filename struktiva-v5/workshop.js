/* Freilauf. Local, illustrative workshop. Every view is derived from one job list. */
(()=>{
'use strict';
const en=document.documentElement.lang==='en',t=(de,eg)=>en?eg:de;
const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)];
const root=$('#work-view'),msg=$('#work-log'),tabKey='freilauf-v5';
const fmt=n=>n.toLocaleString(en?'en-GB':'de-DE',{maximumFractionDigits:1}),eu=n=>en?'€'+fmt(n):fmt(n)+' €';
const names=['Lena Weber','Jan Bach','Petra Winter','Leon Adler','Noah Keller','Emil Stern','Mia Fischer','Max Sommer','Lina Kunz','Ben Frick'];
const work=[t('Inspektion','Service'),t('Licht einstellen','Light alignment'),t('Reifenwechsel','Tyre change'),t('Schaltung einstellen','Gear adjustment')],prices=[89,25,48,36];
const times=['09:00','10:00','11:30','13:30','14:30','15:30','16:30','17:00'];
const labels=[t('Neu','New'),t('Kunde angelegt','Customer added'),t('Termin gebucht','Booked'),t('Abholbereit','Ready'),t('Abgeholt','Collected')];
const metrics=[t('Umsatz','Revenue'),t('Anfragen','Enquiries'),t('Termine','Bookings'),t('Neukunden','New customers'),t('Website-Besuche','Website visits'),t('Über Google','Google views'),t('Automatische Schritte','Automated steps'),t('Freie Stunden','Time saved')];
const priorities=[t('Normal','Normal'),t('Hoch','High')];
function initial(){
 return {jobs:[{person:0,service:0,stage:0,slot:-1,reminder:false,consent:true,stamps:2,prio:1},{person:1,service:2,stage:2,slot:0,reminder:true,consent:true,stamps:4,prio:0},{person:2,service:3,stage:3,slot:1,reminder:false,consent:false,stamps:1,prio:0}],search:[true,true,false,false],selected:0,range:30,metric:0,mode:'all'};
}
const isIndex=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
function valid(state){
 return state&&Array.isArray(state.jobs)&&state.jobs.length<=10&&isIndex(state.selected,state.jobs.length)&&state.jobs.every(j=>isIndex(j.person,10)&&isIndex(j.service,4)&&isIndex(j.stage,5)&&isIndex(j.slot+1,9)&&isIndex(j.stamps,7)&&isIndex(j.prio,2)&&[j.reminder,j.consent].every(v=>typeof v==='boolean'))&&Array.isArray(state.search)&&state.search.length===4&&state.search.every(v=>typeof v==='boolean')&&[7,30,90].includes(state.range)&&isIndex(state.metric,8)&&['all','open','done'].includes(state.mode);
}
function advance(state,i,slot){
 const j=state.jobs[i];if(!j||j.stage===4)return false;
 if(j.stage===1){
  if(!isIndex(slot,8)||state.jobs.some(v=>v.slot===slot&&v.stage>=2&&v.stage<4))return false;
  j.slot=slot;
 }
 if(j.stage===3){j.stamps=Math.min(6,j.stamps+1);j.reminder=false}
 j.stage++;return true;
}
function figures(state){
 const {jobs,range}=state;
 const fixed={7:[4200,22,17,7,301,126,37],30:[18640,96,72,29,1343,582,186],90:[52840,302,223,99,4068,1738,532]}[range];
 const done=jobs.filter(j=>j.stage===4),running=jobs.filter(j=>j.reminder||j.stage===4).length;
 const data=[fixed[0]+done.reduce((sum,j)=>sum+prices[j.service],0),fixed[1]+jobs.length,fixed[2]+jobs.filter(j=>j.stage>=2).length,fixed[3]+jobs.filter(j=>j.stage>0).length,fixed[4]+jobs.length,fixed[5],fixed[6]+running];
 return [...data,Math.round((fixed[6]+running)*5/6)/10];
}
function series(state){
 const points=state.range===7?7:state.range===30?10:15;
 const unit=state.metric===7?10:1;
 const total=Math.round(figures(state)[state.metric]*unit);
 const w=Array.from({length:points},(_,i)=>.68+.54*i/points+.21*Math.sin((i+state.metric)*2.34)+.14*Math.cos(i*.63+state.metric));
 const sum=w.reduce((x,y)=>x+y,0);let used=0;
 return w.map((v,i)=>{const n=i===points-1?total-used:Math.round(v*total/sum);used+=n;return n/unit});
}
let state=initial();try{const stored=JSON.parse(sessionStorage.getItem(tabKey));if(valid(stored))state=stored}catch{}
const opt=(values,sel,skip=[])=>values.map((v,i)=>'<option value="'+i+'" '+(i===sel?'selected ':'')+(skip.includes(i)?'disabled':'')+'>'+v+'</option>').join('');
const views=all('[data-view]'),viewNames=views.map(b=>b.dataset.view);
let view=viewNames.includes(location.hash.slice(1))?location.hash.slice(1):'metrics';
const btn=(action,caption,muted=false)=>'<button type="button" class="'+(muted?'sub-act':'main-act')+'" data-do="'+action+'">'+caption+'</button>';
const value=(n,m)=>m===0?eu(n):fmt(n)+(m===7?' h':'');
const selector=()=>'<label class="picker">'+t('Vorgang','Job')+'<select id="focus-job">'+opt(state.jobs.map(j=>names[j.person]+' · '+work[j.service]),state.selected)+'</select></label>';
const card=(j,i)=>'<button class="job-row" data-do="job-'+i+'"><span class="avatar">'+names[j.person].split(' ').map(k=>k[0]).join('')+'</span><span><b>'+names[j.person]+'</b><small>'+work[j.service]+(j.prio?' · '+priorities[1]:'')+'</small></span><span>'+labels[j.stage]+'</span></button>';
function overview(){
 const nums=figures(state),arr=series(state),max=Math.max(...arr,1),lo=0;
 const x=i=>20+i*610/(arr.length-1),y=i=>198-171*(arr[i]-lo)/(max-lo);
 const line=arr.map((_,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(i).toFixed(1)).join(' ');
 const counts=[...state.jobs.keys()].filter(i=>state.jobs[i].stage<4).sort((a,b)=>state.jobs[b].prio-state.jobs[a].prio);
 const kpi=nums.map((n,i)=>'<button data-do="metric-'+i+'" aria-pressed="'+(state.metric===i)+'"><span>'+metrics[i]+'</span><strong>'+value(n,i)+'</strong></button>').join('');
 const svg='<svg role="img" aria-label="'+metrics[state.metric]+'" viewBox="0 0 650 215"><defs><linearGradient id="wash" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#285cff" stop-opacity=".36"/><stop offset="1" stop-color="#d8efff" stop-opacity=".1"/></linearGradient></defs>'+[28,85,142,199].map(p=>'<path d="M20 '+p+'h610" stroke="#dbe4f3" stroke-dasharray="4 5"/>').join('')+'<path d="'+line+'V199H20Z" fill="url(#wash)"/><path class="trace" d="'+line+'" pathLength="1" fill="none" stroke="#144dff" stroke-width="4" stroke-linejoin="round"/>'+arr.map((n,i)=>'<circle cx="'+x(i)+'" cy="'+y(i)+'" r="6" stroke="#144dff" stroke-width="3" fill="white"><title>'+value(n,state.metric)+'</title></circle>').join('')+'</svg>';
 const unit=state.range/arr.length;
 const items=arr.map((n,i)=>'<li><span>'+t('Tag ','Day ')+(1+i*unit)+(unit>1?'–'+(i+1)*unit:'')+'</span><b>'+value(n,state.metric)+'</b></li>').join('');
 return '<div class="workspace-header"><h2 tabindex="-1">'+t('Übersicht','Overview')+'</h2><div class="ranges">'+[7,30,90].map(k=>'<button data-do="range-'+k+'" aria-pressed="'+(state.range===k)+'">'+k+t(' Tage',' days')+'</button>').join('')+'</div></div><div class="kpi-grid">'+kpi+'</div>'+
 '<div class="dashgrid"><section><div class="graph-title"><h3>'+metrics[state.metric]+'</h3><span>'+value(nums[state.metric],state.metric)+'</span></div>'+svg+'<div class="graph-ends"><span>'+t('vor ','')+state.range+t(' Tagen',' days ago')+'</span><span>'+t('Heute','Today')+'</span></div><details><summary>'+t('Datenreihe ansehen','Show chart values')+'</summary><ul>'+items+'</ul></details></section>'+
 '<section><h3>'+t('Offene Aufgaben','Open tasks')+' · '+counts.length+'</h3>'+(counts.map(i=>card(state.jobs[i],i)).join('')||'<p>'+t('Alle Aufträge abgeholt.','All jobs collected.')+'</p>')+'</section></div><p class="demo-info">'+t('Klicken Sie auf eine Kennzahl für den Verlauf. Beispielwerte mit Werkstattaufträgen. Die Zeitschätzung setzt fünf Minuten pro automatischem Schritt an.','Select a metric to see its trend. Sample figures include workshop jobs. Time estimates assume five minutes per automated step.')+'</p>';
}
function newJob(){
 const used=state.jobs.map(j=>j.person);
 if(used.length===names.length)return '<p>'+t('Alle Musterkontakte sind vergeben. Setzen Sie die Demo für weitere Anfragen zurück.','All demo contacts are in use. Reset the demo for more enquiries.')+'</p>';
 return '<form id="mock-order" class="work-form"><h3>'+t('Reparatur anfragen','Request a repair')+'</h3><p>'+t('So könnte die Anfrage auf Ihrer Website aussehen. Wählen Sie eine fiktive Person und eine Leistung.','This is a sample website form. Choose a fictional customer and a service.')+'</p><label>'+t('Beispielkunde','Sample customer')+'<select name="person">'+opt(names,names.findIndex((_,i)=>!used.includes(i)),used)+'</select></label><label>'+t('Leistung mit Beispielpreis','Service with sample price')+'<select name="service">'+opt(work.map((v,i)=>v+' · '+eu(prices[i])),0)+'</select></label><label class="check-line"><input name="consent" type="checkbox">'+t('Erinnerung im Beispiel zulassen','Allow a simulated reminder')+'</label><button class="main-act" type="submit">'+t('Anfrage simulieren','Simulate enquiry')+'</button></form>';
}
function jobPanel(j,i){
 const primary=[t('Kunde anlegen','Add customer'),t('Termin buchen','Book slot'),t('Reparatur abschließen','Complete repair'),t('Abholung bestätigen','Confirm collection')];
 const busy=state.jobs.filter(v=>v.stage>=2&&v.stage<4).map(v=>v.slot);
 const open=times.findIndex((_,k)=>!busy.includes(k));
 return '<div class="job-detail"><small>'+t('Vorgang','Job')+' F-'+(103+i)+' · '+labels[j.stage]+'</small><h3>'+names[j.person]+'</h3><p>'+work[j.service]+' · '+eu(prices[j.service])+(j.slot>=0?' · '+times[j.slot]:'')+'</p>'+
 '<div class="job-phases">'+labels.map((v,k)=>'<i class="'+(k<=j.stage?'past':'')+'" title="'+v+'"></i>').join('')+'</div>'+
 (j.stage===1?open===-1?'<p>'+t('Alle Termine belegt. Bitte zuerst eine Abholung abschließen.','No free slots. Complete a collection first.')+'</p>':'<label>'+t('Nächster Werkstatttag','Next workshop day')+'<select id="time-slot">'+opt(times,open,busy)+'</select></label>':'')+
 (j.stage<4?(j.stage!==1||open>=0?btn('advance',primary[j.stage]):'')+btn('prio',j.prio?t('Normal priorisieren','Set normal priority'):t('Hohe Priorität','Set high priority'),true):btn('loyalty',t('Kundenkarte öffnen','View loyalty card')))+
 (j.stage===2?btn('auto',t('Erinnerung prüfen','Review reminder'),true):'')+'</div>';
}
function content(){
 const j=state.jobs[state.selected],i=state.selected;
 if(view==='metrics')return overview();
 let main='',header=views[viewNames.indexOf(view)].textContent;
 if(view==='inbox')main='<div class="dashgrid"><section>'+newJob()+'</section>'+jobPanel(j,i)+'</div>';
 if(view==='clients')main='<div class="dashgrid"><section><h3>'+t('Kunden und Anfragen','Customers and enquiries')+'</h3><div class="ranges">'+[['all',t('Alle','All')],['open',t('Offen','Open')],['done',t('Abgeholt','Collected')]].map(([k,v])=>'<button aria-pressed="'+(state.mode===k)+'" data-do="filter-'+k+'">'+v+'</button>').join('')+'</div>'+(state.jobs.map((r,n)=>state.mode==='all'||(r.stage===4)===(state.mode==='done')?card(r,n):'').join('')||'<p>'+t('Keine passenden Aufträge.','No matching jobs.')+'</p>')+'</section>'+jobPanel(j,i)+'</div>';
 if(view==='calendar')main='<div class="dashgrid"><section><h3>'+t('Nächster Werkstatttag','Next workshop day')+'</h3><div class="slots">'+times.map((s,k)=>{let ix=state.jobs.findIndex(j=>j.slot===k&&j.stage>=2&&j.stage!==4);return ix<0?'<span>'+s+' · '+t('Frei','Free')+'</span>':btn('job-'+ix,s+'  '+names[state.jobs[ix].person],true)}).join('')+'</div></section>'+jobPanel(j,i)+'</div>';
 if(view==='auto')main='<div class="dashgrid"><section><h3>'+t('Terminerinnerung','Appointment reminder')+'</h3><p>'+t('Nur für gebuchte Termine mit Einwilligung. Es wird keine Nachricht versendet.','Only booked appointments with consent can receive reminders. No messages will be sent.')+'</p><ol class="rules">'+[
    [j.stage===2,t('Termin gebucht','Appointment booked')],[j.consent,t('Einwilligung vorhanden','Consent given')],[j.reminder,t('Erinnerung eingeplant','Reminder scheduled')]].map(([ok,v])=>'<li>'+(ok?'✓ ':'– ')+v+'</li>').join('')+'</ol>'+(j.stage===2&&j.consent?btn('reminder',j.reminder?t('Planung aufheben','Cancel reminder'):t('24 Stunden vorher erinnern','Remind 24 hours before')):'')+'</section>'+jobPanel(j,i)+'</div>';
 if(view==='loyalty')main='<div class="dashgrid"><section><div class="bonus-card"><small>FREILAUF   /   CLUB</small><h3>'+names[j.person]+'</h3><b>'+j.stamps+' / 6</b><div>'+Array.from({length:6},(_,n)=>'<i class="'+(n<j.stamps?'past':'')+'">'+(n<j.stamps?'✓':'')+'</i>').join('')+'</div></div><p>'+t('Mit der Abholung erhält die Karte automatisch einen Stempel.','Collection adds one stamp to this card automatically.')+'</p></section>'+jobPanel(j,i)+'</div>';
 if(view==='search'){
  const count=state.search.filter(Boolean).length;
  main='<div class="dashgrid"><section><h3>'+t('Firmeneintrag prüfen','Check business listing')+'</h3><p>'+t('Ändern Sie die Angaben und beobachten Sie die Vorschau. Die Vollständigkeit ist keine Google-Platzierung.','Toggle details to preview the listing. Completeness is not a Google ranking.')+'</p>'+[t('Öffnungszeiten','Opening hours'),t('Adresse','Address'),t('Leistungsübersicht','Services'),t('Link zur Terminwunschseite','Booking link')].map((v,n)=>'<label class="check-line"><input type="checkbox" data-presence="'+n+'" '+(state.search[n]?'checked':'')+'>'+v+'</label>').join('')+'</section><section><small>'+t('Lokale Suche · Simulation','Local search · Simulation')+'</small><h3>Freilauf</h3><b>'+count+' / 4 '+t('Angaben gepflegt','details complete')+'</b><progress value="'+count+'" max="4"></progress>'+[t('Mo–Fr · 9–18 Uhr','Mon–Fri · 9 am to 6 pm'),t('Radweg 7 · Musterstadt','7 Cycle St · Exampleville'),work.join(' · '),btn('inbox',t('Reparatur anfragen','Request repair'))].map((v,n)=>state.search[n]?'<div class="check-line">'+v+'</div>':'').join('')+'</section></div>';
 }
 if(view==='advice')main='<div class="dashgrid"><section><h3>'+t('Wo stockt die Arbeit?','What slows you down?')+'</h3><p>'+t('Die KI ordnet Ihren Text lokal einem Thema zu. Die Empfehlung nutzt den Stand der Werkstatt. Bitte keine persönlichen Daten eingeben.','The local classifier matches a topic. Advice uses the current workshop state. Please avoid personal information.')+'</p><form id="consult"><label>'+t('Beispielproblem','Example problem')+'<textarea rows="3" maxlength="400" name="problem" required>'+t('Wir verlieren bei der Terminplanung Zeit.','We lose time when scheduling appointments.')+'</textarea></label><button type="submit" class="main-act">'+t('Ablauf auswerten','Assess workflow')+'</button></form></section><section id="answer" aria-live="polite"><h3>'+t('Empfehlung','Recommendation')+'</h3><p>'+t('Starten Sie die Auswertung oder beschreiben Sie ein anderes Beispiel.','Assess the example or describe another issue.')+'</p></section></div>';
 return '<div class="workspace-header"><h2 tabindex="-1">'+header+'</h2>'+(['search','advice'].includes(view)?'':selector())+'</div>'+main;
}

function render(note='',jump=false){
 const focus=document.activeElement?.dataset.do;
 views.forEach(el=>{el.ariaPressed=String(el.dataset.view===view)});
 root.innerHTML=content();msg.textContent=note;
 if(jump){
  if(innerWidth<990||root.getBoundingClientRect().top<72)root.scrollIntoView({block:'start'});
  $('h2',root).focus({preventScroll:true});
 }else if(focus)all('[data-do]',root).find(el=>el.dataset.do===focus)?.focus({preventScroll:true});
 try{sessionStorage.setItem(tabKey,JSON.stringify(state))}catch{}
 all('#languages a').forEach(el=>{const u=new URL(el.href);u.hash=view;el.href=u.href});
}
function go(name,note=''){
 view=name;try{history.replaceState(null,'','#'+name)}catch{}
 render(note,true);
}
views.forEach(b=>b.onclick=()=>go(b.dataset.view));
$('#new-trip').onclick=()=>{go('inbox');$('#mock-order select')?.focus()};
$('.reset-world').onclick=()=>{
 if(!window.confirm(t('Alle Änderungen in der Werkstatt zurücksetzen?','Reset all workshop changes?')))return;
 state=initial();go('metrics',t('Demo zurückgesetzt.','Demo reset.'));
};
root.onchange=e=>{
 if(e.target.id==='focus-job'){state.selected=+e.target.value;render();$('#focus-job').focus({preventScroll:true})}
 if(e.target.hasAttribute('data-presence')){
  let key=e.target.dataset.presence;state.search[+key]=e.target.checked;render();$('[data-presence="'+key+'"]').focus({preventScroll:true})
 }
};
root.onclick=e=>{
 const b=e.target.closest('[data-do]');if(!b)return;
 const [action,k]=b.dataset.do.split('-'),j=state.jobs[state.selected];
 if(viewNames.includes(action))return go(action);
 if(action==='range')state.range=+k;
 if(action==='filter')state.mode=k;
 if(action==='metric')state.metric=+k;
 if(action==='job'){state.selected=+k;state.mode='all';return go('clients')}
 if(action==='prio')j.prio=1-j.prio;
 if(action==='reminder'&&j.stage===2&&j.consent)j.reminder=!j.reminder;
 if(action==='advance'){
  const ok=advance(state,state.selected,Number($('#time-slot')?.value));
  if(!ok)return render(t('Bitte einen freien Termin wählen.','Please choose an open slot.'));
  state.mode='all';
  return go(['','calendar','auto','clients','loyalty'][j.stage],names[j.person]+' · '+labels[j.stage]);
 }
 render();
};
root.onsubmit=async ev=>{
 ev.preventDefault();const f=ev.target.elements;
 if(ev.target.id==='mock-order'){
  const person=+f.person.value;
  if(state.jobs.some(j=>j.person===person))return;
  state.jobs.push({person,service:+f.service.value,stage:0,slot:-1,reminder:false,consent:f.consent.checked,stamps:0,prio:0});
  state.selected=state.jobs.length-1;state.mode='all';go('clients',t('Anfrage eingegangen. Legen Sie jetzt die Kundenakte an.','Request received. Create a customer record.'));
 }else if(ev.target.id==='consult'){
  const input=f.problem.value.trim(),intent=await window.struktivaIntent(input),out=$('#answer');
  if(!out)return;
  const n=state.jobs.filter(j=>j.stage===0).length,m=state.jobs.filter(j=>j.stage===2&&!j.reminder&&j.consent).length;
  let section='clients',advice=t('Prüfen Sie die offenen Vorgänge nach Priorität. Noch ohne Kundenakte sind ','Review priority items first. Jobs awaiting a customer record are ')+n+'.';
  if(['local','find','visibility'].includes(intent)||/google|such|search|lokal|local/i.test(input)){
   section='search';advice=t('Im Firmeneintrag fehlen noch ','Missing entries in your listing · ')+state.search.filter(s=>!s).length+t('. Prüfen Sie die Angaben gegen die Website.','. Check the listing against your site.');
  }else if(['auto','custom','booking'].includes(intent)||/termin|book|appointment|schedul|erinner|remind/i.test(input)){
   section='auto';advice=m===0?t('Alle erlaubten Erinnerungen für gebuchte Termine sind eingeplant. Prüfen Sie als Nächstes, ob noch Anfragen ohne Termin vorliegen.','All eligible reminders are scheduled. Check which enquiries still need an appointment.'):t('Offene Erinnerungen für Termine mit Einwilligung · ','Eligible bookings awaiting a reminder · ')+m+'. '+t('Prüfen Sie die Termine vor der Einplanung.','Review these appointments before scheduling.');
  }else if(/web|preis|cost|price/i.test(input)||['help','web','start','plus','cost'].includes(intent)){
   section='inbox';advice=t('Vier Reparaturen haben einen festen Beispielpreis. Fragen Sie die Leistung bei der ersten Anfrage ab, um Rückfragen zu sparen.','Four repairs have sample prices. Ask for the service on the initial form to save follow-up work.');
  }
  out.innerHTML='<h3>'+views[viewNames.indexOf(section)].textContent+'</h3><p>'+advice+'</p>'+btn(section,t('Bereich öffnen','Open section'));
 }
};
render();
})();
