// Public Digital Check. Use pinned global IPv4 addresses for a single HTTPS
// homepage. Redirects are inspected separately and no caller headers are relayed.
import {BlockList,isIPv4} from 'node:net';
import {resolve4} from 'node:dns/promises';
import {get} from 'node:https';
import {Readable} from 'node:stream';
import {createHash} from 'node:crypto';
const excluded=new BlockList();
for(const [network,bits] of [
 ['0.0.0.0',8],['10.0.0.0',8],['100.64.0.0',10],['127.0.0.0',8],['169.254.0.0',16],
 ['172.16.0.0',12],['192.0.0.0',24],['192.0.2.0',24],['192.88.99.0',24],['192.168.0.0',16],
 ['198.18.0.0',15],['198.51.100.0',24],['203.0.113.0',24],['224.0.0.0',4],['240.0.0.0',4]
])excluded.addSubnet(network,bits);
export const allowedAddress=ip=>isIPv4(ip)&&!excluded.check(ip);
async function requestPublic(url,options){
 const u=new URL(url);
 if(u.hostname==='www.googleapis.com'&&u.pathname==='/pagespeedonline/v5/runPagespeed'&&u.protocol==='https:')return fetch(url,options);
 if(publicHomepage(url)!==u.href)throw Error('Homepage only');
 const addresses=await Promise.race([resolve4(u.hostname),new Promise((_,fail)=>setTimeout(()=>fail(Error('Timeout')),3200).unref())]);
 if(!addresses.length||!addresses.every(allowedAddress))throw Error('Not a public web host');
 return new Promise((resolve,reject)=>{
  const req=get(u,{agent:false,family:4,signal:options.signal,headers:{Accept:'text/html','Accept-Encoding':'identity'},
    lookup:(_hostname,opt,callback)=>opt.all?callback(null,[{address:addresses[0],family:4}]):callback(null,addresses[0],4)},r=>{
   const type=r.headers['content-type']||'';
   const headers={'content-type':type,location:r.headers.location||''};
   if(r.statusCode!==200 || !/text\/html|application\/xhtml/i.test(type)||Number(r.headers['content-length']||0)>1500000){
     r.destroy();resolve(new Response(null,{status:r.statusCode||502,headers}));return;
   }
   resolve(new Response(Readable.toWeb(r),{status:200,headers}));
  });
  req.on('error',reject);
 });
}
const bucket=new Map();
function limit(req,kind){
 const now=Date.now(),key=kind+createHash('sha256').update(String(req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown')).digest('hex');
 for(const [id,value] of bucket)if(value.until<now)bucket.delete(id);
 if(!bucket.has(key)){
   if(bucket.size>=4000)return false;
   bucket.set(key,{n:0,until:now+60000});
 }
 return ++bucket.get(key).n<=5;
}

function publicHomepage(raw){
  if(typeof raw!=='string'||raw.length>320)return null;
  try{
    const u=new URL(/^https?:\/\//i.test(raw.trim())?raw.trim():'https://'+raw.trim());
    const h=u.hostname;
    if(!['https:','http:'].includes(u.protocol)||u.username||u.password||u.port||!/^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(h))return null;
    if(/(^|\.)(internal|invalid|lan|home|local|localhost|test|arpa|example|onion|intranet|corp|localdomain|private|nip\.io|sslip\.io|workers\.dev|chatgpt\.site)$/.test(h))return null;
    return 'https://'+h+'/';
  }catch{return null;}
}
async function bounded(body,max){
  const reader=body.getReader(),decoder=new TextDecoder();
  let n=0,s='';
  try{
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      n+=value.length;
      if(n>max)throw Error('limit');
      s+=decoder.decode(value,{stream:true});
    }
    return s+decoder.decode();
  }finally{reader.cancel().catch(()=>{});}
}
function parsePage(html){
  const page=html.replace(/<!--[\s\S]*?-->|<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ');
  const tags=type=>page.match(new RegExp('<'+type+'\\b[^>]{0,4096}>','gi'))||[];
  const att=(s,k)=>{
    const m=s.match(new RegExp('\\s'+k+'\\s*=\\s*(?:"([^"]*)"|\\x27([^\\x27]*)\\x27|([^\\s>]+))','i'));
    return m?(m[1]??m[2]??m[3]).trim():'';
  };
  const meta=k=>att(tags('meta').find(v=>att(v,'name').toLowerCase()===k)||'','content');
  const pics=tags('img');
  return {
    title:!!page.match(/<title\b[^>]*>\s*[^<\s][^<]*<\/title\s*>/i),
    description:!!meta('description'),h1:tags('h1').length,lang:!!att(tags('html')[0]||'','lang'),
    viewport:/width\s*=\s*device-width/i.test(meta('viewport')),
    images:pics.length,withoutAlt:pics.filter(i=>!/\salt\s*=/i.test(i)).length,
    contact:tags('a').some(a=>/^(tel:|mailto:|https:\/\/wa\.me\/)|kontakt|contact/i.test(att(a,'href')))
  };
}
// One public HTTPS homepage only, no headers forwarded, cookies, ports or custom paths.
// Outbound fetch runs on the hosted Worker. Local preview never follows a visitor-provided URL.
async function overview(home,send){
  const start=Date.now();
  let link=home;
  for(let i=0;i<2;i++){
    const r=await send(link,{headers:{Accept:'text/html'},signal:AbortSignal.timeout(7200),redirect:'manual'});
    if([301,302,307,308].includes(r.status)&&!i){
      const next=new URL(r.headers.get('Location')||'',link);
      if(next.hostname.replace(/^www\./,'')!==new URL(home).hostname.replace(/^www\./,'')||next.protocol!=='https:'||!publicHomepage(next.href)||next.pathname!=='/')return null;
      link=publicHomepage(next.href);continue;
    }
    const responseMs=Math.max(0,Date.now()-start);
    if(!r.ok||!r.body||!/(text\/html|application\/xhtml)/i.test(r.headers.get('content-type')||''))return null;
    const source=await bounded(r.body,1500000);
    if(!/<html[\s>]|<head[\s>]/i.test(source))return null;
    return {responseMs,...parsePage(source)};
  }
  return null;
}
async function speed(home,send){
  const q=new URLSearchParams({url:home,strategy:'mobile',locale:'de'});
  q.append('category','performance');q.append('category','seo');
  const r=await send('https://www.googleapis.com/pagespeedonline/v5/runPagespeed?'+q,{signal:AbortSignal.timeout(42000),redirect:'error'});
  if(!r.ok)return null;
  const lh=(await r.json()).lighthouseResult;
  if(!lh||lh.runtimeError)return null;
  const score=id=>typeof lh.categories?.[id]?.score==='number'?Math.round(lh.categories[id].score*100):null;
  const val=id=>Number.isFinite(lh.audits?.[id]?.numericValue)?Math.round(lh.audits[id].numericValue):null;
  const checks={};
  for(const name of ['document-title','meta-description','image-alt','viewport','is-crawlable','link-text']){
    const v=lh.audits?.[name]?.score;
    if(typeof v==='number')checks[name]=v===1;
  }
  if(score('performance')===null)return null;
  return {performance:score('performance'),seo:score('seo'),fcp:val('first-contentful-paint'),lcp:val('largest-contentful-paint'),checks};
}

export async function check(req,res,kind,send=requestPublic){
  const done=(code,value)=>res.status(code).json(value);
  res.setHeader('Cache-Control','no-store');
  const headers=req.headers;
  if(req.method!=='POST'||!headers.host||headers.origin!=='https://'+headers.host||!headers['content-type']?.startsWith('application/json'))return done(403,{ok:false,error:'origin'});
  if(Number(headers['content-length']||0)>2048)return done(413,{ok:false,error:'size'});
  if(!['overview','mobile'].includes(kind))return done(400,{ok:false,error:'kind'});
  let input=req.body;
  if(typeof input==='string'){
    try{input=JSON.parse(input)}catch{return done(400,{ok:false,error:'invalid'})}
  }
  const home=publicHomepage(input?.site);
  if(!home||input.approved!==true)return done(400,{ok:false,error:'url'});
  if(!limit(req,kind))return done(429,{ok:false,error:'rate'});
  try{
    const result=await (kind==='overview'?overview:speed)(home,send);
    if(result)return done(200,{ok:true,result});
  }catch{}
  return done(503,{ok:false,error:'unavailable'});
}
