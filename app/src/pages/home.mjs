import { readFileSync } from 'node:fs';
const catalog = JSON.parse(readFileSync(new URL('../../public/catalog.json', import.meta.url), 'utf8'));
const formatTry = amount => new Intl.NumberFormat('tr-TR', {maximumFractionDigits:0}).format(amount);
const views = [
  {name:'YouTube seti', file:'premium-home-hero', alt:'Mavi ışıklı çekim stüdyosu, kameralar, yayın masası ve profesyonel aydınlatma'},
  {name:'Podcast masası', file:'studio-podcast', alt:'Ahşap masalı podcast seti, mikrofon kolları ve konuk koltukları'},
  {name:'Green Screen', file:'studio-green', alt:'Yeşil fon ve kamera sistemleriyle kurulan çekim alanı'},
  {name:'Hazırlık alanı', file:'studio-makeup', alt:'Aydınlatmalı aynalar ve çekim öncesi hazırlık istasyonları'},
  {name:'Dinlenme alanı', file:'studio-lounge', alt:'Konukların hazırlanabileceği sıcak ışıklı dinlenme alanı'},
];
const studios = [
  {name:'YouTube stüdyosu',slug:'/youtube-studyosu/',img:'studio-blue',desc:'Program, röportaj, eğitim ve içerik çekimlerini tek bir prodüksiyon düzeninde planla.',label:'Video çekimleri'},
  {name:'Podcast stüdyosu',slug:'/podcast-studyosu/',img:'studio-podcast',desc:'Sohbet formatından çok konuklu yayınlara; temiz ses ve doğal bir set atmosferi.',label:'Ses ve video'},
  {name:'Green Screen stüdyosu',slug:'/green-screen-studyosu/',img:'studio-green',desc:'Arka planı özgürce şekillendirebileceğin, ışığı kontrol edilebilir profesyonel çekim alanı.',label:'Yaratıcı prodüksiyon'},
];
const gear = [
  {id:'camera',name:'Sinema kameraları',img:'equip-blue-camera',desc:'Çok açılı çekim seçenekleri',alt:'Tripoda monte profesyonel sinema kamerası'},
  {id:'audio',name:'Podcast mikrofonları',img:'equip-blue-audio',desc:'Konuşmaya odaklanan ses',alt:'Podcast mikrofonu ve monitör kulaklığı'},
  {id:'lighting',name:'Stüdyo ışıkları',img:'equip-blue-light',desc:'Kontrollü, sinematik ışık',alt:'Izgaralı stüdyo softbox aydınlatması'},
  {id:'acoustic',name:'Akustik altyapı',img:'equip-blue-acoustic',desc:'Daha kontrollü kayıt ortamı',alt:'Ses kontrolü için mavi ışıklı akustik paneller'},
];
const planSummaries = {
  studio:{name:'Saatlik',desc:'Hızlı çekim, kısa içerikler ve bireysel kayıt için.',include:'Tek kameralı başlangıç düzeni'},
  creator:{name:'Yarım gün',desc:'Seri içerikler, söyleşiler ve konuklu programlar için.',include:'Çok kameralı çekim düzeni'},
  full:{name:'Tam gün',desc:'Birden fazla bölüm ve uzun soluklu prodüksiyonlar için.',include:'Teknik ekip ve tam kurulum'},
};
const plans = catalog.packages.map(plan=>({
  name:planSummaries[plan.id]?.name || plan.name,
  duration:plan.duration+' saat',
  price:formatTry(plan.duration*plan.hourlyRate),
  desc:planSummaries[plan.id]?.desc || plan.description,
  include:plan.includes[0] || '',
  id:plan.id,
  slug:'/fiyatlar/?package='+encodeURIComponent(plan.id)+'#teklif',
}));
const body = `
<section class="home-hero" aria-label="Stüdyo Kartal, kiralık çekim stüdyosu" data-home-carousel>
  <div class="home-hero-media" aria-hidden="true">
  ${views.map((v,i)=>`<img class="home-hero-frame${!i?' is-active':''}" data-home-frame="${i}" src="/assets/${v.file}.webp" alt="" width="${!i?2098:1600}" height="${!i?749:900}" ${!i?'fetchpriority="high" loading="eager"':'loading="lazy"'} decoding="async">`).join('')}
  </div>
  <div class="home-hero-shade"></div>
  <div class="shell home-hero-inner">
    <div class="home-hero-copy">
      <p class="home-location"><span></span>KARTAL, İSTANBUL <span class="home-location-divider"></span> PROFESYONEL ÇEKİM STÜDYOSU</p>
      <h1>Fikrin hazırsa,<br>kadraj da <em>hazır.</em></h1>
      <p class="home-hero-description">YouTube, podcast ve yaratıcı prodüksiyonlar için profesyonel bir çekim alanı. Sen hikâyene odaklan; sahneyi birlikte hazırlayalım.</p>
      <div class="home-hero-actions">
        <a class="home-primary" href="/rezervasyon/">Çekimini planla <span aria-hidden="true">↗</span></a>
        <a class="home-tour-link" href="/studyo-turu/"><span class="home-tour-orbit" aria-hidden="true">360°</span> Stüdyo turu</a>
      </div>
    </div>
  </div>
  <div class="home-hero-caption"><span class="home-dot"></span><span data-home-view-label aria-live="polite">YouTube seti</span><span class="home-caption-divider"></span><small>Konsept görseli</small></div>
</section>
<div class="home-thumb-area">
  <div class="shell home-thumb-row">
    <button type="button" class="home-gallery-control" data-home-step="-1" aria-label="Önceki stüdyo görünümü">‹</button>
    <div class="home-thumb-track" aria-label="Stüdyo görünümleri">${views.map((v,i)=>`<button type="button" class="home-thumb${!i?' is-active':''}" data-home-thumb="${i}" data-home-label="${v.name}" aria-label="${v.name} görünümünü seç" aria-pressed="${!i?'true':'false'}"><img src="/assets/${v.file}-thumb.webp" width="400" height="197" alt="${v.alt}"><span>${v.name}</span></button>`).join('')}</div>
    <div class="home-gallery-buttons"><button type="button" class="home-gallery-control" data-home-step="1" aria-label="Sonraki stüdyo görünümü">›</button><button type="button" class="home-gallery-pause" data-home-pause aria-label="Otomatik geçişi duraklat">Ⅱ</button></div>
  </div>
  <div class="shell home-booking-bar">
    <div class="home-booking-bar-title">
      <strong>Bir sonraki çekimin burada.</strong><span>Süreyi, seti ve ekipmanı sen belirle.</span>
    </div>
    <ul aria-label="Çekim seçenekleri"><li>Çoklu kamera</li><li>Podcast kaydı</li><li>Set kurulumu</li></ul>
    <a class="home-primary" href="/rezervasyon/">Rezervasyon yap <span aria-hidden="true">→</span></a>
  </div>
</div>
<section class="shell home-section home-studio-section" aria-labelledby="home-studios">
  <header class="home-section-header">
    <div>
      <h2 id="home-studios">Çekimlerine yakışan <em>stüdyoyu</em> seç.</h2>
      <p>Her içerik farklı bir atmosfer ister. Senin formatına uygun seti birlikte kuruyoruz.</p>
    </div>
    <a class="home-text-link" href="/studyo-turu/">Stüdyoları gez <span aria-hidden="true">↗</span></a>
  </header>
  <div class="home-studio-grid">${studios.map(s=>`
    <a class="home-studio-card" href="${s.slug}">
      <div class="home-card-image"><img src="/assets/${s.img}.webp" alt="${s.name} konsept çekim alanı" width="1600" height="900" loading="lazy" decoding="async"><span>${s.label}</span></div>
      <div class="home-card-body"><div><h3>${s.name}</h3><p>${s.desc}</p></div><span class="home-card-arrow" aria-hidden="true">↗</span></div>
    </a>`).join('')}
  </div>
  <a class="home-corporate" href="/kurumsal-video/"><span><strong>Markalar için kurumsal video çekimi</strong> <span>Röportaj, eğitim ve marka hikâyeleri.</span></span><span class="home-text-link">Kurumsal çözümler <span aria-hidden="true">→</span></span></a>
</section>
<section class="shell home-section home-equipment-section" aria-labelledby="home-equipment">
  <header class="home-section-header">
    <div><h2 id="home-equipment">İyi fikir, <em>doğru ekipman.</em></h2><p>Görüntü, ses ve ışık kurulumunu çekim formatına göre oluştur.</p></div>
    <a class="home-text-link" href="/ekipmanlar/">Ekipman kataloğu <span aria-hidden="true">↗</span></a>
  </header>
  <div class="home-equipment-grid">${gear.map(g=>`<a href="/ekipmanlar/#ekipman-${g.id}" class="home-gear-card"><img src="/assets/${g.img}.webp" alt="${g.alt}" width="960" height="540" loading="lazy" decoding="async"><div><h3>${g.name}</h3><p>${g.desc}</p><span class="home-gear-arrow" aria-hidden="true">→</span></div></a>`).join('')}</div>
</section>
<section class="shell home-section" aria-labelledby="home-tour-heading">
  <div class="home-tour-feature">
    <img src="/assets/panorama-blue.webp" alt="Mavi ışıklı YouTube stüdyosunun panoramik konsept görünümü" width="1672" height="648" loading="lazy" decoding="async">
    <div class="home-tour-shade"></div>
    <div class="home-tour-content"><span class="home-tour-orbit home-tour-orbit-large" aria-hidden="true">360°</span><h2 id="home-tour-heading">Daha ilk çekimden önce<br>stüdyoyu keşfet.</h2><p>Odayı farklı açılardan incele, setleri karşılaştır ve çekimini gözünde canlandır.</p><a class="home-primary" href="/studyo-turu/">Sanal tura başla <span aria-hidden="true">→</span></a><small>Konsept sanal tur</small></div>
  </div>
</section>
<section class="shell home-section" aria-labelledby="home-pricing">
  <header class="home-section-header"><div><h2 id="home-pricing">Zamanını ve <em>bütçeni</em> doğru planla.</h2><p>Çekim süresine göre paketini seç, ihtiyaç duyduğun ekipmanları ekle.</p></div><a class="home-text-link" href="/fiyatlar/">Tüm paketler ve fiyatlar <span aria-hidden="true">↗</span></a></header>
  <div class="home-plan-grid">${plans.map((plan,i)=>`<article class="home-plan-card${i===2?' home-plan-featured':''}"><div class="home-plan-top"><h3>${plan.name} kirala</h3><span>${plan.duration}</span></div><div class="home-plan-price"><strong>${plan.price} ₺</strong><small>${catalog.demo?'Örnek paket tutarı':'Paket tutarı'}</small></div><p>${plan.desc}</p><span class="home-plan-includes">${plan.include}</span><a href="${plan.slug}" class="home-plan-link">Paketi incele <span aria-hidden="true">→</span></a></article>`).join('')}</div>
  <p class="home-price-note">${catalog.demo?"Gösterilen bedeller örnek paket tutarlarıdır; çekim kapsamına ve ek ekipmanlara göre nihai teklif oluşturulur.":"Paket tutarları seçilen süre ve ekipmana göre güncellenir."}</p>
</section>
<section class="shell home-section home-workflow" aria-labelledby="home-workflow">
  <header class="home-section-header"><div><h2 id="home-workflow">Fikrinden çekime, <em>dört adım.</em></h2><p>Rezervasyon talebini kolayca oluştur, detayları birlikte kesinleştirelim.</p></div></header>
  <ol class="home-step-list"><li><span>01</span><div><h3>Setini seç</h3><p>İçerik türünü belirle.</p></div></li><li><span>02</span><div><h3>Tarihini planla</h3><p>Uygun gün ve saatini ilet.</p></div></li><li><span>03</span><div><h3>Ekipmanı belirle</h3><p>Paketi ihtiyaçlarına göre oluştur.</p></div></li><li><span>04</span><div><h3>Talebini gönder</h3><p>Stüdyo ekibinden onay al.</p></div></li></ol>
</section>
<section class="shell home-section home-journal-section" aria-labelledby="home-journal">
  <div class="home-journal">
    <img src="/assets/equip-blue-audio.webp" alt="Çekim hazırlıkları için profesyonel podcast mikrofonu ve kulaklığı" width="960" height="540" loading="lazy" decoding="async">
    <div><p class="home-journal-label">STÜDYO KARTAL BLOG</p><h2 id="home-journal">İlk kaydından önce bilmen gerekenler.</h2><p>YouTube çekimlerinden mikrofon kullanımına, podcast formatından stüdyo kiralama püf noktalarına kadar pratik rehberler.</p><a class="home-text-link" href="/blog/">Çekim rehberlerini keşfet <span aria-hidden="true">↗</span></a></div>
  </div>
</section>
<section class="home-final-cta"><div class="shell home-final-inner"><div><h2>Hazırsan, kayda girelim.</h2><p>Projenin detaylarını anlat. Sana uygun çekim planını oluşturalım.</p></div><div class="home-final-actions"><a class="home-primary" href="/rezervasyon/">Rezervasyon yap <span aria-hidden="true">→</span></a><a href="/iletisim/" class="home-final-contact">İletişime geç <span aria-hidden="true">↗</span></a></div></div></section>
`;
export default {
  path:'/',
  title:'Kartal Kiralık YouTube ve Podcast Stüdyosu | Stüdyo Kartal',
  description:'İstanbul Kartal’da YouTube, podcast ve Green Screen çekimleri için kiralık stüdyo. Setleri keşfet, ekipmanlarını seç, çekim paketini planla ve rezervasyon talebi oluştur.',
  image:'/assets/premium-home-hero.webp',
  body,
  styles:['/home.css'],
  scripts:['/home.js'],
};
