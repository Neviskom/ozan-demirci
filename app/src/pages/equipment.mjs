import { catalog, esc, money, draftNote, pageHero, priceUnit, addonVisual } from '../content/booking-shared.mjs';
const addon = id => catalog.addons.find(a=>a.id===id);
const equipmentCopy = {
 camera:'Genel plan, yakın plan ve farklı çekim açıları arasında geçiş yapmak videonun görsel akışını güçlendirir. Kamera ve lens seçimini konuya, kadraja ve ihtiyaç duyduğun kayıt çözünürlüğüne göre planla.',
 audio:'Röportaj ve podcast kayıtlarında her konuşmacının mikrofon ayarını ayrı yapmak, kurgu sırasında ses dengesini korumayı kolaylaştırır. Mikrofon, mikser ve kulaklığı birlikte değerlendir.',
 lighting:'Ana ışık, dolgu ışığı ve arka plan ışığı yüz hatlarını ve çekim atmosferini belirler. Green screen çekiminden ürün videosuna kadar ışık düzeni, kullanılan fona ve kadraja göre değişir.',
 acoustic:'Akustik düzenleme odadaki ses yansımalarını kontrol etmeyi amaçlar. Mikrofonun konuşmacıya uzaklığı, kayıt seviyesi ve kulaklıkla ses takibi de anlaşılır bir ses elde etmek için önemlidir.'
};
const categoryLabels={camera:'Görüntü',audio:'Ses kaydı',lighting:'Aydınlatma',acoustic:'Akustik'};
const productionCopy = {
 teleprompter:'Kameraya bakarak metin okumayı gerektiren eğitim, tanıtım veya anlatım videolarında konuşma akışını düzenlemeye yardımcı olur.',
 switcher:'Farklı kamera açılarını çekim sırasında yönetmek, çok kameralı söyleşi ve program kayıtlarında çekim akışını kolaylaştırır.',
 operator:'Kamera, ses ve ışık ayarlarından sorumlu teknik destek, çekim sırasında içerik ve sunuma odaklanmanı sağlar.',
 editing:'Ham görüntü ve ses kayıtlarının düzenlenmesi için çekim sonrasındaki kurgu çalışmasını önceden planla.',
 'short-clips':'Uzun video veya podcast kayıtlarından sosyal medya için kısa bölümler hazırlamak istiyorsan klip adedini çekim öncesinde belirle.'
};
export default {
 path:'/ekipmanlar/',title:'Kartal Stüdyo Ekipmanları | Kamera, Ses, Işık',
 description:'Kartal YouTube ve podcast stüdyosu için kamera, mikrofon, ışık ve akustik kayıt ekipmanlarını incele. Ek ekipman ile teknik hizmet fiyatlarını karşılaştır.',
 image:'/assets/equip-blue-camera.webp',styles:['/booking.css'],scripts:['/booking.js'],
 body:`<div class="bk-page" data-booking-page="equipment">
 ${pageHero({kicker:'Stüdyo ekipmanları',title:'Çekim stüdyosu kamera, ses ve ışık ekipmanları',description:'YouTube videoları, podcast kayıtları ve röportajlar için teknik kurulumu incele. Kamera açılarını, konuşmacı sayısını ve ışık düzenini çekimine göre planla.',image:'/assets/studio-blue.webp',alt:'Kameralar ve stüdyo ışıklarının kurulduğu mavi tonlu çekim alanı',link:'#ekipman-katalogu',cta:'Ekipmanları keşfet',secondary:'Paketleri incele'})}
 <section id="ekipman-katalogu" class="shell bk-section">
 <div class="bk-section-intro bk-section-split"><div><p class="bk-kicker">Teknik altyapı</p><h2>Hangi çekim için hangi ekipman?</h2><p>Bir kişilik anlatım videosu ile çok konuklu podcast aynı ekipmanı gerektirmez. Temel stüdyo setini ve ilave cihaz seçeneklerini çekim türüne göre karşılaştır.</p></div><a class="bk-text-button" href="/studyo-turu/">Stüdyoyu 360° keşfet →</a></div>
 ${draftNote('Gösterilen model, adet ve kiralama ücretleri örnektir. Ekipman envanteri ve nihai ücret stüdyo tarafından doğrulanmalıdır.')}
 <nav class="bk-gear-nav" aria-label="Ekipman kategorileri">${catalog.equipment.map(e=>`<a href="#ekipman-${esc(e.id)}" class="bk-gear-nav-link" data-gear="${esc(e.id)}"><img src="/${esc(e.photo)}" width="120" height="88" loading="lazy" alt=""><span>${esc(categoryLabels[e.id]??e.name)}</span><span aria-hidden="true">↓</span></a>`).join('')}</nav>
 <div class="bk-equipment-grid">${catalog.equipment.map(e=>{const a=addon(e.addon);return `<article class="bk-equipment-card" id="ekipman-${esc(e.id)}" data-gear="${esc(e.id)}">
   <figure class="bk-equipment-photo"><img src="/${esc(e.photo)}" alt="${esc(e.alt)}" width="960" height="540" loading="lazy" decoding="async"><figcaption><span class="bk-gear-category">${esc(categoryLabels[e.id]??'Teknik altyapı')}</span><h3>${esc(e.name)}</h3></figcaption></figure>
   <div class="bk-equipment-body"><p class="bk-gear-description">${esc(process.env.STUDIO_CMS_CATALOG_JSON?e.description:equipmentCopy[e.id]??e.description)}</p>
    <dl class="bk-gear-specs">${e.items.map(([label,val])=>`<div><dt>${esc(label)}</dt><dd>${esc(val)}</dd></div>`).join('')}</dl>
    <div class="bk-equipment-bottom"><div><strong>${esc(a?.name)}</strong><span class="bk-gear-price">${money(a?.price??0)}<small>${esc(priceUnit(a))}</small></span></div><a class="bk-btn bk-btn-small" href="/fiyatlar/?add=${encodeURIComponent(e.addon)}#teklif"><span class="bk-add-symbol" aria-hidden="true">+</span> Pakete ekle <span aria-hidden="true">→</span></a></div>
   </div></article>`}).join('')}</div></section>
 <section class="bk-band"><div class="shell bk-section bk-extra-section"><div class="bk-section-intro"><p class="bk-kicker">İsteğe bağlı</p><h2>Çok kameralı çekim ve kurgu hizmetleri</h2><p>Çekimde kullanılacak metin, kamera geçişleri ve teslim edilecek video formatı teknik hazırlık süresini etkiler. Aşağıdaki ek hizmetleri ihtiyacına göre seçebilirsin.</p></div>
 <div class="bk-service-grid">${catalog.addons.filter(a=>!['extra-camera','extra-mic','led-light'].includes(a.id)).map(a=>`<article class="bk-service-card"><figure class="bk-service-photo"><img src="${esc(a.photo?'/'+a.photo:addonVisual[a.id]?.image??'/assets/studio-blue.webp')}" alt="${esc(addonVisual[a.id]?.alt??a.name)}" width="640" height="360" loading="lazy" decoding="async"></figure><div class="bk-service-body"><h3>${esc(a.name)}</h3><p>${esc(process.env.STUDIO_CMS_CATALOG_JSON?a.description:productionCopy[a.id]??a.description)}</p><div class="bk-service-footer"><strong>${money(a.price)}<small>${priceUnit(a)}</small></strong><a class="bk-btn bk-btn-small" href="/fiyatlar/?add=${encodeURIComponent(a.id)}#teklif">Pakete ekle <span aria-hidden="true">+</span></a></div></div></article>`).join('')}</div></div></section>
 <section class="shell bk-section bk-faq-layout"><div class="bk-section-intro"><p class="bk-kicker">Ekipman rehberi</p><h2>Stüdyo ekipmanları hakkında merak edilenler</h2><p>Kamera, mikrofon ve aydınlatma seçimine ilişkin sık sorulan sorular.</p><a class="bk-btn" href="/fiyatlar/">Fiyat hesapla <span aria-hidden="true">→</span></a></div>
 <div class="bk-faq"><details><summary>Podcast kaydı için kaç mikrofon seçmeliyim?</summary><p>Her konuşmacıya ayrı mikrofon ayırmak, ses kanallarını kayıt ve kurgu sırasında bağımsız düzenleyebilmeni sağlar. Örneğin sunucu ile iki konuğun yer aldığı bir podcast için üç mikrofon tercih edilebilir. Seçtiğin paketin kapasitesini konuşmacı sayısıyla karşılaştır.</p></details>
 <details><summary>Çok kameralı YouTube çekimi nasıl planlanır?</summary><p>Önce genel planı ve konuşmacı yakın planlarını belirle. Çok kameralı çekimde kamera konumları, kayıtların senkronizasyonu ve ses bağlantısı çekimden önce planlanır. Tek kameralı bir eğitim videosuyla karşılıklı söyleşi formatının ihtiyaçları farklı olabilir.</p><a href="/youtube-studyosu/">YouTube çekim stüdyosu →</a></details>
 <details><summary>Işık kurulumu hangi çekimlerde değişir?</summary><p>Green screen çekiminde fonun gölgesiz ve mümkün olduğunca eşit aydınlatılması önemlidir. Podcast ve röportajda ise yüzlerdeki ışık dengesi ve arka plandaki atmosfer öne çıkar. Kullanacağın fonu, kamera açısını ve özel ışık beklentini çekim notunda belirt.</p><a href="/green-screen-studyosu/">Green screen stüdyosu →</a></details>
 <details><summary>Paketime ek ekipmanı nasıl ekleyebilirim?</summary><p>İlgili ekipmanın yanındaki ekleme bağlantısı seni fiyat planlayıcısına yönlendirir. Paket kapsamında yer alan ekipmanları yeniden ücretlendirmeden ilave cihaz ve hizmet adetlerini seçebilirsin. Tahmini toplam seçimlerine göre güncellenir.</p></details></div></section>
 </div>`
};

