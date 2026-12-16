import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, cp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { root } from './helpers.mjs';

test('Yayın paketi varsayılan/eksik işletme bilgilerine karşı kapalıdır',async t=>{
  const result=spawnSync(process.execPath,['scripts/prepare-release.mjs','launch-config.example.json'],{cwd:root,encoding:'utf8'});
  assert.notEqual(result.status,0);assert.match(result.stderr,/Eksik gerçek işletme bilgisi|Yayın onayı eksik/);
  const startup=spawnSync(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,NODE_ENV:'production'},encoding:'utf8',timeout:3000});
  assert.notEqual(startup.status,0);assert.match(startup.stderr,/Production requires an approved release/);
});

test('İzole onaylı fixture: nested canonical, sitemap, robots ve gerçek işletme şeması', async t=>{
  const dir=await mkdtemp(path.join(tmpdir(),'studio-release-fixture-'));t.after(()=>rm(dir,{recursive:true,force:true}));
  for(const p of ['scripts','public/assets','public/gizlilik','public/iletisim','public/rezervasyon','public/blog/bir-yazi'])await mkdir(path.join(dir,p),{recursive:true});
  await cp(path.join(root,'scripts/prepare-release.mjs'),path.join(dir,'scripts/prepare-release.mjs'));
  for(const f of ['server.mjs','quote.mjs','package.json'])await cp(path.join(root,f),path.join(dir,f));
  const business = {domain:'https://fixture-studio.dev', brand:'Stüdyo Kartal',legalName:'Fixture Company',streetAddress:'Fixture Sokak 1',addressLocality:'Kartal',addressRegion:'İstanbul',postalCode:'34860',telephone:'+90 212 555 01 02',email:'fixture@fixture-studio.dev',privacyApproved:true,visualsReviewed:true,businessInformationVerified:true,pricingVerified:true,heroPhotoIsReal:false};
  const cat={demo:false,packages:[],addons:[],version:'fixture'};
  await writeFile(path.join(dir,'launch-config.json'),JSON.stringify(business));
  await writeFile(path.join(dir,'public/catalog.json'),JSON.stringify(cat));
  await writeFile(path.join(dir,'public/assets/a.webp'),'fixture nonimage bytes: this test only verifies output paths');
  const routes=['/','/iletisim/','/gizlilik/','/rezervasyon/','/blog/bir-yazi/'];
  const manifest=routes.map((p,i)=>({path:p,title:'Title '+i,description:'Description '+i,image:'/assets/a.webp',type:i===4?'article':'website',published:'2026-12-16'}));
  await writeFile(path.join(dir,'public/site-manifest.json'),JSON.stringify(manifest));
  for(const p of routes)await writeFile(path.join(dir,'public',p.slice(1),'index.html'),`<!doctype html><html lang="tr"><head><title>Old</title><meta name="robots" content="noindex,nofollow"><meta property="og:image" content="/assets/a.webp"><meta name="description" content="old"><link rel="canonical" href="https://old.invalid/"></head><body><h1>Fixture</h1><span data-release-field="address">Old address</span><a data-release-field="telephone" href="#">Old telephone</a><span data-release-field="email">Old email</span><p data-staging-only="true">Unapproved staging note.</p></body></html>`);
  const run=()=>spawnSync(process.execPath,['scripts/prepare-release.mjs'],{cwd:dir,encoding:'utf8'});
  const result=run();
  assert.equal(result.status,0,result.stderr);
  const rootHtml=await readFile(path.join(dir,'release/public/index.html'),'utf8');
  assert.match(rootHtml,/<link rel="canonical" href="https:\/\/fixture-studio\.dev\/">/);
  assert.equal([...rootHtml.matchAll(/rel="canonical"/g)].length,1);
  assert.match(rootHtml,/LocalBusiness/);assert.match(rootHtml,/Fixture Sokak 1/);assert.match(rootHtml,/href="tel:\+902125550102"/);
  assert.match(rootHtml,/href="mailto:fixture@fixture-studio.dev"/);assert.doesNotMatch(rootHtml,/Unapproved staging note/);
  const article=await readFile(path.join(dir,'release/public/blog/bir-yazi/index.html'),'utf8');
  assert.match(article,/https:\/\/fixture-studio\.dev\/blog\/bir-yazi\//);assert.match(article,/"@type":"Article"/);assert.match(article,/"@type":"BreadcrumbList"/);
  const privacy=await readFile(path.join(dir,'release/public/gizlilik/index.html'),'utf8');assert.match(privacy,/noindex,follow/);
  const sitemap=await readFile(path.join(dir,'release/public/sitemap.xml'),'utf8');
  assert.match(sitemap,/https:\/\/fixture-studio\.dev\/blog\/bir-yazi\//);
  assert.doesNotMatch(sitemap,/\/gizlilik\/|\/rezervasyon\//);
  assert.equal((await readFile(path.join(dir,'release/.release-approved'),'utf8')).trim(),'verified-release');
  assert.notEqual(run().status,0,'Yayın paketinin üstüne yazılmamalıdır');
});

test('29 sayfalık gerçek çıktı: yayına özel canonical, sitemap, Open Graph ve geçerli JSON-LD', async t=>{
  const dir=await mkdtemp(path.join(tmpdir(),'studio-full-release-fixture-'));t.after(()=>rm(dir,{recursive:true,force:true}));
  await mkdir(path.join(dir,'scripts'),{recursive:true});
  await cp(path.join(root,'scripts/prepare-release.mjs'),path.join(dir,'scripts/prepare-release.mjs'));
  for(const f of ['server.mjs','quote.mjs','package.json'])await cp(path.join(root,f),path.join(dir,f));
  await cp(path.join(root,'public'),path.join(dir,'public'),{recursive:true});
  const business={domain:'https://fixture-studio.dev',brand:'Stüdyo Kartal',legalName:'Fixture Company',streetAddress:'Fixture Sokak 1',addressLocality:'Kartal',addressRegion:'İstanbul',postalCode:'34860',telephone:'+90 212 555 01 02',email:'fixture@fixture-studio.dev',privacyApproved:true,visualsReviewed:true,businessInformationVerified:true,pricingVerified:true,heroPhotoIsReal:false};
  // Deliberately test-only values in an automatically discarded directory.
  await writeFile(path.join(dir,'launch-config.json'),JSON.stringify(business));
  const catalogFile=path.join(dir,'public/catalog.json');
  const catalog=JSON.parse(await readFile(catalogFile,'utf8'));catalog.demo=false;
  await writeFile(catalogFile,JSON.stringify(catalog));
  const privacy=path.join(dir,'public/gizlilik/index.html');
  let html=await readFile(privacy,'utf8');
  await writeFile(privacy,html.replace(/<main\b[^>]*>[\s\S]*?<\/main>/i,'<main><h1>Fixture privacy</h1><p>Non-production automated verification.</p></main>'));
  const result=spawnSync(process.execPath,['scripts/prepare-release.mjs'],{cwd:dir,encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  const manifest=JSON.parse(await readFile(path.join(dir,'public/site-manifest.json'),'utf8'));
  const sitemap=await readFile(path.join(dir,'release/public/sitemap.xml'),'utf8');
  const locations=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  const urls=[];
  const schemaCounts={Article:0,Service:0,LocalBusiness:0,BreadcrumbList:0};
  for(const page of manifest){
    const noindex=['/gizlilik/','/rezervasyon/','/404.html'].includes(page.path);
    const url=business.domain+page.path;
    const rel=page.path==='/404.html'?'404.html':page.path.slice(1)+'index.html';
    const output=await readFile(path.join(dir,'release/public',rel),'utf8');
    const robot=output.match(/<meta name="robots" content="([^"]+)">/)?.[1];
    assert.equal(robot,noindex?'noindex,follow':'index,follow,max-image-preview:large',page.path);
    const canonical=[...output.matchAll(/<link rel="canonical" href="([^"]+)">/g)].map(m=>m[1]);
    assert.deepEqual(canonical,page.path==='/404.html'?[]:[url]);
    if(!noindex)urls.push(url);
    assert.match(output,/<meta name="twitter:title" content="/);
    assert.match(output,/<meta property="og:image" content="https:\/\/fixture-studio\.dev\/assets\//);
    for(const schema of output.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)){
      const parsed=JSON.parse(schema[1]);
      if(Object.hasOwn(schemaCounts,parsed['@type']))schemaCounts[parsed['@type']]++;
      if(parsed['@type']==='Article')assert.equal(parsed.headline,page.headline);
      if(parsed['@type']==='Service')assert.equal(parsed.provider['@id'],business.domain+'/#business');
    }
  }
  assert.deepEqual(locations.sort(),urls.sort());
  assert.equal(schemaCounts.Article,manifest.filter(p=>p.type==='article').length);
  assert.equal(schemaCounts.Service,manifest.filter(p=>p.type==='service').length);
  assert.equal(schemaCounts.LocalBusiness,1);
  assert.equal(schemaCounts.BreadcrumbList,urls.length-1);
  assert.match(await readFile(path.join(dir,'release/public/robots.txt'),'utf8'),/Sitemap: https:\/\/fixture-studio\.dev\/sitemap\.xml/);
});
