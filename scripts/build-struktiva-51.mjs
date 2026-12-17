// Production output is built exclusively from the customer-facing release.
import fs from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const src=join(root,'struktiva-v5'),out=join(root,'dist');
const read=f=>fs.readFileSync(join(src,f),'utf8');
const links=[...read('sitemap.xml').matchAll(/<loc>https:\/\/struktiva\.de(\/[^<]*)<\/loc>/g)].map(m=>m[1]);
assert.equal(new Set(links).size,94);
const existing=fs.readFileSync(join(root,'public/sitemap.xml'),'utf8');
for(const [_,url] of existing.matchAll(/<loc>https:\/\/struktiva\.de(\/[^<]*)<\/loc>/g))assert(links.includes(url),'Legacy URL missing: '+url);
assert(read('index.html').includes('ab 490 € netto')&&read('index.html').includes('https://zerion-beyond.de/'));
assert(fs.existsSync(join(root,'api/leads.js')));
assert(!read('sales.js').includes('/api/projects'));
let pages=0;
for(const f of fs.readdirSync(src,{recursive:true})){
 assert(!/(^|\/)(preisplanung|preisentwuerfe|vertrieb|price-lab|sales|catalog\.js|pricing\.js)(\/|$)/.test(f));
 if(!f.endsWith('.html'))continue;
 pages++;
 const s=read(f);
 assert(!/<!--internal-->|chatgpt\.site|\/preisplanung\/|\/vertrieb\/|\/price-lab\/|\/sales\/|noindex, nofollow/i.test(s),'Non-public material in '+f);
 if(f!=='demo/vyra-one/index.html'){
   assert(!s.includes('noindex')&&s.includes('rel="canonical"'),'Metadata '+f);
   const canonical='/'+f.replace(/\/?index\.html$/,'');
   assert(links.includes(canonical),canonical);
 }
 for(const [_,value] of s.matchAll(/\b(?:href|src|data-src|data-asset)="(\/[^"]*)"/g)){
  const path=value.split(/[?#]/)[0];
  assert(fs.existsSync(join(src,path)),'Missing '+path+' in '+f);
 }
}
assert.equal(pages,95);
fs.rmSync(out,{force:true,recursive:true});
fs.cpSync(src,out,{recursive:true});
// Preserve existing verification files and bookmarks for site icons.
const pub=join(root,'public');
for(const name of fs.readdirSync(pub)){
 if(/^(?:google[a-f0-9]+\.html|BingSiteAuth\.xml|pinterest-[a-zA-Z0-9-]+\.html|(?:favicon|apple-touch-icon)(?:-\d+x\d+)?\.(?:png|ico)|ads\.txt|struktiva-social-preview\.jpg)$/.test(name)&&!fs.existsSync(join(out,name)))fs.copyFileSync(join(pub,name),join(out,name));
}
console.log('STRUKTIVA 5.1 public build OK. 94 canonical pages + VYRA, legacy routes and public assets checked.');
