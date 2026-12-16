import { catalog, esc, money, draftNote, pageHero, priceUnit } from '../content/booking-shared.mjs';
const addon = id => catalog.addons.find(a=>a.id===id);
export default {
 path:'/ekipmanlar/',title:'Profesyonel Kamera, Mikrofon ve Işık Ekipmanları | Stüdyo Kartal',
 description:'YouTube ve podcast çekimlerine yönelik kamera, mikrofon, profesyonel ışık ve stüdyo ses ekipmanlarını keşfet. Paketine ek cihaz ve teknik hizmet seç.',
 image:'/assets/equip-blue-camera.webp',styles:['/booking.css'],scripts:['/booking.js'],
 body:`<div class="bk-page" data-booking-page="equipment">
 ${pageHero({kicker:'Stüdyo ekipmanları',title:'Görüntü net. Ses berrak. Kontrol sende.',description:'Kamera, mikrofon, ışık ve kayıt sistemlerini çekimin ihtiyaçlarına göre bir araya getir. İhtiyaç duyduğun ek ekipmanı paketine dahil et.',image:'/assets/studio-blue.webp',alt:'Kameralar ve stüdyo ışıklarının kurulduğu mavi tonlu çekim alanı',link:'#ekipman-katalogu',cta:'Ekipmanları keşfet',secondary:'Paketleri incele'})}
 <section id="ekipman-katalogu" class="shell bk-section">
 <div class="bk-section-intro bk-section-split"><div><p class="bk-kicker">Teknik altyapı</p><h2>Çekimini güçlendiren ekipmanlar</h2><p>İçerik formatına uygun görüntü, ses ve ışık düzenini oluştur. Paketinde yer alan temel ekipmanlara ek seçim yapabilirsin.</p></div><a class="bk-text-button" href="/studyo-turu/">Stüdyoyu 360° keşfet →</a></div>
 ${draftNote('Bu katalogda model, adet ve kiralama ücretleri örnektir; gerçek envanter yayın öncesinde doğrulanacaktır.')}
 <div class="bk-equipment-grid">${catalog.equipment.map((e,i)=>`<article class="bk-equipment-card" id="ekipman-${esc(e.id)}">
   <figure class="bk-equipment-photo"><img src="/${esc(e.photo)}" alt="${esc(e.alt)}" width="960" height="540" loading="lazy"></figure>
   <div class="bk-equipment-body"><p class="bk-kicker">${['Görüntü','Ses kaydı','Aydınlatma','Akustik'][i]??'Teknik altyapı'}</p>
    <h3>${esc(e.name)}</h3><p>${esc(e.description)}</p><dl class="bk-gear-specs">${e.items.map(([label,val])=>`<div><dt>${esc(label)}</dt><dd>${esc(val)}</dd></div>`).join('')}</dl>
    <div class="bk-equipment-bottom"><div><strong>${esc(addon(e.addon)?.name)}</strong><span>${money(addon(e.addon)?.price??0)}${priceUnit(addon(e.addon))}</span></div><a class="bk-btn bk-btn-small" href="/fiyatlar/?add=${encodeURIComponent(e.addon)}#teklif">Pakette seç <span aria-hidden="true">→</span></a></div>
   </div></article>`).join('')}</div></section>
 <section class="bk-band"><div class="shell bk-section bk-extra-section"><div class="bk-section-intro"><p class="bk-kicker">İsteğe bağlı</p><h2>Prodüksiyonu tamamlayan hizmetler</h2><p>Çekim ekipmanının ötesine geç. Metinli sunum, çoklu kamera yönetimi ve yayın sonrası düzenleme gibi ihtiyaçlarını çekimden önce planla.</p></div>
 <div class="bk-service-grid">${catalog.addons.filter(a=>!['extra-camera','extra-mic','led-light'].includes(a.id)).map(a=>`<article class="bk-service-card"><h3>${esc(a.name)}</h3><p>${esc(a.description)}</p><div><strong>${money(a.price)}${priceUnit(a)}</strong><a class="bk-text-button" href="/fiyatlar/?add=${encodeURIComponent(a.id)}#teklif">Pakette seç ↗</a></div></article>`).join('')}</div></div></section>
 <section class="shell bk-section bk-faq-layout"><div class="bk-section-intro"><p class="bk-kicker">Ekipman rehberi</p><h2>Doğru kurulum, daha verimli çekim</h2><p>Çekim amacını belirleyip teknik ihtiyaçlarını önceden seçmek çekim gününde zaman kazandırır.</p><a class="bk-btn" href="/fiyatlar/">Fiyat hesapla <span aria-hidden="true">→</span></a></div>
 <div class="bk-faq"><details><summary>Podcast kaydı için kaç mikrofon seçmeliyim?</summary><p>Her konuşmacı için ayrı bir mikrofon tercih etmek ses seviyelerini bağımsız olarak kontrol etmeyi kolaylaştırır. Paketteki mikrofon sayısını kontrol ederek ilave konuşmacılar için ek mikrofon seçebilirsin.</p></details>
 <details><summary>Çok kameralı YouTube çekimi nasıl planlanır?</summary><p>Genel plan ve yakın plan gibi farklı açılar post prodüksiyonda esneklik sağlar. Kamera sayısını içerik formatı ve konuşmacı sayısına göre seç.</p><a href="/youtube-studyosu/">YouTube çekim stüdyosu →</a></details>
 <details><summary>Işık kurulumu hangi çekimlerde değişir?</summary><p>Green screen, masa başı podcast ya da ürün tanıtımı gibi farklı formatların fon ve ışık ihtiyaçları farklıdır. Ek ışık seçimiyle planını genişletebilir ve notlarında özel beklentini belirtebilirsin.</p><a href="/green-screen-studyosu/">Green screen stüdyosu →</a></details>
 <details><summary>Paketime ek ekipmanı nasıl ekleyebilirim?</summary><p>Ekipman kartından paket seçimine geç, tarih talebinden önce ek hizmet adedini düzenle. Paketteki kapasiteye uygun seçenekler otomatik gösterilir.</p></details></div></section>
 </div>`
};
