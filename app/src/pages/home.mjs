import { readFileSync } from 'node:fs';
const catalog=JSON.parse(process.env.STUDIO_CMS_CATALOG_JSON ?? readFileSync(new URL('../../public/catalog.json',import.meta.url),'utf8'));
const fmt=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:0});
const icon=(name)=>'<svg class="home-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({
 video:'<rect x="3" y="5" width="14" height="14" rx="2"/><path d="m17 9 4-2v10l-4-2"/>',
 play:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6"/>',
 screen:'<rect x="3" y="3" width="18" height="14" rx="1"/><path d="M8 21h8M12 17v4"/>',
 camera:'<path d="M4 6h4l2-3h4l2 3h4a2 2 0 0 1 2 2v11H2V8a2 2 0 0 1 2-2z"/><circle cx="12" cy="12" r="4"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
 headphones:'<path d="M3 13a9 9 0 1 1 18 0v7h-4v-8h4M3 12h4v8H3z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l5 2"/>',
 layers:'<path d="m12 3 10 6-10 6L2 9zM2 14l10 6 10-6"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 10h18"/>',
 clip:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h4"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 sliders:'<path d="M3 6h18M3 12h18M3 18h18"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="9" cy="18" r="2" fill="currentColor"/>'
}[name]||'')+'</svg>';
const views=[
{file:'reference-hero',thumb:'reference-hero-thumb',name:'YouTube stüdyosu',service:'YouTube &amp; Podcast',first:'Fikrini',accent:'yayına taşı',description:'Kartal’da profesyonel kiralık çekim stüdyosu',icon:'play',alt:'Üç kameralı, mavi ışıklı YouTube çekim stüdyosu'},
{file:'studio-podcast',thumb:'studio-podcast-thumb',name:'Podcast stüdyosu',service:'Podcast &amp; Röportaj',first:'Sesini',accent:'duyur',description:'Sohbetlere ve hikâyelere özel kayıt ortamı',icon:'mic',alt:'Ahşap duvar önünde podcast mikrofonları ve masa'},
{file:'studio-green',thumb:'studio-green-thumb',name:'Green Screen',service:'Green Screen',first:'Hayalindeki',accent:'sahneyi kur',description:'Yaratıcı videolar için yeşil fon ve stüdyo ışığı',icon:'screen',alt:'Yeşil fonlu sinema çekim alanı'},
{file:'studio-makeup',thumb:'studio-makeup-thumb',name:'Hazırlık odası',service:'Makyaj &amp; Hazırlık',first:'Kamera önüne',accent:'hazır çık',description:'Çekimden önce makyaj, kostüm ve son dokunuşlar',icon:'sun',alt:'Işıklı makyaj aynalarıyla hazırlık odası'},
{file:'studio-lounge',thumb:'studio-lounge-thumb',name:'Dinlenme alanı',service:'Dinlenme Alanı',first:'Yeni fikirlere',accent:'yer aç',description:'Çekim aralarında ekibinle rahatça soluklan',icon:'layers',alt:'Koltuk ve aydınlatmalı raflarla dinlenme alanı'}
];
const spots=[
{x:29.15,y:46.0,category:'Görüntü',name:'Ana çekim kamerası',copy:'YouTube videoları, sunumlar ve konuklu çekimler için ana kamera kadrajını planla.',url:'/ekipmanlar/#ekipman-camera',action:'Kamera seçenekleri',tone:'camera',icon:'camera'},
{x:50.1,y:12.0,category:'Aydınlatma',name:'Sinematik stüdyo ışığı',copy:'Softbox ve LED ışıklarla dengeli bir aydınlatma, yumuşak gölgeler ve doğal ten tonları hedefle.',url:'/ekipmanlar/#ekipman-lighting',action:'Işık sistemlerini incele',tone:'light',icon:'sun'},
{x:73.0,y:40.7,category:'Çok kameralı çekim',name:'İkinci kamera açısı',copy:'Sunucu ve konuk kadrajlarını ayrı ayrı planla, çekimine farklı bakış açıları kat.',url:'/ekipmanlar/#ekipman-camera',action:'Çekim ekipmanları',tone:'angle',icon:'video'},
{x:64.5,y:72.7,category:'Ses kaydı',name:'Podcast mikrofonu',copy:'Söyleşiler, podcast ve konuşma odaklı videolar için net, kontrollü ses kaydı oluştur.',url:'/ekipmanlar/#ekipman-audio',action:'Ses ekipmanlarını incele',tone:'audio',icon:'mic'},
{x:88.0,y:55.0,category:'Set ve dekor',name:'YouTube içerik çekim alanı',copy:'Ahşap paneller, sıcak ışık ve dekorla kanalının tarzına uygun bir çekim atmosferi oluştur.',url:'/youtube-studyosu/',action:'YouTube stüdyosunu keşfet',tone:'set',icon:'play'}
];
const studios=[
{label:'YouTube Stüdyosu',href:'/youtube-studyosu/',file:'reference-hero',icon:'play',desc:'Video içerikler, program çekimleri ve çevrimiçi yayınlar için ideal.'},
{label:'Podcast Stüdyosu',href:'/podcast-studyosu/',file:'studio-podcast',icon:'mic',desc:'Podcast kayıtları, söyleşiler ve ses odaklı içerikler için.'},
{label:'Green Screen',href:'/green-screen-studyosu/',file:'studio-green',icon:'screen',desc:'Arka planı dilediğin gibi değiştirebileceğin çekim alanı.'}
];
const defaultGear=[
{id:'camera',label:'Profesyonel Kameralar',file:'equip-blue-camera',icon:'camera',desc:'Yüksek görüntü kalitesiyle çekim yap.'},
{id:'audio',label:'Podcast Mikrofonları',file:'equip-blue-audio',icon:'mic',desc:'Net ve temiz ses kaydı al.'},
{id:'lighting',label:'Stüdyo Işık Sistemleri',file:'equip-blue-light',icon:'sun',desc:'Profesyonel ışık kurulumuyla ideal görüntü elde et.'},
{id:'acoustic',label:'Akustik Stüdyo',file:'equip-blue-acoustic',icon:'headphones',desc:'Daha temiz ses ve kontrollü kayıt ortamı.'}
];
const gear=process.env.STUDIO_CMS_CATALOG_JSON?catalog.equipment.slice(0,4).map(e=>({id:e.id,label:e.name,photo:e.photo,icon:defaultGear.find(x=>x.id===e.id)?.icon||'camera',desc:e.description})):defaultGear;
const planIcons=['clock','layers','calendar'];
const steps=[
['calendar','1. Stüdyo Seç','İhtiyacına uygun stüdyoyu belirle.'],
['calendar','2. Tarih ve Saat Belirle','Uygun gün ve saati seç.'],
['clip','3. Rezervasyonunu Oluştur','Bilgilerini tamamlayarak talebini gönder.'],
['check','4. Onay Al','Stüdyo uygunluğu değerlendirilir.']
];
const faq=[
['Stüdyo kiralama süresi en az ne kadar?','Örnek saatlik paket 1 saatten başlar. Tarih ve uygunluk talep üzerinden kesinleşir.'],
['Ekipmanlar kiralamaya dahil mi?','Seçtiğin paketin kapsamındaki ekipmanlar dahildir. Ek ekipmanları fiyat sayfasından seçebilirsin.'],
['Green screen stüdyosu hangi çekimler için uygundur?','Arka planın sonradan değiştirileceği tanıtım, eğitim ve video içerikleri için planlanabilir.'],
['Rezervasyonumu değiştirebilir miyim?','Tarih ve süre değişiklikleri stüdyo uygunluğuna göre değerlendirilir.']
];
const body=`
<section class="home-hero" aria-label="Stüdyo Kartal keşif manşeti" data-home-carousel data-active-angle="0">
  <div class="home-hero-media">${views.map((v,i)=>`<img class="home-hero-frame${i===0?' is-active':''}" data-home-frame="${i}" src="/assets/${v.file}.webp" alt="${v.alt}" ${i===0?'fetchpriority="high" loading="eager"':'loading="lazy" aria-hidden="true"'} decoding="async">`).join('')}</div>
  <div class="home-hero-shade" aria-hidden="true"></div>
  <div class="home-viewfinder" aria-hidden="true"></div>
  <div class="home-hero-inner">
    <div class="home-hero-service"><span class="home-service-symbol" aria-hidden="true">${views.map((v,i)=>`<span data-hero-icon="${i}"${i?' hidden':''}>${i===0?'<span class="home-play-triangle"></span>':icon(v.icon)}</span>`).join('')}</span><span data-copy-service>${views[0].service}</span></div>
    <h1 data-copy-headline><span data-copy-first>${views[0].first}</span> <span class="home-hero-accent" data-copy-accent>${views[0].accent}</span></h1>
    <p class="home-hero-description" data-copy-description>${views[0].description}</p>
  </div>
  <div class="home-hotspots" aria-label="Stüdyo ekipmanı keşif noktaları"><div class="home-spot-flight" aria-hidden="true"></div>
    ${spots.map((s,i)=>`<button class="home-hotspot" type="button" data-home-spot="${i}" aria-label="${s.name}" aria-expanded="false" aria-controls="home-spot-info" data-spot-title="${s.name}" data-spot-category="${s.category}" data-spot-copy="${s.copy}" data-spot-url="${s.url}" data-spot-action="${s.action}" data-spot-tone="${s.tone}" data-spot-x="${s.x}" data-spot-y="${s.y}" style="--x:${s.x}%;--y:${s.y}%"><span class="home-hotspot-dot" aria-hidden="true"></span></button>`).join('')}
    <div class="home-spot-info" id="home-spot-info" role="region" aria-label="Çekim alanı bilgisi" hidden>
      <button class="home-spot-close" type="button" data-close-spot aria-label="Bilgiyi kapat">×</button>
      <div class="home-spot-meta"><span class="home-spot-glyph" aria-hidden="true">${spots.map(s=>`<span data-spot-icon="${s.tone}" hidden>${icon(s.icon)}</span>`).join('')}</span><span data-spot-category-output></span></div>
      <strong data-spot-title-output></strong><p data-spot-copy-output></p>
      <a data-spot-link href="/ekipmanlar/"><span data-spot-action-output></span><span aria-hidden="true">→</span></a>
      <div class="home-spot-playback"><span data-spot-position class="home-spot-position"></span><div class="home-spot-progress" aria-hidden="true"><span></span></div><button type="button" class="home-spot-toggle" data-spot-toggle aria-label="Otomatik geçişi duraklat" aria-pressed="true">Ⅱ</button></div>
    </div>
  </div>
  <a class="home-tour-button" href="/studyo-turu/" aria-controls="home-inline-tour" aria-expanded="false" data-open-home-tour><span class="home-tour-orbit" aria-hidden="true">360°</span> Stüdyo turu <span aria-hidden="true">→</span></a>
  <div class="home-inline-tour" id="home-inline-tour" hidden>
    <div id="tour-viewer" class="tour-viewer" data-image="/assets/tour-studio.webp">
      <img class="tour-poster" id="tour-poster" src="/assets/tour-preview.webp" alt="Panoramik stüdyo tasarım konsepti" width="1200" height="675" loading="lazy">
      <canvas class="tour-canvas" id="tour-canvas" tabindex="0" aria-label="360 derece stüdyo turu. Yön değiştirmek için ok tuşları, yakınlaşmak için artı ve eksi." hidden></canvas>
      <div class="tour-vignette" aria-hidden="true"></div>
      <div class="tour-scene-tag"><span class="tour-scene-indicator" aria-hidden="true">◎</span><div><strong>360° Stüdyo turu</strong><small>Konsept mekân</small></div></div>
      <button type="button" class="home-tour-exit" data-close-home-tour><span aria-hidden="true">←</span> Manşete dön</button>
      <div id="tour-loading" class="tour-loading" role="status">Panorama hazırlanıyor…</div>
      <div class="tour-compass" id="tour-compass" hidden><div class="tour-compass-ring"><span>0°</span><span class="tour-compass-needle" id="tour-needle">↑</span></div><output id="tour-heading" aria-label="Bakış yönü">000°</output></div>
      <p class="tour-hint" id="tour-hint" hidden>↔ Sürükle ve etrafına bak</p>
      <div class="tour-controls" id="tour-controls" hidden role="group" aria-label="Panorama kontrolleri">
        <button type="button" id="tour-left" aria-label="Sola dön" title="Sola dön">‹</button>
        <button type="button" id="tour-right" aria-label="Sağa dön" title="Sağa dön">›</button>
        <button type="button" id="tour-minus" aria-label="Uzaklaş" title="Uzaklaş">−</button>
        <button type="button" id="tour-plus" aria-label="Yakınlaş" title="Yakınlaş">+</button>
        <button type="button" id="tour-reset" aria-label="Başlangıç açısına dön" title="Başlangıç açısına dön">↺</button>
        <button type="button" id="tour-fullscreen" aria-label="Tam ekran" title="Tam ekran">⛶</button>
      </div>
      <div class="tour-presets home-tour-presets" id="tour-presets" hidden><button data-tour-yaw="0" aria-pressed="true" type="button">Başlangıç</button><button data-tour-yaw="90" aria-pressed="false" type="button">Sağ açı</button><button data-tour-yaw="180" aria-pressed="false" type="button">Arka açı</button><button data-tour-yaw="270" aria-pressed="false" type="button">Sol açı</button></div>
      <p class="tour-visually-hidden" id="tour-status" role="status" aria-live="polite"></p>
      <a class="home-tour-fallback" data-tour-fallback href="/studyo-turu/" hidden>Tur sayfasında dene →</a>
    </div>
  </div>
  <p class="home-visually-hidden" data-home-view-label aria-live="polite">YouTube stüdyosu</p>
</section>
<section class="home-thumb-area" aria-label="Stüdyo fotoğrafları">
  <div class="shell home-thumb-row">
    <button type="button" class="home-gallery-control" data-home-step="-1" aria-label="Önceki stüdyo görünümü">‹</button>
    <div class="home-thumb-track" aria-label="Stüdyo görünümleri">${views.map((v,i)=>`<button type="button" class="home-thumb${i===0?' is-active':''}" data-home-thumb="${i}" data-home-label="${v.name}" data-slogan-first="${v.first}" data-slogan-accent="${v.accent}" data-slogan-service="${v.service}" data-slogan-description="${v.description}" aria-label="${v.name} görünümünü seç" aria-pressed="${i===0}"><span class="home-thumb-visual"><img src="/assets/${v.thumb}.webp" width="400" height="197" alt=""><span class="home-thumb-caption">${icon(v.icon)}<span>${v.name}</span></span><span class="home-thumb-selected" aria-hidden="true">✓</span></span></button>`).join('')}</div>
    <button type="button" class="home-gallery-control" data-home-step="1" aria-label="Sonraki stüdyo görünümü">›</button>
  </div>
  <div class="home-booking-bar">
    <h2>Çekimini <em>hayata geçir</em></h2><span class="home-strip-divider" aria-hidden="true"></span>
    <ul aria-label="Çekim seçenekleri"><li>${icon('video')} YouTube Çekimi</li><li>${icon('mic')} Podcast Kaydı</li><li>${icon('sliders')} Ekipman Dahil</li></ul>
    <a class="home-blue-button" href="/rezervasyon/">${icon('calendar')} Rezervasyon Yap <span aria-hidden="true">→</span></a>
  </div>
</section>
<section class="shell home-section" aria-labelledby="home-studios">
  <header class="home-section-header"><h2 id="home-studios">Çekimine uygun stüdyoyu <em>seç</em></h2><p>İçerik türüne ve çekim ihtiyacına en uygun stüdyo seçeneğini keşfet.</p></header>
  <div class="home-studio-grid">${studios.map(s=>`<a class="home-studio-card" href="${s.href}"><img class="home-card-image" src="/assets/${s.file}.webp" alt="${s.label} çekim alanı konsepti" loading="lazy" decoding="async"><div class="home-card-body"><span class="home-icon-circle">${icon(s.icon)}</span><div><h3>${s.label}</h3><p>${s.desc}</p></div><span class="home-card-arrow" aria-hidden="true">→</span></div></a>`).join('')}</div>
</section>
<section class="shell home-section" aria-labelledby="home-equipment">
  <header class="home-section-header"><h2 id="home-equipment">Profesyonel ekipmanlarla tam donanımlı <em>stüdyo</em></h2><p>Yüksek kaliteli çekim, ses ve ışık ekipmanlarıyla içerik üretimine hemen başla.</p></header>
  <div class="home-equipment-grid">${gear.map(g=>`<a class="home-gear-card" href="/ekipmanlar/#ekipman-${g.id}"><img class="home-card-image" src="${g.photo?'/'+g.photo:'/assets/'+g.file+'.webp'}" alt="${g.label} konsept görseli" loading="lazy" decoding="async"><div class="home-card-body"><span class="home-icon-circle">${icon(g.icon)}</span><div><h3>${g.label}</h3><p>${g.desc}</p></div></div></a>`).join('')}</div>
</section>
<section class="shell home-section home-packages" aria-labelledby="home-pricing">
  <header class="home-section-header"><h2 id="home-pricing">Kiralama paketleri</h2><p>İhtiyacına göre esnek kiralama seçenekleri.</p></header>
  <div class="home-plan-grid">${catalog.packages.map((p,i)=>`<article class="home-plan-card${i===2?' home-plan-featured':''}"><div class="home-plan-body"><span class="home-icon-circle">${icon(planIcons[i])}</span><div><h3>${p.name}</h3><p>${p.description}</p><strong class="home-plan-price">${fmt.format(p.duration*p.hourlyRate)} ₺ <small>· ${p.duration} saat</small></strong></div></div><a class="home-plan-link" href="${i===2?'/rezervasyon/?package='+p.id:'/fiyatlar/?package='+p.id+'#teklif'}">${i===2?'Rezervasyon Yap':'Teklif Al'} <span aria-hidden="true">→</span></a></article>`).join('')}</div>
  ${catalog.demo?'<p class="home-price-note">Örnek paket fiyatları · Kapsam ve tutar talep sonrası kesinleşir.</p>':''}
</section>
<div class="home-bottom">
<section class="shell home-section home-workflow" aria-labelledby="home-workflow">
  <header class="home-section-header"><h2 id="home-workflow">Nasıl rezervasyon yapılır?</h2><p>Sadece birkaç adımda stüdyo kiralama talebini tamamla.</p></header>
  <ol class="home-step-list">${steps.map(s=>`<li><span class="home-icon-circle">${icon(s[0])}</span><div><h3>${s[1]}</h3><p>${s[2]}</p></div></li>`).join('')}</ol>
</section>
<section class="shell home-paired" aria-label="Rezervasyon ve sıkça sorulan sorular">
 <div class="home-quick-book"><h2><em>Hemen</em> rezervasyon yap</h2><p>Stüdyo, tarih ve saat bilgilerini seç, çekim planını oluştur.</p><form action="/rezervasyon/" method="get" id="home-quick-form">
 <div class="home-quick-fields"><label>Stüdyo<select name="service" required><option value="">Stüdyo Seçin</option><option value="youtube">YouTube Stüdyosu</option><option value="podcast">Podcast Stüdyosu</option><option value="green-screen">Green Screen</option><option value="corporate">Kurumsal Video</option></select></label><label>Tarih<input type="date" name="date" required aria-label="Tarih seçin"></label><label>Saat<input type="time" name="time" step="900" required aria-label="Saat seçin"></label></div><button class="home-blue-button" type="submit">Rezervasyon Yap <span aria-hidden="true">→</span></button></form></div>
 <div class="home-faq"><h2>Sıkça <em>Sorulan</em> Sorular</h2><div class="home-faq-list">${faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div>
</section>
</div>`;
export default {path:'/',title:'Kartal Kiralık YouTube ve Podcast Stüdyosu | Stüdyo Kartal',description:'Kartal’da kiralık YouTube, podcast ve Green Screen stüdyosu. Çekim alanlarını keşfet, ekipman ve paketini seç, rezervasyon talebini oluştur.',image:'/assets/reference-hero.webp',body,styles:['/tour.css','/home.css'],scripts:['/home.js']};

