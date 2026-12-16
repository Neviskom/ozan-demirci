import { catalog, esc, draftNote, pageHero, packageCards, quoteControls, quoteSummary } from '../content/booking-shared.mjs';
const compareEquipment=[
 ['4K kamera',p=>p.includes.find(i=>/4k.*kamera/i.test(i)) ?? 'Kapsamı kontrol et'],
 ['Broadcast mikrofon',p=>p.includes.find(i=>/broadcast mikrofon/i.test(i)) ?? 'Kapsamı kontrol et'],
 ['Işık kurulumu',p=>p.includes.find(i=>/ışık/i.test(i)) ?? 'Kapsamı kontrol et'],
 ['Ham kayıt teslimi',p=>p.includes.some(i=>/ham.*kayıt/i.test(i))?'Dahil':'Kapsamı kontrol et'],
 ['Çoklu kamera reji',p=>p.includedAddonIds.includes('switcher')?'Dahil':'Ek hizmet'],
 ['Teknik operatör',p=>p.includedAddonIds.includes('operator')?'Dahil':'Ek hizmet']
];
export default {
 path:'/fiyatlar/',title:'Kartal Kiralık Stüdyo Fiyatları ve Çekim Paketleri',
 description:'Kartal’da YouTube ve podcast stüdyo kiralama fiyatlarını saatlik, yarım ve tam günlük paketlere göre karşılaştır. Ek ekipman ile çekim ücretini hesapla.',
 image:'/assets/studio-podcast.webp',styles:['/booking.css'],scripts:['/booking.js'],
 body:`<div class="bk-page" data-booking-page="pricing">
 ${pageHero({kicker:'Stüdyo kiralama fiyatları',title:'Kartal stüdyo kiralama fiyatları ve paketleri',description:'Çekim süresini ve teknik kapsamı bütçene göre seç. Saatlik, yarım günlük ve tam günlük paketleri karşılaştır; ek ekipman ve hizmetlerle tahmini toplamı hesapla.',image:'/assets/studio-podcast.webp',alt:'Ahşap panelli, profesyonel mikrofonlu podcast stüdyo konsepti',link:'#kiralama-paketleri',cta:'Paketleri karşılaştır',secondary:'Ekipman kataloğu',secondaryLink:'/ekipmanlar/'})}
 <section id="kiralama-paketleri" class="bk-section shell"><div class="bk-section-intro"><p class="bk-kicker">Kiralama paketleri</p><h2>Saatlik, yarım gün ve tam gün stüdyo paketleri</h2><p>Kısa anlatım videoları ile çok kameralı prodüksiyonların hazırlık süresi ve ekipman ihtiyaçları farklıdır. Kullanım süresinin yanında pakete dahil olan kamera, ses ve ışık sistemlerini karşılaştır.</p></div>
 ${draftNote('Fiyatlar, süreler ve paket içerikleri örnektir. Nihai ekipman kapsamı, çekim tarihi ve ücret stüdyo tarafından teyit edilmelidir.')}
 ${packageCards()}</section>
 <section id="teklif" class="bk-band"><div class="shell bk-section"><div class="bk-builder">
 ${quoteControls()} ${quoteSummary()}
 </div><noscript><p class="bk-notice">Özelleştirme ve hesaplama için tarayıcında JavaScript etkin olmalıdır.</p></noscript><p id="bk-catalog-error" class="bk-notice" hidden role="alert"></p></div></section>
 <section class="shell bk-section">
 <div class="bk-section-intro"><p class="bk-kicker">Paket karşılaştırması</p><h2>Kiralama paketlerinin teknik kapsamı</h2><p>Paket seçerken yalnız süreyi değil, dahil olan kamera ve mikrofon sayısını da kontrol et. Reji ve teknik operatör ihtiyacın varsa kapsamlarını karşılaştır.</p></div>
 <div class="bk-table-scroll" tabindex="0" aria-label="Paket kapsamları tablosu"><table class="bk-compare"><caption>Stüdyo paketlerinin ${catalog.demo?'örnek ':''}teknik kapsamları</caption><thead><tr><th scope="col">Ekipman ve hizmet</th>${catalog.packages.map(p=>`<th scope="col">${esc(p.name)}</th>`).join('')}</tr></thead><tbody>
 ${compareEquipment.map(([label,cell])=>`<tr><th scope="row">${esc(label)}</th>${catalog.packages.map(p=>`<td>${esc(cell(p))}</td>`).join('')}</tr>`).join('')}
 </tbody></table></div></section>
 <section class="shell bk-section bk-faq-layout"><div class="bk-section-intro"><p class="bk-kicker">Fiyat rehberi</p><h2>Stüdyo kiralama ücretleri hakkında merak edilenler</h2><p>Kiralama süresi, çekim ekipmanı ve kayıt sonrası hizmetlerin toplam maliyete etkisi.</p><a class="bk-btn" href="/rezervasyon/">Talebini oluştur <span aria-hidden="true">→</span></a></div><div class="bk-faq">
 <details><summary>Stüdyo kiralama ücreti nasıl hesaplanıyor?</summary><p>Planlayıcıda paket ücreti, paketinin saatlik bedeli ile seçtiğin çekim süresinin çarpımıdır. Saatlik ek hizmetler süreyle, seans başına ücretlendirilen hizmetler ise adetle hesaplanır. Böylece ekipman seçimlerinin toplam tutara etkisini ayrı ayrı görebilirsin.</p></details>
 <details><summary>Yarım gün paketi kaç saat?</summary><p>Gösterilen örnek yarım gün paketi dört, tam gün paketi sekiz saat üzerinden hesaplanır. Birden fazla bölüm kaydedeceksen çekim, geçiş ve hazırlık sürelerini birlikte değerlendir. Planlayıcıda farklı bir çekim süresi seçtiğinde toplam tutar yeniden hesaplanır.</p></details>
 <details><summary>Kurgu ve kısa video hazırlama fiyata dahil mi?</summary><p>Ham kayıt teslimi yalnızca çekimde alınan görüntü ve ses dosyalarının teslimini ifade eder. Kurgu; bu kayıtların seçilmesi, sıralanması ve düzenlenmesi gibi ayrı bir çalışmadır. Temel kurgu ve sosyal medya için kısa klip hazırlama, örnek katalogda ek hizmet olarak listelenir.</p></details>
 <details><summary>Hesaplanan ücret kesin rezervasyon anlamına gelir mi?</summary><p>Hayır. Hesaplanan rakam çekim bütçeni planlamak içindir; müsaitlik ve kesin fiyat onayı değildir. Talep oluştururken ödeme alınmaz. Stüdyo, seçilen tarih ve teknik kapsamı değerlendirdikten sonra rezervasyon koşullarını teyit eder.</p></details></div></section>
 </div>`
};
