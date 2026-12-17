/* Portable one-page A4 proposal. WinAnsi text and vector logo. */
(function(host){
'use strict';
const codes={'€':128,'‚':130,'ƒ':131,'„':132,'…':133,'†':134,'‡':135,'ˆ':136,'‰':137,'Š':138,'‹':139,'Œ':140,'Ž':142,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'˜':152,'™':153,'š':154,'›':155,'œ':156,'ž':158,'Ÿ':159};
const safe=v=>Array.from(String(v).normalize('NFC').replace(/\s+/g,' ')).map(c=>{
  const code=codes[c]||c.codePointAt(0);
  return code<32||code>255?'?':code>126?'\\'+code.toString(8).padStart(3,'0'):'()\\'.includes(c)?'\\'+c:c;
}).join('');
const hex=(c)=>c.match(/../g).map(s=>(parseInt(s,16)/255).toFixed(3)).join(' ');
function proposal(model,recipient='',en=false,date=new Date()){
  const t=(de,eg)=>en?eg:de;
  const ink='091930',blue='154DFF',body='40536F',line='D7E4F6',soft='EDF5FF',white='FFFFFF';
  let stream='',extra='';
  const op=s=>{stream+=s+'\n'};
  function tx(x,y,sz,s,bold=false,c=ink,max=510){
    const length=[...s].reduce((r,i)=>r+('ijf.lt1 /,()'.includes(i)?.295:'MWm%w@'.includes(i)?.88:/[A-ZÄÖÜ]/.test(i)?.70:.556),0);
    const fit=Math.min(sz,max/(length*(bold?1.04:1)));
    op('BT /'+(bold?'B':'R')+' '+fit.toFixed(2)+' Tf '+hex(c)+' rg '+x+' '+(842-y)+' Td ('+safe(s)+') Tj ET');
  }
  const rect=(x,y,w,h,c)=>op(hex(c)+' rg '+x+' '+(842-y-h)+' '+w+' '+h+' re f');
  const rule=(y)=>rect(40,y,515,.7,line);
  const who=recipient.trim().slice(0,58)||t('Ihre persönliche Auswahl','Your personal selection');
  const dateString=date.toLocaleDateString(en?'en-GB':'de-DE',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Europe/Berlin'});
  rect(0,0,595,5,blue);
  op('q 0.75 0 0 -0.75 40 807 cm');
  op(hex('1658FF')+' rg 12 2 m 40 2 l 33 11 l 12 11 l 9 15 l 31 24 l 33 30 l 25 40 l 0 40 l 7 31 l 23 31 l 25.6 27.7 l 4 18 l 2 14 l h f');
  op(hex('0832D1')+' rg 2 14 m 12 11 l 9 15 l 31 24 l 25.6 27.7 l 4 18 l h f 33 30 m 23 31 l 25.6 27.7 l 31 24 l h f');
  op(hex('3BA5FF')+' rg 2 14 m 12 2 l 40 2 l 12 11 l h f Q');
  tx(80,58,18,'STRUKTIVA',true);tx(390,45,9,t('DIGITALE UNTERNEHMENSBERATUNG','DIGITAL CONSULTING'),true,blue,165);
  tx(390,61,10,'Calw   /   '+dateString,false,body);
  rule(86);
  tx(40,117,10,t('PROJEKTPLANUNG    /    UNVERBINDLICH','PROJECT PLANNING    /    NON-BINDING'),true,blue);
  tx(40,158,32,t('Ihr Angebotsentwurf','Your project proposal'),true);
  if([...who].some(c=>c.codePointAt(0)>255&&!codes[c])&&host.document){
    // Preserve names in other scripts as an isolated high-resolution text line.
    const canvas=host.document.createElement('canvas');canvas.width=2060;canvas.height=96;
    const c=canvas.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,2060,96);c.fillStyle='#091930';
    c.font='bold 54px Inter, Arial, sans-serif';c.fillText(who,0,68,2055);
    const bytes=atob(canvas.toDataURL('image/jpeg',.98).split(',')[1]);
    extra='<< /Type /XObject /Subtype /Image /Width 2060 /Height 96 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n'+bytes+'\nendstream';
    op('q 515 0 0 24 40 648 cm /Name Do Q');
  }else tx(40,187,13.5,who,true);
  tx(40,207,11,model.subject,false,body);
  rect(40,228,252,89,soft);rect(303,228,252,89,ink);
  tx(56,254,10,t('EINMALIG NETTO','ONE-TIME NET'),true,body);
  tx(319,254,10,t('MONATLICH NETTO','MONTHLY NET'),true,'C7D9F9');
  tx(56,294,26,model.once,true,blue,216);tx(319,294,26,model.monthly,true,white,216);
  tx(40,352,15,t('Ausgewählte Leistungen','Selected services'),true);
  rule(366);
  model.lines.forEach(([a,b],i)=>{
    const y=386+26*i;
    tx(40,y,11.5,a,false,ink,335);tx(397,y,11.5,b,true,blue,155);rule(y+7);
  });
  const feats=(model.features||[]).join('   /   ');
  if(feats)tx(40,464,10.5,feats,false,body);
  if(model.notes)tx(40,481,10,model.notes,true,blue);
  if(model.saving){
    tx(40,502,10,model.saving,true,blue);
    tx(40,517,9,t('Annahme vor Kosten. Der Zeitwert ist kein garantierter Ertrag.','Illustration before costs. The value of time is not guaranteed income.'),false,body);
  }else if(!model.notes){
    tx(40,504,10,t('Die endgültige Kalkulation folgt nach einem persönlichen Gespräch.','We confirm final pricing after discussing your needs.'),false,body);
  }
  tx(40,549,15,t('So geht es weiter','Next steps'),true);
  const phases=model.review?[
    [t('Bestandsaufnahme','Review'),t('Sie zeigen uns Ihre Website und Ihre wichtigsten Kontaktwege.','Show us your site and how customers get in touch.')],
    [t('Digital-Check','Digital Check'),t('Wir prüfen die Kontaktwege und die lokale Auffindbarkeit.','We check contact paths and local visibility.')],
    [t('Empfehlung','Advice'),t('Sie entscheiden, welche Maßnahmen Sie anfragen möchten.','Choose which measures you want to discuss.')]]:[
    [t('Abstimmung','Discovery'),t('Ziele, vorhandene Inhalte und technische Voraussetzungen klären.','Review goals, existing content and technical requirements.')],
    [t('Angebot & Freigabe','Scope & approval'),t('Leistungen, Preis und Zeitplan vor der Beauftragung festlegen.','Confirm deliverables, price and timeline before commissioning.')],
    [t('Umsetzung & Test','Delivery & testing'),t('Nach Auftrag umsetzen, gemeinsam testen und übergeben.','Build after approval, test together and hand over.')]];
  phases.forEach(([a,b],i)=>{
    const y=576+i*26;
    tx(40,y,10,'0'+(i+1),true,blue);tx(66,y,10.5,a,true,ink,115);tx(190,y,10.5,b,false,body,364);
  });
  rule(650);
  tx(40,671,9.5,t('Alle Beträge sind unverbindliche Nettowerte zzgl. Umsatzsteuer, sofern sie anfällt.','Non-binding estimates excluding VAT where applicable.'),false,body);
  tx(40,687,9.5,t('Hosting, Lizenzen und Sonderfunktionen nach Absprache. Dieser Entwurf löst keinen Auftrag aus.','Hosting, licences and custom work are quoted separately. This proposal is not an order.'),false,body);
  rect(40,713,515,90,soft);
  tx(56,739,9,t('IHR ANSPRECHPARTNER','YOUR CONTACT'),true,blue);
  tx(56,764,16,'Sven Matzke',true);tx(56,784,10,'STRUKTIVA   /   Calw',false,body);
  tx(310,742,11,'+49 7051 8162292',true);tx(310,763,11,'struktiva.info@gmail.com',false,ink);
  tx(310,784,11,'struktiva.de',true,blue);
  tx(40,825,8,'STRUKTIVA     /     '+dateString,false,body);tx(526,825,8,'1  /  1',true,body);
  const link=(y,url)=>'<< /Type /Annot /Subtype /Link /Rect [307 '+(842-y-3)+' 490 '+(842-y+12)+'] /Border [0 0 0] /A << /S /URI /URI ('+safe(url)+') >> >>';
  const objs=['<< /Type /Catalog /Pages 2 0 R /Lang ('+(en?'en-GB':'de-DE')+') >>','<< /Type /Pages /Count 1 /Kids [3 0 R] >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Annots [7 0 R 8 0 R 9 0 R] /Resources << /Font << /R 4 0 R /B 5 0 R >> '+(extra?'/XObject << /Name 10 0 R >> ':'')+'>> /Contents 6 0 R >>',
    ...['Helvetica','Helvetica-Bold'].map(k=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+k+' /Encoding /WinAnsiEncoding >>'),
    '<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream',link(742,'tel:+4970518162292'),link(763,'mailto:struktiva.info@gmail.com'),link(784,'https://struktiva.de/')];
  if(extra)objs.push(extra);
  let file='%PDF-1.4\n%\xE2\xE3\xCF\xD3\n',offsets=[];
  objs.forEach((s,i)=>{offsets.push(file.length);file+=(i+1)+' 0 obj\n'+s+'\nendobj\n'});
  const start=file.length;
  file+='xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n'+offsets.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+(objs.length+1)+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n';
  return Uint8Array.from(file,c=>c.charCodeAt(0));
}
host.struktivaPDF=proposal;
})(globalThis);
