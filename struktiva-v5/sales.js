(()=>{
'use strict';
const $=s=>document.querySelector(s),en=document.documentElement.lang==='en',t=(de,eg)=>en?eg:de;
const id=()=>'SV-'+[...crypto.getRandomValues(new Uint8Array(6))].map(b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
const form=$('#request');
if(form){
 let ref=id();const f=form.elements,previous=form.briefText;
 if(!f.deliverable){
  const search=new URLSearchParams(location.search),more=$('#more-fields'),hint=$('#enquiry-hint'),caption=$('#more-fields summary span');
  const sector=search.get('branche'),project=search.get('projekt');
  const sectors={trade:t('Handwerk','trades'),hair:t('Friseure','hair salons'),food:t('Gastronomie','hospitality'),beauty:t('Kosmetikstudios','beauty salons'),fitness:t('Fitnessstudios','gyms'),store:t('Einzelhandel','retail'),coach:t('Coaches','coaches'),industry:t('Industrie','manufacturing'),agency:t('Agenturen','agencies')};
  const topics={
    start:[t('Eine Seite mit Leistungen, Standort und Kontakt. Einmalig 490 € netto, auch in zwei Raten à 245 €.','One page for services, location and contact. A one-off €490 net, also payable in two €245 instalments.'),t('Ich interessiere mich für Website START für 490 € netto. Welche Inhalte benötigen Sie von mir?','I am interested in Website START for €490 net. What content would you need from me?')],
    plus:[t('Mehrere Seiten für Leistungen und Kontakt. Einmalig 790 € netto.','A multi-page website for services and contact. A one-off €790 net.'),t('Ich möchte meine Leistungen auf mehreren Seiten vorstellen. Bitte beraten Sie mich zu Website PLUS.','I would like to present my services on several pages. Please tell me more about Website PLUS.')],
    custom:[t('Individuelle Website ab 990 € netto. Wir besprechen die Funktionen vor dem Angebot.','Custom website from €990 net. We discuss features before quoting.'),t('Ich möchte eine individuelle Website entwickeln lassen und die benötigten Funktionen besprechen.','I would like to discuss the features I need on a custom website.')],
    'local-start':[t('Laufende Betreuung ab 149 € netto im Monat.','Ongoing support from €149 net per month.'),t('Ich möchte meine lokale Sichtbarkeit verbessern. Bitte erklären Sie mir, was im START-Paket enthalten ist.','Please let me know what is included in Local SEO START.')],
    'local-plus':[t('Laufende Betreuung ab 249 € netto im Monat.','Ongoing support from €249 net per month.'),t('Ich interessiere mich für die laufende Betreuung meines lokalen Auftritts mit dem PLUS-Paket.','I would like to discuss ongoing support with Local SEO PLUS.')],
    journey:[t('Die Einrichtung beginnt bei 349 € netto. Wir kalkulieren individuelle Software separat.','Setup starts at €349 net. We quote custom software separately.'),t('Ich möchte Anfragen in meinem Betrieb besser organisieren. Können wir den Ablauf besprechen?','I want to organise customer enquiries more efficiently. Can we discuss my workflow?')]
  };
  const entry=f.topic.value,fromBrief=search.has('scope')||/^#(analyse|system|roi)=/.test(location.hash);
  let generated='',initial=true;
  const render=()=>{
   const k=f.topic.value,check=k==='check',preset=Object.hasOwn(topics,k)?topics[k]:['',''];
   const isBrief=initial&&fromBrief;
   let line=isBrief?t('Ihre Auswahl steht im Nachrichtentext. Bitte prüfen Sie die Angaben vor dem Versand.','Your selection is in the message. Please review it before sending.'):preset[0];
   let suggestion=preset[1];
   if(k===entry&&project==='salon'&&k==='journey'){
    suggestion=t('Wie bei Salon Karola sollen Kunden Termine telefonisch und online anfragen können. Welche Lösung passt zu meinem Betrieb?','I would like customers to request appointments by phone and online, as at Salon Karola. What would work for us?');
    line=t('Referenz Salon Karola · Wir klären gemeinsam, welche Kontaktwege und Funktionen Sie benötigen.','Salon Karola project · We can discuss the contact options and features you need.');
   }else if(k===entry&&project==='zerion'&&k==='web'){
    suggestion=t('Ich möchte meine Angebote wie bei ZERION Beyond nach Themen gliedern und per QR-Code erreichbar machen. Können wir das besprechen?','Like ZERION Beyond, I would like to organise my services by topic and link to them with a QR code. Can we discuss this?');
    line=t('Referenz ZERION Beyond · Website und QR-Visitenkarte','ZERION Beyond project · Website and QR business card');
   }else if(k===entry&&Object.hasOwn(sectors,sector)&&!check){
    suggestion=t('Ich interessiere mich für das Branchenbeispiel „'+sectors[sector]+'“. Welche Lösung passt zu meinem Betrieb?','I am interested in your example for '+sectors[sector]+'. What would work for us?');
   }
   if(!check&&!isBrief&&(!f.message.value.trim()||f.message.value===generated)){
    f.message.value=suggestion;generated=suggestion;
   }else if(check&&f.message.value===generated){
    generated=t('Ich möchte den kostenlosen Digital-Check für mein Unternehmen anfragen.','I would like to request the free Digital Check for my business.');
    f.message.value=generated;
   }else if(initial&&isBrief)generated=f.message.value;
   hint.textContent=line;hint.hidden=!line;
   caption.textContent=check?t('Betrieb und Kontakt','Business and contact details'):t('Firma, Budget und Rückruf (optional)','Company, budget and callback (optional)');
   if(check||f.phone.required||f.website.value||f.company.value)more.open=true;
   else if(!initial&&more.open&&more.dataset.check==='1')more.open=false;
   more.dataset.check=check?'1':'0';
   $('#message-note').textContent=f.message.value?t('Bitte passen Sie den Text an Ihren Betrieb an.','Feel free to tailor the text to your business.'):t('Ein kurzer Satz mit mindestens 12 Zeichen reicht.','A short sentence of at least 12 characters is enough.');
   for(const a of document.querySelectorAll('#languages a')){
    const u=new URL(a.href);
    for(const key of ['projekt','branche','scope','features','care']){
     u.searchParams.delete(key);
     if(k===entry&&(initial||key==='projekt'||key==='branche'))for(const value of search.getAll(key))u.searchParams.append(key,value);
    }
    u.searchParams.set('topic',k);
    if(!initial||location.hash==='#anfrage')u.hash='anfrage';
    a.href=u.href;
   }
   initial=false;
  };
  render();f.topic.addEventListener('change',render);
  form.addEventListener('invalid',ev=>{if(more.contains(ev.target))more.open=true},true);
 }
 form.briefText=()=>f.topic.value==='check'?'':ref+'\n'+(previous?previous():t('Budget netto','Net budget')+' · '+f.budget.selectedOptions[0].textContent+'\n'+t('Projektstart','Start date')+' · '+f.timing.selectedOptions[0].textContent+'\n\n');
 form.addEventListener('reset',()=>{ref=id()});
}
})();