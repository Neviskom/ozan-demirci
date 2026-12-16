import {serviceHero,serviceCards,services} from '../content/service-template.mjs';
const path='/studyo-hizmetleri/';
const image='/assets/studio-blue.webp';
const hero = serviceHero({
  path,h1:'Her içeriğin kendine ait bir çekim alanı var.',
  lead:'Kamera önü anlatımından podcast sohbetine, green screen projelerinden kurumsal röportajlara kadar çekim amacına uygun hizmeti seç. Süre, ekipman ve teslim planını kendin oluştur.',
  eyebrow:'Stüdyo hizmetleri · Kartal',image,alt:'Çoklu kamera ve LED ışıklarla tasarlanmış çekim stüdyosu konsepti',
  primaryLabel:'Rezervasyon oluştur'
});
export default {
  path,title:'Kartal Çekim Stüdyosu Hizmetleri | Stüdyo Kartal',
  description:'Kartal YouTube, podcast, green screen, röportaj ve kurumsal video stüdyolarını karşılaştır. Çekim türüne uygun ekipman ve paketi seç.',
  image,styles:['/services.css'],
  body:`
    ${hero}
    <section class="shell svc-section">
      <div class="svc-directory-intro">
        <div><p class="svc-overline">Çekim alanları</p><h2>Üretim formatını seç</h2></div>
        <p>Konuşmacı sayısı, kamera açısı, ses kaydı, arka plan ve içerik süresi her projede farklıdır. İhtiyaçlarınıza uygun stüdyo hizmeti sayfasından çekim akışını inceleyin.</p>
      </div>
      <div class="svc-directory-grid">${serviceCards(services)}</div>
    </section>
    <section class="svc-band"><div class="shell svc-section">
      <div class="svc-heading"><div><p class="svc-overline">Kararını kolaylaştır</p><h2>Çekime başlamadan önce</h2></div><p>Projeni bir hizmet adıyla sınırlama. Doğru donanımı ve süreyi de planına ekle.</p></div>
      <div class="svc-use-grid">
        <article class="svc-use-card"><h3>Çekimin türünü belirle</h3><p>Video, podcast, sunum ve röportaj formatlarında ses, kadraj ve dekor tercihleri değişir. Birden fazla içerik üreteceksen kurulum değişikliklerini de hesapla.</p><a href="/studyo-turu/" class="svc-inline-link svc-use-link">Stüdyo turu <span aria-hidden="true">→</span></a></article>
        <article class="svc-use-card"><h3>Ekipmanını seç</h3><p>Kamera, mikrofon, ışık ve ek teknik destek seçeneklerini kontrol et. Gösterilen envanter konsept kataloğudur; kesin ekipman ve kapsam onay aşamasında teyit edilir.</p><a href="/ekipmanlar/" class="svc-inline-link svc-use-link">Ekipman kataloğu <span aria-hidden="true">→</span></a></article>
        <article class="svc-use-card"><h3>Süre ve bütçeni karşılaştır</h3><p>Kurulum, prova ve teslim ihtiyaçlarıyla birlikte toplam süreyi değerlendir. Saatlik, yarım gün ve tam gün örnek paketlere ek donanım seçerek tahmini bütçe oluştur.</p><a href="/fiyatlar/" class="svc-inline-link svc-use-link">Fiyatları incele <span aria-hidden="true">→</span></a></article>
      </div>
    </div></section>
    <section class="shell svc-section">
      <div class="svc-heading"><div><p class="svc-overline">Yerel çekim planı</p><h2>İstanbul Anadolu Yakası için</h2></div><p>Ekip buluşması, süre, ekipman taşıma ve adres teyidiyle ilgili detaylara göz at.</p></div>
      <div class="svc-directory-links"><a href="/istanbul-anadolu-yakasi-studyosu/">Anadolu Yakası stüdyo planlama <span aria-hidden="true">↗</span></a><a href="/kiralik-cekim-studyosu/">Stüdyo kiralama rehberi <span aria-hidden="true">↗</span></a></div>
    </section>
    <section class="shell svc-section svc-faq"><div><p class="svc-overline">Stüdyo seçimi</p><h2>Hangi hizmet bana uygun?</h2><p>Çekiminin gereksinimlerine göre formatını seç ve zaman planını hazırla.</p><a class="svc-inline-link" href="/blog/">Çekim rehberleri <span aria-hidden="true">↗</span></a></div>
      <div class="svc-faq-list">
        <details><summary>Video podcast ile YouTube stüdyosu arasında fark nedir?<span aria-hidden="true">+</span></summary><div>Video podcastte konuşmacıların ayrı mikrofonları, ses ve görüntü uyumu özellikle önemlidir. YouTube çekiminde ise içerik formatına göre kamera önü anlatımı, ürün detay kadrajları veya kısa video ihtiyaçları ön plana çıkabilir.</div></details>
        <details><summary>Birden fazla stüdyo formatı aynı çekim gününde kullanılabilir mi?<span aria-hidden="true">+</span></summary><div>Farklı set ve ekipman kurulumları süre gerektirebilir. Formatları, kayıt sırasını ve geçişler için gereken hazırlık zamanını talebinde belirt. Uygunluk stüdyo tarafından teyit edilir.</div></details>
        <details><summary>Rezervasyon talebi ile çekim günü kesinleşir mi?<span aria-hidden="true">+</span></summary><div>Hayır. Rezervasyon formu talep oluşturur; seçilen tarih, saat, ekipman, fiyat ve koşullar gerçek işletme onayıyla kesinleşir.</div></details>
      </div>
    </section>
    <section class="shell svc-cta-wrap"><div class="svc-cta"><div><h2>Bir fikrin varsa çekim planın da olsun.</h2><p>Hizmetini ve tarihini seç. Ekipman ve süre tercihlerinle rezervasyon talebini oluştur.</p></div><div class="svc-action-row"><a class="button svc-primary" href="/rezervasyon/">Rezervasyon yap <span aria-hidden="true">↗</span></a><a class="button svc-secondary" href="/iletisim/">İletişim <span aria-hidden="true">→</span></a></div></div></section>
  `
};
