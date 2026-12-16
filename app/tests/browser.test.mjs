import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { startTestServer, futureDate } from './helpers.mjs';

const require=createRequire(import.meta.url);
let chromium;
try{({chromium}=require('playwright'))}catch{}
const manual=process.env.CHROMIUM_PATH;
const bundled=chromium?.executablePath();
const system='/usr/lib/chromium/chromium';
const executable=manual || (existsSync(system)?system:bundled&&existsSync(bundled)?bundled:null);
const usable=executable && existsSync(executable) && spawnSync(executable,['--version'],{encoding:'utf8',timeout:5000}).status===0;
const skip=!chromium ? 'Playwright kurulu değil.' : !usable ? 'Gerçek Chromium ikilisi bulunmuyor; görsel/tarayıcı testi yapılmadı.' : false;

test('Tarayıcı: masaüstü ve mobil, ekipman seçimi, canlı fiyat ve gerçek rezervasyon talebi', {skip}, async t=>{
  const server=await startTestServer(); t.after(server.stop);
  const browser=await chromium.launch({headless:true,executablePath:executable,args:['--no-sandbox','--disable-dev-shm-usage']});
  t.after(()=>browser.close());
  const routes=['/','/studyo-turu/','/youtube-studyosu/','/podcast-studyosu/','/ekipmanlar/','/fiyatlar/','/rezervasyon/','/blog/','/iletisim/'];
  for (const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:750}]){
    const page=await browser.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500,reducedMotion:'reduce'});
    t.after(()=>page.close());
    const errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    for(const path of routes){
      const response=await page.goto(server.base+path,{waitUntil:'networkidle'});
      assert.equal(response.status(),200,path);
      await page.locator('h1').first().waitFor({state:'visible'});
      const metrics=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
      assert.ok(metrics.scroll<=metrics.viewport+1,'Yatay taşma: '+path+' @ '+viewport.width+' ölçülen '+JSON.stringify(metrics));
      const broken=await page.locator('img').evaluateAll(images=>images.filter(img=>img.complete&&!img.naturalWidth).map(img=>img.getAttribute('src')));
      assert.deepEqual(broken,[],'Bozuk görsel: '+path);
    }
    assert.deepEqual(errors,[],'JavaScript hataları');
    if(viewport.width===1440){
      await page.goto(server.base+'/fiyatlar/',{waitUntil:'networkidle'});
      await page.locator('#bk-package-select').selectOption('creator');
      await page.locator('#bk-duration-select').selectOption('3');
      const addon=page.locator('[data-addon-qty="extra-camera"]');
      const tag=await addon.evaluate(el=>el.tagName.toLowerCase());
      if(tag==='select')await addon.selectOption('1');
      else await addon.fill('1');
      await page.waitForFunction(()=>document.querySelector('#bk-total')?.textContent?.replace(/[^\d]/g,'').includes('8400'));
      await page.goto(server.base+'/rezervasyon/?service=podcast',{waitUntil:'networkidle'});
      await page.locator('#bk-reservation-form').waitFor({state:'visible'});
      const form=page.locator('#bk-reservation-form');
      await form.locator('[name="date"]').fill(futureDate());
      const time=form.locator('[name="time"]');
      if(await time.evaluate(e=>e.tagName.toLowerCase())==='select')await time.selectOption('13:00');else await time.fill('13:00');
      await form.locator('[name="name"]').fill('Otomatik QA');
      await form.locator('[name="email"]').fill('qa@example.invalid');
      await form.locator('[name="consent"]').check();
      const responsePromise=page.waitForResponse(r=>r.url().endsWith('/api/booking'));
      await page.locator('#bk-submit').click();
      const response=await responsePromise;
      assert.equal(response.status(),201);
      await page.locator('#bk-booking-result').waitFor({state:'visible'});
      assert.match(await page.locator('#bk-reference').textContent(),/STK-/);
      assert.deepEqual(errors,[]);
      // GitHub Pages cannot run the Node API: a static visitor must not receive a fake success or send PII.
      await page.route('**/api/health',r=>r.fulfill({status:404,body:'No backend'}));
      await page.goto(server.base+'/rezervasyon/',{waitUntil:'networkidle'});
      assert.equal(await page.locator('#bk-reservation-form [name="email"]').isVisible(),false,'Statik modda kişisel bilgi alınmamalı');
    }
    await page.close();
  }
});
