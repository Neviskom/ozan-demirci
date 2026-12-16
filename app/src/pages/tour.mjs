export default {
  path: '/studyo-turu/',
  title: '360° Sanal Stüdyo Turu | Stüdyo Kartal',
  description: 'Kartal’da video ve podcast stüdyosu tasarımını 360° sanal turla keşfet. Görüş açısını kendin belirle, çekim alanlarını incele ve rezervasyonunu planla.',
  image: '/assets/tour-preview.webp',
  styles: ['/tour.css'],
  scripts: ['/tour.js'],
  body: `
    <section class="tour-intro shell">
      <nav class="tour-breadcrumb" aria-label="Sayfa konumu"><a href="/">Ana Sayfa</a><span aria-hidden="true">›</span><span aria-current="page">360° Stüdyo Turu</span></nav>
      <div class="tour-intro-layout">
        <div>
          <p class="tour-overline"><span class="tour-live-dot"></span> STÜDYOYU YAKINDAN KEŞFET</p>
          <h1>Her açıdan<br><span>ilham veren bir stüdyo.</span></h1>
        </div>
        <div class="tour-intro-copy"><p>İçeriğini üretmeye başlamadan önce sahneyi tanı. Kamerayı kendin yönlendir, kayıt ortamını incele ve çekimine uygun düzeni seç.</p><a href="/rezervasyon/" class="button tour-reserve">Çekimimi planla <span aria-hidden="true">↗</span></a></div>
      </div>
    </section>

    <section class="tour-viewing shell" aria-labelledby="tour-view-title">
      <div class="tour-view-top"><div><h2 id="tour-view-title">Çekim alanı <span>360°</span></h2><p>Yatay ve dikey yönlerde özgürce keşfet.</p></div><span class="tour-concept">Konsept mekân</span></div>
      <div id="tour-viewer" class="tour-viewer" data-image="/assets/tour-studio.webp">
        <img class="tour-poster" id="tour-poster" src="/assets/tour-preview.webp" alt="Çok kameralı stüdyo ortamının konsept görünümü" width="1200" height="675" fetchpriority="high">
        <canvas class="tour-canvas" id="tour-canvas" tabindex="0" aria-label="360 derece sanal stüdyo turu. Yön değiştirmek için ok tuşlarını, yakınlaşmak için artı, uzaklaşmak için eksi tuşunu kullan." aria-describedby="tour-instructions" hidden></canvas>
        <div class="tour-vignette" aria-hidden="true"></div>
        <div class="tour-scene-tag"><span class="tour-scene-indicator" aria-hidden="true">◎</span><div><strong>Stüdyo alanı</strong><small>360° görünüm</small></div></div>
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
        <noscript><p class="tour-noscript">Etkileşimli tur için JavaScript etkinleştirilmelidir.</p></noscript>
      </div>
      <div class="tour-view-bottom">
        <p id="tour-instructions"><span aria-hidden="true">✥</span> Fare veya dokunmatik ekranla sürükle. Klavyede ok tuşlarını, yakınlaşmak için + ve − tuşlarını kullan.</p>
        <div class="tour-presets" id="tour-presets" hidden><button data-tour-yaw="0" aria-pressed="true" type="button">Başlangıç</button><button data-tour-yaw="90" aria-pressed="false" type="button">Sağ açı</button><button data-tour-yaw="180" aria-pressed="false" type="button">Arka açı</button><button data-tour-yaw="270" aria-pressed="false" type="button">Sol açı</button></div>
      </div>
      <p class="tour-disclosure">Not: Bu tur, yapay zekâ ile üretilmiş temsili mekân tasarımıdır. Fiziksel stüdyonun gerçek 360° çekimi yayıma hazırlıkta kullanılacaktır.</p>
      <p class="tour-visually-hidden" id="tour-status" role="status" aria-live="polite"></p>
    </section>

    <section class="tour-areas shell" aria-labelledby="tour-areas-title">
      <div class="tour-areas-header"><div><p class="tour-overline">ÇEKİM FORMATLARI</p><h2 id="tour-areas-title">Her format için farklı bir sahne.</h2></div><p>İhtiyacına uygun stüdyo düzenini seç. Çekim koşullarını, ekipmanları ve rezervasyon seçeneklerini ayrı ayrı incele.</p></div>
      <div class="tour-area-grid">
        <a class="tour-area-card" href="/youtube-studyosu/"><img src="/assets/studio-blue.webp" width="640" height="400" loading="lazy" alt="Kamera ve ışıklarla hazırlanmış YouTube stüdyosu konsepti"><div><strong>YouTube &amp; video</strong><span>Çok kameralı çekim düzeni <b aria-hidden="true">↗</b></span></div></a>
        <a class="tour-area-card" href="/podcast-studyosu/"><img src="/assets/studio-podcast.webp" width="640" height="400" loading="lazy" alt="Ahşap masa ve yayın mikrofonlu podcast stüdyosu konsepti"><div><strong>Podcast &amp; söyleşi</strong><span>Ses ve görüntü kayıt alanı <b aria-hidden="true">↗</b></span></div></a>
        <a class="tour-area-card" href="/green-screen-studyosu/"><img src="/assets/studio-green.webp" width="640" height="400" loading="lazy" alt="Işıklandırılmış yeşil perde stüdyosu konsepti"><div><strong>Green screen</strong><span>Yaratıcı arka plan seçenekleri <b aria-hidden="true">↗</b></span></div></a>
      </div>
    </section>

    <section class="tour-cta shell"><div><h2>Sıradaki sahne senin.</h2><p>Kayıt formatını, ekipmanlarını ve çekim saatini belirle.</p></div><div><a class="button tour-reserve" href="/rezervasyon/">Rezervasyon oluştur <span aria-hidden="true">↗</span></a><a class="tour-cta-alt" href="/fiyatlar/">Paketleri incele →</a></div></section>
  `
};
