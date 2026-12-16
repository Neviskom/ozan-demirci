import { catalog, draftNote, pageHero, quoteControls, quoteSummary } from '../content/booking-shared.mjs';
export default {
 path:'/rezervasyon/',title:'Stüdyo Kiralama ve Çekim Rezervasyon Talebi | Stüdyo Kartal',
 description:'Kartal YouTube, podcast, green screen ve kurumsal video stüdyosu için çekim tarihini, paketini ve ekipmanlarını seçerek rezervasyon talebi oluştur.',
 image:'/assets/studio-blue.webp',styles:['/booking.css'],scripts:['/booking.js'],
 body:`<div class="bk-page" data-booking-page="reservation">
 <section class="bk-reservation-head"><div class="shell"><p class="bk-kicker">Çekim rezervasyonu</p><h1>Bir sonraki çekimin burada başlıyor.</h1><p>Çekim türünü, tarihini ve teknik ihtiyaçlarını belirle. Stüdyonun uygunluğu onaylandığında rezervasyonun kesinleşir.</p></div></section>
 <section class="shell bk-section bk-reservation-section">
 ${draftNote('Ekipman ve fiyatlar örnek olarak gösterilir. Bu form üzerinden iletilen talep kesin rezervasyon değildir.')}
 <div class="bk-reservation-grid">
 <div class="bk-reservation-main">
 ${quoteControls({compact:true})}
 <section class="bk-form-panel" aria-labelledby="bk-form-title"><div class="bk-section-intro"><p class="bk-kicker">Rezervasyon bilgileri</p><h2 id="bk-form-title">Çekim detaylarını paylaş</h2><p>Tercih ettiğin çekim tarihini belirt. İletişim bilgileri yalnız talep sunucusu bağlıysa istenir. İsteğe bağlı olarak belirtilmeyen alanlar zorunludur.</p></div>
 <p class="bk-notice" id="bk-form-mode" role="status" aria-live="polite">Talep bağlantısı kontrol ediliyor…</p>
 <form id="bk-reservation-form" action="/api/booking" method="post">
 <fieldset><legend>Çekim planı</legend><div class="bk-fields">
 <label class="bk-field">Çekim türü <span aria-hidden="true">*</span><select name="service" required><option value="youtube">YouTube / video çekimi</option><option value="podcast">Podcast çekimi</option><option value="green-screen">Green screen çekimi</option><option value="corporate">Kurumsal video</option><option value="other">Diğer çekim</option></select></label>
 <div class="bk-fields-two"><label class="bk-field">Tercih ettiğin tarih <span aria-hidden="true">*</span><input type="date" name="date" required></label><label class="bk-field">Başlangıç saati <span aria-hidden="true">*</span><input type="time" name="time" required step="900"></label></div><p class="bk-field-help">Saat dilimi: İstanbul (UTC+3). Tarih ve saat uygunluğu talep sonrasında doğrulanır.</p></div></fieldset>
 <fieldset id="bk-contact-fields" hidden disabled><legend>İletişim bilgileri</legend><div class="bk-fields"><label class="bk-field">Ad soyad <span aria-hidden="true">*</span><input type="text" name="name" autocomplete="name" minlength="2" maxlength="120" placeholder="Adın ve soyadın" required></label>
 <div class="bk-fields-two"><label class="bk-field">E-posta <span aria-hidden="true">*</span><input name="email" type="email" autocomplete="email" maxlength="254" placeholder="ornek@eposta.com" required></label><label class="bk-field">Telefon <span class="bk-optional">(isteğe bağlı)</span><input name="phone" type="tel" autocomplete="tel" maxlength="32" placeholder="05xx xxx xx xx"></label></div>
 <label class="bk-field">Çekim notu <span class="bk-optional">(isteğe bağlı)</span><textarea name="notes" rows="5" maxlength="1000" placeholder="Konuk sayısı, kayıt formatı, kurgu ve ekipman ihtiyaçların..."></textarea></label>
 <div class="bk-trap" aria-hidden="true"><label>Web sitesi<input name="website" type="text" maxlength="300" tabindex="-1" autocomplete="off"></label></div>
 <label class="bk-consent"><input type="checkbox" name="consent" required><span>Çekim talebimin değerlendirilmesi amacıyla iletişim bilgilerimin işlenmesine onay veriyorum. <a href="/gizlilik/">Kişisel veri bilgilendirmesini</a> okudum.</span></label></div></fieldset>
 <div class="bk-form-actions"><button class="bk-btn" type="submit" id="bk-submit" disabled>Çekim talebini gönder <span aria-hidden="true">↗</span></button><p id="bk-form-caption">Ödeme alınmaz. Talebin stüdyo onayıyla kesinleşir.</p></div>
 <p class="bk-notice" id="bk-booking-status" role="status" aria-live="polite" hidden></p>
 </form><noscript><p class="bk-notice">Rezervasyon talebi oluşturmak için JavaScript gerekli.</p></noscript>
 <section class="bk-result" id="bk-booking-result" hidden tabindex="-1" aria-labelledby="bk-result-title">
 <div class="bk-result-icon" aria-hidden="true">✓</div><h3 id="bk-result-title">Çekim talebin alındı.</h3><p id="bk-result-text">Rezervasyonun henüz onaylanmadı. Talep numaranı sakla.</p><p class="bk-reference"><span id="bk-result-label">Talep numarası</span> <strong id="bk-reference"></strong></p><pre id="bk-local-summary" class="bk-local-summary" hidden></pre><p id="bk-confirm-total"></p>
 <div class="bk-actions"><button class="bk-btn" id="bk-copy-reference" type="button">Talep numarasını kopyala</button><a class="bk-text-button" href="/">Ana sayfaya dön →</a></div><p id="bk-copy-status" role="status"></p></section></section>
 </div>
 <div>${quoteSummary({booking:true})}
 <div class="bk-steps"><h3>Talep sonrası ne olur?</h3>
 <ol><li><strong>Talebin kaydedilir</strong><p>Çekim bilgilerinle birlikte talep numarası oluşturulur.</p></li><li><strong>Uygunluk değerlendirilir</strong><p>Seçtiğin tarih, ekipman ve süre kontrol edilir.</p></li><li><strong>Rezervasyon teyidi</strong><p>Kesin kapsam, fiyat ve tarih karşılıklı olarak onaylandığında planın tamamlanır.</p></li></ol></div>
 </div></div><p class="bk-notice" id="bk-catalog-error" role="alert" hidden></p></section>
 <section class="bk-band"><div class="shell bk-section bk-reservation-foot"><div><h2>Çekim alanını henüz seçmedin mi?</h2><p>Stüdyo alanlarını keşfet, formatına uygun kurulumu belirle.</p></div><a class="bk-btn" href="/studyo-turu/">Stüdyo turuna çık <span aria-hidden="true">↗</span></a></div></section>
 </div>`
};
