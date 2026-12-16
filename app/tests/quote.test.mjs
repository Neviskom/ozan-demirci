import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {adminAuth,exampleBooking,postBooking,startTestServer} from './helpers.mjs';
import {calculateQuote} from '../quote.mjs';
const catalog=JSON.parse(await readFile(new URL('../public/catalog.json',import.meta.url)));
test('Katalog fiyatı, saatlik ve seanslık ek hizmetleri doğru hesaplar',()=>{
  const q=calculateQuote(catalog,{packageId:'creator',duration:3,addons:[{id:'extra-camera',quantity:1},{id:'teleprompter',quantity:1},{id:'short-clips',quantity:2}]});
  assert.equal(q.base,6600);assert.equal(q.extras,3250);assert.equal(q.total,9850);
  assert.throws(()=>calculateQuote(catalog,{packageId:'full',duration:5,addons:[{id:'operator',quantity:1}]}));
  assert.throws(()=>calculateQuote(catalog,{packageId:'creator',duration:3,addons:[{id:'extra-camera',quantity:2}]}));
  assert.throws(()=>calculateQuote(catalog,{packageId:'studio',duration:1,addons:[{id:'extra-camera',quantity:1},{id:'extra-camera',quantity:1}]}));
  assert.throws(()=>calculateQuote(catalog,{packageId:'studio',duration:1,addons:[{id:'extra-mic',quantity:1.5}]}));
  assert.throws(()=>calculateQuote(catalog,{packageId:'studio',duration:1,addons:[],catalogVersion:'outdated'}));
});
test('API toplamı sunucuda hesaplar, seçimleri yönetim ekranında gösterir',async t=>{
  const server=await startTestServer();t.after(server.stop);
  const data=exampleBooking({packageId:'creator',addons:[{id:'extra-camera',quantity:1},{id:'teleprompter',quantity:1}],catalogVersion:catalog.version,estimate:1});
  const valid=await postBooking(server.base,data);
  assert.equal(valid.status,201);
  const body=await valid.json();assert.equal(body.quote.total,9050);assert.equal(body.quote.addons.length,2);
  const stored=await readFile(server.dataDir+'/requests.jsonl','utf8');
  assert.equal(JSON.parse(stored.trim()).quote.total,9050);
  const html=await (await fetch(server.base+'/admin',{headers:{Authorization:adminAuth}})).text();
  assert.match(html,/Yarım Gün/);assert.match(html,/Ek 4K kamera/);
  for(const patch of [{packageId:'unknown'},{packageId:'full',addons:[{id:'operator',quantity:1}]},{addons:[{id:'extra-camera',quantity:9}]},{addons:[{id:'not-real',quantity:1}]},{addons:'bad'},{catalogVersion:'stale'}]){
    const r=await postBooking(server.base,exampleBooking(patch));assert.equal(r.status,400);
  }
});
