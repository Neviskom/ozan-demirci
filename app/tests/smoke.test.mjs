import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import { adminAuth, exampleBooking, postBooking, startTestServer } from './helpers.mjs';

const manifestURL = new URL('../public/site-manifest.json',import.meta.url);
const outside='https://other.invalid';
function readMeta(html,name){
  const tag=[...html.matchAll(/<meta\b[^>]*>/gi)].map(x=>x[0]).find(s=>new RegExp('\\bname=["\']'+name+'["\']','i').test(s));
  return tag?.match(/\bcontent=["']([^"']*)["']/i)?.[1];
}
const entities = value => value.replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"');
function statusForRaw(base,path) {
  return new Promise((resolve,reject)=>{
    http.get(new URL(base),{path},res=>{res.resume();resolve({status:res.statusCode,location:res.headers.location})}).on('error',reject);
  });
}
test('Bütün gerçek sayfalar, özgün SEO metaları ve yerel kaynaklar erişilebilir', async t=>{
  const source=JSON.parse(await readFile(manifestURL,'utf8'));
  const manifest=Array.isArray(source)?source:source.pages;
  assert.ok(Array.isArray(manifest)&&manifest.length>=20,'Çok sayfalı site manifesti eksik');
  const paths=new Set(manifest.map(p=>p.path));
  for(const p of ['/','/youtube-studyosu/','/podcast-studyosu/','/green-screen-studyosu/','/kurumsal-video/','/ekipmanlar/','/fiyatlar/','/rezervasyon/','/studyo-turu/','/iletisim/','/gizlilik/','/blog/'])assert.ok(paths.has(p),'Gerekli sayfa yok: '+p);
  assert.ok([...paths].filter(p=>p.startsWith('/blog/')&&p!=='/blog/').length>=8);
  assert.equal(paths.size,manifest.length,'Tekrar eden route');
  const server=await startTestServer();t.after(server.stop);
  const titles=new Set(),descriptions=new Set(),htmlByPath=new Map();
  for(const page of manifest){
    const response=await fetch(server.base+page.path,{redirect:'manual'});
    assert.equal(response.status,page.path==='/404.html'?404:200,page.path);
    assert.match(response.headers.get('content-type')||'',/text\/html/,page.path);
    assert.match(response.headers.get('x-robots-tag')||'',/noindex/i,'Staging indexe kapalı olmalı');
    assert.match(response.headers.get('content-security-policy')||'',/script-src 'self'/);
    const html=await response.text();
    assert.match(html,/<html\b[^>]*lang=["']tr["']/i,page.path);
    assert.equal([...html.matchAll(/<h1\b/gi)].length,1,'Tek H1 olmalı: '+page.path);
    const title=html.match(/<title>([^<]+)<\/title>/i)?.[1];
    const description=readMeta(html,'description');
    assert.ok(title?.trim() && description?.trim(),'Meta eksik: '+page.path);
    assert.ok(!titles.has(title),'Tekrar eden title: '+page.path);
    assert.ok(!descriptions.has(description),'Tekrar eden meta description: '+page.path);
    titles.add(title);descriptions.add(description);
    assert.match(readMeta(html,'robots')||'',/noindex/i,'HTML staging indexe kapalı olmalı');
    const ids=[...html.matchAll(/\sid=["']([^"']+)["']/gi)].map(m=>m[1]);
    // Only actual element attributes match, except JSON inside scripts. Duplicate IDs still represent a likely usability bug.
    assert.equal(ids.length,new Set(ids).size,'Tekrar eden HTML kimliği: '+page.path);
    htmlByPath.set(page.path,{html,ids:new Set(ids)});
  }
  const checked=new Set();
  async function asset(url){
    if(checked.has(url.href))return;
    checked.add(url.href);
    const response=await fetch(url,{redirect:'follow'});
    assert.equal(response.status,200,'Yerel kaynak bulunamadı: '+url.pathname);
    const bytes=await response.arrayBuffer();
    assert.ok(bytes.byteLength>0,'Boş kaynak: '+url.pathname);
    if(url.pathname.endsWith('.css')){
      for(const m of new TextDecoder().decode(bytes).matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)){
        if(/^data:|^https?:|^\/\//i.test(m[1]))continue;
        const nested=new URL(m[1].trim(),url);
        if(nested.origin===server.base)await asset(nested);
      }
    }
  }
  for(const [page,{html}] of htmlByPath){
    const current=new URL(server.base+page);
    for(const [,value] of html.matchAll(/(?:\bsrc|\bhref)=["']([^"']+)["']/gi)){
      if(/^(?:data:|mailto:|tel:|javascript:|blob:)/i.test(value))continue;
      let url;try{url=new URL(entities(value),current)}catch{continue}
      if(url.origin!==server.base)continue;
      const path=url.pathname;
      if(path==='/admin'||path==='/404.html')continue;
      if(path.endsWith('/')||htmlByPath.has(path)){
        const target=htmlByPath.get(path);
        assert.ok(target,'Bozuk sayfa bağlantısı: '+page+' → '+path);
        if(url.hash.length>1)assert.ok(target.ids.has(decodeURIComponent(url.hash.slice(1))),'Bozuk sayfa içi bağlantı: '+page+' → '+path+url.hash);
      }else if(!/\.[a-z0-9]+$/i.test(path)){
        assert.ok(htmlByPath.has(path+'/'),'Bozuk bağlantı: '+page+' → '+path);
      }else{
        url.hash='';
        await asset(url);
      }
    }
  }
  assert.ok(checked.size>=8,'Yerel görsel / CSS / JS kaynağı eksik');
  const booking=htmlByPath.get('/rezervasyon/').html;
  assert.match(booking,/<form\b/i,'Rezervasyon formu eksik');
  for(const field of ['service','duration','date','time','name','email','consent']){
    assert.match(booking,new RegExp('name=["\']'+field+'["\']','i'),'Form alanı eksik: '+field);
  }
});
test('Friendly URLs, GET/HEAD, 404, kaynak gizliliği ve traversal koruması',async t=>{
  const server=await startTestServer();t.after(server.stop);
  const response=await fetch(server.base+'/podcast-studyosu?service=podcast',{redirect:'manual'});
  assert.equal(response.status,308);assert.equal(response.headers.get('location'),'/podcast-studyosu/?service=podcast');
  const index=await fetch(server.base+'/blog/index.html',{redirect:'manual'});
  assert.equal(index.status,308);assert.equal(index.headers.get('location'),'/blog/');
  const head=await fetch(server.base+'/blog/',{method:'HEAD'});
  assert.equal(head.status,200);assert.equal(await head.text(),'');assert.ok(Number(head.headers.get('content-length'))>0);
  assert.equal((await fetch(server.base+'/beklenmedik-bozuk-kaynak-qa')).status,404);
  for(const path of ['/server.mjs','/.env','/.gitignore','/public/catalog.json','/assets/','/assets/../server.mjs']){
    assert.equal((await fetch(server.base+path)).status,404,path);
  }
  for(const path of ['/../server.mjs','/%2e%2e/server.mjs','/assets/%2f..%2fserver.mjs','//malicious.invalid/','/foo/%5cbar']){
    const result=await statusForRaw(server.base,path);
    assert.ok([400,404].includes(result.status),path+' → '+result.status);
    assert.equal(result.location,undefined);
  }
  assert.equal((await fetch(server.base+'/',{method:'POST'})).status,405);
});
test('Rezervasyon doğrulama, yerel kalıcı kayıt, yönetici kimlik doğrulaması ve XSS önleme',async t=>{
  const server=await startTestServer();t.after(server.stop);
  for(const patch of [{consent:false},{date:'2000-01-01'},{service:'not-a-service'},{duration:0},{name:''},{email:'gecersiz'},{website:'spam'},{date:'2099-02-31'}]){
    assert.equal((await postBooking(server.base,exampleBooking(patch))).status,400,JSON.stringify(patch));
  }
  const content='<img src=x onerror=alert(1)>';
  const response=await postBooking(server.base,exampleBooking({notes:content}));
  assert.equal(response.status,201);
  const result=await response.json();
  assert.equal(result.ok,true);assert.match(result.reference,/^STK-[A-F0-9]+-[A-F0-9]+$/);
  const record=JSON.parse((await readFile(server.dataDir+'/requests.jsonl','utf8')).trim());
  assert.equal(record.status,'pending');assert.equal(record.notes,content);
  assert.equal(record.reference,result.reference);assert.equal(record.timezone,'Europe/Istanbul');
  assert.equal((await fetch(server.base+'/admin')).status,401);
  const admin=await fetch(server.base+'/admin',{headers:{Authorization:adminAuth}});
  assert.equal(admin.status,200);assert.equal(admin.headers.get('cache-control'),'no-store');
  assert.match(admin.headers.get('x-robots-tag')||'',/noindex/);
  const page=await admin.text();assert.match(page,/&lt;img src=x onerror=alert\(1\)&gt;/);assert.ok(!page.includes(content));
  assert.match(page,/Onay bekliyor/);
  assert.equal((await fetch(server.base+'/requests.jsonl')).status,404);
  assert.equal((await fetch(server.base+'/api/booking')).status,405);
  assert.equal((await fetch(server.base+'/api/booking',{method:'POST',headers:{'Content-Type':'application/json',Origin:outside},body:'{}'})).status,403);
  assert.equal((await fetch(server.base+'/api/booking',{method:'POST',body:'x'})).status,415);
});
test('Yönetici varsayılan parola olmadan kapalı; kötüye kullanım sınırı',async t=>{
  const server=await startTestServer({disableAdmin:true});t.after(server.stop);
  assert.equal((await fetch(server.base+'/admin',{headers:{Authorization:adminAuth}})).status,404);
  const body=JSON.stringify({notes:'x'.repeat(13*1024)});
  const oversize=await fetch(server.base+'/api/booking',{method:'POST',headers:{'Content-Type':'application/json'},body});
  assert.equal(oversize.status,413);
  for(let i=0;i<11;i++)assert.equal((await postBooking(server.base,{})).status,400);
  const limited=await postBooking(server.base,{});assert.equal(limited.status,429);assert.equal(limited.headers.get('retry-after'),'900');
});
