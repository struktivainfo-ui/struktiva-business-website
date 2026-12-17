import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateLeadInput,createLeadHandler} from '../api/leads.js';
import {allowedAddress,check} from '../struktiva-check.mjs';
const body={name:'Testbetrieb',email:'demo@example.invalid',company:'',phone:'',preferredContact:'E-Mail',contactTrap:'',leadType:'contact',message:'Website START\nIch interessiere mich für Website START für 490 € netto.',interest:'Website / Landingpage',projectStart:'Noch offen',budgetRange:'Noch offen',privacyConsent:true};
test('Website START works with optional fields left empty, using a test mailer only',async()=>{
 process.env.SMTP_FROM='test@example.invalid';
 process.env.LEAD_RECEIVER_EMAIL='office@example.invalid';
 delete process.env.LEAD_WEBHOOK_URL;
 const sent=[];
 const handler=createLeadHandler({createMailer:()=>({emails:{send:async m=>{sent.push(m);return {id:'local'}}}}),fetchImpl:async()=>{throw Error('Network disabled')}});
 const res={setHeader(){},end(s){this.body=JSON.parse(s)}};
 await handler({method:'POST',headers:{},socket:{remoteAddress:'127.0.0.1'},body},res);
 assert.equal(res.statusCode,200);assert(res.body.ok);assert.equal(sent.length,2);
 assert.match(sent[0].html,/490 € netto/);
 assert.equal(validateLeadInput({...body,privacyConsent:false}).ok,false);
});
test('Both languages match the API budget, timing, contact and industry options',()=>{
 for(const route of ['kontakt','en/contact']){
  const page=readFileSync('struktiva-v5/'+route+'/index.html','utf8');
  const opt=n=>[...page.split('name="'+n+'"')[1].split('</select>')[0].matchAll(/<option value="([^"]+)"/g)].map(m=>m[1].replace(/&amp;/g,'&'));
  assert.equal(opt('budget').length,5);
  for(const budgetRange of opt('budget'))for(const projectStart of opt('timing'))for(const preferredContact of opt('reply')){
    const valid=validateLeadInput({...body,phone:'07051 12345',budgetRange,projectStart,preferredContact});
    assert(valid.ok,valid.error);
  }
  for(const industry of opt('industry')){
    const valid=validateLeadInput({...body,company:'Testbetrieb',leadType:'digital_check',industry,privacyAccepted:true,submissionId:'TEST-7654321098',primaryChallenge:body.message});
    assert(valid.ok,valid.error);
  }
 }
});
test('Public review requires a valid homepage, consent and same-origin requests',async()=>{
 const req={method:'POST',headers:{origin:'https://struktiva.de',host:'struktiva.de','content-type':'application/json'},body:{site:'struktiva.de',approved:true}};
 const res={status(n){this.code=n;return this},json(o){this.data=o},setHeader(){}};
 const fail=async()=>{throw Error('Unexpected network request')};
 await check({...req,body:{...req.body,approved:false}},res,'overview',fail);assert.equal(res.code,400);
 await check({...req,headers:{...req.headers,origin:'https://example.invalid'}},res,'mobile',fail);assert.equal(res.code,403);
 assert(!allowedAddress('127.0.0.1'));assert(!allowedAddress('192.168.10.1'));assert(!allowedAddress('::1'));
 await check(req,res,'overview',async()=>new Response(readFileSync('struktiva-v5/index.html'),{headers:{'content-type':'text/html'}}));
 assert.equal(res.code,200);assert.equal(res.data.result.h1,1);assert.equal(res.data.result.withoutAlt,0);
});
test('Old campaign anchors and both customer cases are available',()=>{
 const read=p=>readFileSync('struktiva-v5/'+p+'/index.html','utf8');
 assert(read('digital-check').includes('id="digital-check-anfrage"'));
 assert(read('kontakt').includes('id="lead-contact-form"'));
 assert(read('praxisbeispiele/zerion-beyond').includes('https://zerion-beyond.de/'));
 assert(read('praxisbeispiele/salon-karola').includes('https://salonkarola.de/'));
});
