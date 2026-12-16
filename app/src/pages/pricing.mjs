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
 path:'/fiyatlar/',title:'Kartal Kiralık Stüdyo Fiyatları ve Çekim Paketleri | Stüdyo Kartal',
 description:'Saatlik, yarım günlük ve tam günlük YouTube ve podcast stüdyo kiralama paketlerini karşılaştır. Çekim süreni, ek ekipmanını ve tahmini tutarı hesapla.',
 image:'/assets/studio-podcast.webp',styles:['/booking.css'],scripts:['/booking.js'],
 body:`<div class="bk-page" data-booking-page="pricing">
 ${pageHero({kicker:'Stüdyo kiralama fiyatları',title:'İhtiyacına göre planla, bütçeni baştan bil.',description:'Çekimin süresini, kamera ve mikrofon ihtiyacını belirle. Sana uygun stüdyo paketini seç ve tahmini maliyeti tek ekranda hesapla.',image:'/assets/studio-podcast.webp',alt:'Ahşap panelli, profesyonel mikrofonlu podcast stüdyo konsepti',link:'#kiralama-paketleri',cta:'Paketleri karşılaştır',secondary:'Ekipman kataloğu',secondaryLink:'/ekipmanlar/'})}
 <section id="kiralama-paketleri" class="bk-section shell"><div class="bk-section-intro"><p class="bk-kicker">Kiralama paketleri</p><h2>Her çekim için farklı bir plan</h2><p>Temel YouTube çekiminden tam günlük prodüksiyona kadar kapsam ve süreyi karşılaştır.</p></div>
 ${draftNote('Fiyatlar ve paket içerikleri örnektir. Kesin ücret, çekim kapsamı ve stüdyo onayından sonra belirlenir.')}
 ${packageCards()}</section>
 <section id="teklif" class="bk-band"><div class="shell bk-section"><div class="bk-builder">
 ${quoteControls()} ${quoteSummary()}
 </div><noscript><p class="bk-notice">Özelleştirme ve hesaplama için tarayıcında JavaScript etkin olmalıdır.</p></noscript><p id="bk-catalog-error" class="bk-notice" hidden role="alert"></p></div></section>
 <section class="shell bk-section">
 <div class="bk-section-intro"><p class="bk-kicker">Paket karşılaştırması</p><h2>Paketine neler dahil?</h2><p>Temel ekipman dağılımını tek bakışta gör. İhtiyaç duyduğun ilave hizmetleri yukarıdaki planlayıcıdan seçebilirsin.</p></div>
 <div class="bk-table-scroll" tabindex="0" aria-label="Paket kapsamları tablosu"><table class="bk-compare"><caption>Stüdyo paketlerinin ${catalog.demo?'örnek ':''}teknik kapsamları</caption><thead><tr><th scope="col">Ekipman ve hizmet</th>${catalog.packages.map(p=>`<th scope="col">${esc(p.name)}</th>`).join('')}</tr></thead><tbody>
 ${compareEquipment.map(([label,cell])=>`<tr><th scope="row">${esc(label)}</th>${catalog.packages.map(p=>`<td>${esc(cell(p))}</td>`).join('')}</tr>`).join('')}
 </tbody></table></div></section>
 <section class="shell bk-section bk-faq-layout"><div class="bk-section-intro"><p class="bk-kicker">Fiyat rehberi</p><h2>Çekimini doğru bütçele</h2><p>Stüdyo süresi, kamera ve ses ihtiyacı ile düzenleme kapsamı fiyat üzerinde etkili olabilir.</p><a class="bk-btn" href="/rezervasyon/">Talebini oluştur <span aria-hidden="true">→</span></a></div><div class="bk-faq">
 <details><summary>Stüdyo kiralama ücreti nasıl hesaplanıyor?</summary><p>Temel tutar, seçtiğin paketin saatlik ücreti ile çekim süresinin çarpımıdır. Saatlik ve seanslık ek ekipman ya da hizmetler toplam tutara ayrıca eklenir.</p></details>
 <details><summary>Yarım gün paketi kaç saat?</summary><p>Örnek katalogda yarım gün 4 saat, tam gün 8 saat üzerinden planlanır. Planlayıcı üzerinden farklı bir süre seçebilir ve toplam tutarı görebilirsin.</p></details>
 <details><summary>Kurgu ve kısa video hazırlama fiyata dahil mi?</summary><p>Ham kayıt ve kurgu aynı hizmet değildir. Örnek katalogda temel video kurgusu ve kısa video klipleri, talebe göre ek hizmet olarak seçilebilir.</p></details>
 <details><summary>Hesaplanan ücret kesin rezervasyon anlamına gelir mi?</summary><p>Hayır. Hesaplanan tutar tahminidir. Tarih uygunluğu, kapsam ve fiyat stüdyo tarafından teyit edilir. Form üzerinden talep oluştururken ödeme alınmaz.</p></details></div></section>
 </div>`
};
