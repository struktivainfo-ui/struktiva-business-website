/* STRUKTIVA 3.0 • time estimates, structured project brief and model controls */
(()=>{
'use strict';
const $=(s,b=document)=>b.querySelector(s),all=(s,b=document)=>[...b.querySelectorAll(s)];
const en=document.documentElement.lang==='en',lang=en?'en-GB':'de-DE',t=(de,eng)=>en?eng:de;
const number=n=>new Intl.NumberFormat(lang,{maximumFractionDigits:2}).format(n);
const euro=n=>new Intl.NumberFormat(lang,{style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:2}).format(Math.abs(n)<.005?0:n);
const q=new URLSearchParams(location.search);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function benefit({minutes,days,rate,setup,recurring}){
  const hours=minutes*days/60;
  const gross=hours*rate;
  const monthly=gross-recurring;
  const results=Array.from({length:13},(_,i)=>monthly*i-setup);
  return {hours,gross,monthly,annual:results[12],payback:setup<=0?0:monthly>1e-8?setup/monthly:null,results};
}
function rail(control){
  const fraction=(+control.value-control.min)/(control.max-control.min);
  control.style.setProperty('--pos',(fraction*100)+'%');
}
window.struktivaBenefit=benefit;
function pick(label){return label.selectedOptions[0].textContent}
const brief=$('form[data-agency]');
if(brief){
  const f=brief.elements;
  brief.briefText=()=>[[t('Aufgabe','Deliverable'),f.deliverable],[t('Zusammenarbeit','Collaboration'),f.cooperation],[t('Projektstart','Start date'),f.timing],[t('Budget netto','Net budget'),f.budget]].map(([k,el])=>k+' · '+pick(el)).join('\n')+'\n\n';
  brief.briefType=()=>['Website / Landingpage','Website / Landingpage','Unternehmens-App / Dashboard','KI & Automatisierung','Ich bin mir noch unsicher','Ich bin mir noch unsicher'][f.deliverable.selectedIndex];
}
const quick=$('#quick-min');
if(quick){
  const link=$('.econ-promo .primary'),url=link.href;
  function refresh(){
    rail(quick);
    $('#quick-time').textContent=quick.value+' min';
    $('#quick-amount').textContent=euro(+quick.value*22/60*50);
    quick.setAttribute('aria-valuetext',quick.value+' min · '+$('#quick-amount').textContent+t(' im Monat',' per month'));
    link.href=url+'?minutes='+quick.value;
  }
  quick.oninput=refresh;refresh();
}
const roi=$('#roi');
function readable(values){
  const r=benefit(values);
  return [t('Ich möchte einen Arbeitsablauf vereinfachen.','I would like to simplify a business process.'),
    t('Meine Annahmen','My assumptions')+' · '+values.minutes+' min × '+values.days+t(' Tage pro Monat zu ',' days a month at ')+euro(values.rate)+'/h',
    t('Einmalig ','Upfront ')+euro(values.setup)+t(' und monatlich ',' and monthly ')+euro(values.recurring),
    t('Rechnerischer Wert im ersten Jahr nach Kosten','Estimated first-year time value less costs')+' · '+euro(r.annual),
    t('Bitte prüfen Sie mit mir, ob diese Annahmen realistisch sind.','Please help me verify these assumptions.')].join('\n');
}
function graph(r){
  const ys=r.results, min=Math.min(...ys,0),max=Math.max(...ys,0);
  const pts=ys.map((n,i)=>[5+i*470/12,max===min?70:130-(n-min)/(max-min)*120]);
  const zero=max===min?70:130+min/(max-min)*120;
  const d=pts.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ');
  $('#axis').setAttribute('d','M5 '+zero+'H475');
  $('#trend').setAttribute('d',d);$('#area').setAttribute('d',d+'L475 '+zero+'H5Z');
  $('#dots').replaceChildren(...pts.map(([cx,cy],i)=>{
    const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
    const title=document.createElementNS(dot.namespaceURI,'title');
    title.textContent=(i?t('Monat ','Month ')+i:'Start')+' · '+euro(ys[i]);
    dot.append(title);
    for(const [k,v] of Object.entries({cx,cy,r:i%3===0?4.6:2.5,fill:'#fff'}))dot.setAttribute(k,v);
    return dot;
  }));
  $('#graph-label').textContent=t('Kumuliert über 12 Monate von ','Cumulative value over 12 months from ')+euro(ys[0])+t(' bis ',' to ')+euro(ys[12]);
}
const dataKeys=['minutes','days','rate','setup','recurring'];
if(roi){
  const f=roi.elements,cta=$('#take-calc'),target=cta.href.split('#')[0],status=$('#calc-error');
  function output(){
    const bad=dataKeys.map(k=>f[k]).find(el=>!el.validity.valid);
    if(bad){
      status.textContent=$('label[for="'+bad.id+'"]').textContent+' · '+t('Bitte einen Wert von ','Please enter a value from ')+bad.min+t(' bis ',' to ')+bad.max+(bad.step==='1'?t(' als ganze Zahl eingeben.',' (whole numbers).'):t(' mit maximal zwei Nachkommastellen eingeben.',' (up to two decimals).'));
      status.hidden=false;$('.roi-mobile').hidden=true;$('#outlook').hidden=true;return;
    }
    status.hidden=true;$('.roi-mobile').hidden=false;$('#outlook').hidden=false;
    const values=Object.fromEntries(dataKeys.map(k=>[k,f[k].valueAsNumber]));
    const b=benefit(values);
    $('#hours').textContent=number(b.hours)+' h';
    $('#gross').textContent=euro(b.gross);
    $('#balance').textContent=euro(b.monthly);
    $('#annual').textContent=euro(b.annual);$('#mini-total').textContent=euro(b.annual);
    $('#annual').classList.toggle('long-number',$('#annual').textContent.length>11);
    $('#context').textContent=b.annual<-.005?t('Die Kosten übersteigen im ersten Jahr den Wert der freien Zeit.','Year-one costs exceed the time value.'):t('Bei gleichbleibendem Aufwand gewinnen Sie im Jahr ','At the same pace, you free up ')+number(b.hours*12)+t(' Stunden.',' hours a year.');
    $('#breakEven').textContent=b.payback===null?t('Nicht erreicht','Never'):b.payback===0?t('Keine Investition','No upfront cost'):b.payback<.01?t('Unter 0,01 Monaten','Under 0.01 months'):number(b.payback)+(b.payback===1?t(' Monat',' month'):t(' Monaten',' months'));
    graph(b);
    // Keep numbers in the fragment only. No identifying data is included.
    const frag='roi='+dataKeys.map(k=>values[k]).join(',');
    cta.href=target+'#'+frag;
    all('#languages a').forEach(el=>{const u=new URL(el.href);u.hash=frag;el.href=u.href;});
  }
  const supplied=location.hash.startsWith('#roi=')?location.hash.slice(5).split(','):[q.get('minutes')];
  dataKeys.forEach((key,i)=>{
    const input=f[key],slider=$('[data-slider="'+key+'"]');
    if(supplied[i]&&Number.isFinite(+supplied[i])){
      input.value=+supplied[i];if(!input.validity.valid)input.value=input.defaultValue;
    }
    function sync(){
      if(slider&&input.validity.valid){slider.value=input.value;rail(slider)}
    }
    if(slider)slider.oninput=()=>{input.value=slider.value;rail(slider);output()};
    input.oninput=()=>{sync();output()};sync();
  });
  const repaint=()=>{all('[data-slider]').forEach(s=>{s.value=f[s.dataset.slider].value;rail(s)});output()};
  roi.onsubmit=ev=>ev.preventDefault();roi.onreset=()=>requestAnimationFrame(repaint);window.addEventListener('pageshow',repaint);output();
}
const request=$('#request:not([data-agency])');
if(request){
  const fields=request.elements;
  if(q.get('from')==='salon'&&fields.topic.value==='journey'){
    fields.message.value=t('Ich habe die Salon-Demo ausprobiert. Welche Schritte von der Anfrage bis zum nächsten Besuch lassen sich für meinen Betrieb vereinfachen?','I tried the salon demo. Could we simplify the journey from first enquiry to repeat visits in my business?');
  }
  if(location.hash.startsWith('#roi=')&&fields.topic.value==='flow'){
    const nums=location.hash.slice(5).split(',').map(Number);
    if(nums.length===5&&nums.every((n,i)=>Number.isFinite(n)&&n>=0&&n<=[480,31,500,1e7,1e6][i])&&nums[1]>=1){
      fields.message.value=readable(Object.fromEntries(dataKeys.map((k,i)=>[k,nums[i]])));
      all('#languages a').forEach(el=>{const l=new URL(el.href);l.hash=location.hash;el.href=l.href});
      $('#anfrage').scrollIntoView({block:'start'});
    }
  }
}
const model=$('.device-builder');
if(model){
  const buttons=all('[data-assembly]',model);
  let manual=false;
  function assemble(n){
    if(+model.dataset.step===n)return;
    model.dataset.step=n;
    buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===n)));
  }
  buttons.forEach((btn,i)=>btn.onclick=()=>{manual=true;assemble(i)});
  if(!reduced.matches){
    let frame=0;
    const schedule=()=>{if(frame||manual)return;frame=requestAnimationFrame(()=>{
      frame=0;if(manual)return;
      const top=model.getBoundingClientRect().top/innerHeight;
      if(top>=-.5)assemble(top>.78?0:top>.57?1:2);
    })};
    window.addEventListener('scroll',schedule,{passive:true});schedule();
  }
}
})();
