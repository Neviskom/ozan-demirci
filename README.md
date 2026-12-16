# Stüdyo Kartal — web sitesi

YouTube, podcast, Green Screen ve kurumsal video çekimleri için çok sayfalı, görsel odaklı stüdyo vitrini. Mobil uyumlu arayüz, panoramik konsept turu, düzenlenebilir ekipman kataloğu, paket fiyatı hesaplama, rezervasyon talebi, hizmet sayfaları ve blog içerikleri içerir.

**Bu sürüm bir geliştirme/inceleme sürümüdür.** Adres, ekipman, fiyat, fotoğraflar ve çalışma markası örnektir. İşletme bilgileri doğrulanmadan yayınlanmamalıdır. Panoramik içerik gerçek stüdyo ölçümü ya da gerçek mekân fotoğrafı olarak sunulmaz.

## Proje düzeni

GitHub deposunun kökündeki `index.html`, bölüm klasörleri, `assets/`, CSS ve JavaScript dosyaları GitHub Pages'in derleme yapmadan gösterebildiği statik çıktıdır. Ana dalı, özel alan adı `CNAME` dosyasını ve mevcut Pages ayarlarını değiştirmeyin. Bu geliştirme dalı ana dala alınmadığı sürece canlı siteye otomatik yansımaz.

`app/` altında bütün kaynak ve Node.js hizmeti bulunur:

- `app/src/pages/`: her sayfanın içeriği, SEO başlığı ve açıklaması.
- `app/src/content/`: ortak sayfa içerikleri ve şablon yardımcıları.
- `app/public/`: yerel önizleme için üretilen statik site, katalog, görseller ve istemci kodu.
- `app/scripts/build.mjs`: sayfa kaynaklarından statik çıktı oluşturur.
- `app/scripts/sync-pages.mjs`: yalnızca taramaya kapalı önizleme dosyalarını depo köküyle eşitler; `CNAME` ve `.nojekyll` değişmez.
- `app/server.mjs`, `app/quote.mjs`: gerçek talep alma API'si, fiyat doğrulaması ve yetki korumalı yönetim ekranı.
- `app/tests/`: otomatik testler.
- `app/scripts/prepare-release.mjs`: doğrulanmış işletme bilgileriyle izole yayın paketi üretir; kendi başına dağıtım yapmaz.

## Yerelde çalışma

Node.js 20 veya daha yeni bir sürüm önerilir. Depo kökünde:

```bash
cd app
npm run build
npm start
```

Uygulama: http://127.0.0.1:3000/

Geliştirmekte olduğunuz proje dizini doğrudan `app/` ise ilk `cd app` adımını atlayın. Statik sayfaları doğrudan `file://` ile açmak yerine HTTP sunucusundan açın; kökten başlayan bağlantılar yerel HTTP köküne göre çalışır.

Yönetim ekranı için güçlü, benzersiz bir parola ile ortam değişkenlerini ayarlayın. `.env.example` yalnızca örnektir ve otomatik yüklenmez. Node.js 20.6+ ile:

```bash
cp .env.example .env
# .env dosyasındaki ADMIN_PASSWORD değerini güçlü ve benzersiz bir parola ile değiştirin.
node --env-file=.env server.mjs
```

- Yönetim: http://127.0.0.1:3000/admin
- Sağlık kontrolü: http://127.0.0.1:3000/api/health

Yönetim için parola tanımlanmazsa yönetim ekranı kapalıdır. `.env`, müşteri verileri ve gerçek işletme konfigürasyonları Git'e eklenmemelidir.

## Rezervasyon ve fiyatlar

1. Ziyaretçi çekim türünü, istediği paketi, süreyi ve ek ekipmanları seçer; toplam ücret hesaplanır.
2. Rezervasyon sayfasında tarih, saat, iletişim bilgileri ve çalışma notunu girer.
3. **Node.js sürümü** geçerli talebi İstanbul saat dilimine göre doğrular; ücreti katalogdan yeniden hesaplar, güvenli veri dizinine saklar ve talep referansı döner.
4. İşletme yetkilisi yetki korumalı yönetim ekranında talebi kontrol eder ve müşteriyle iletişime geçer.

Bu sistem **otomatik takvim uygunluğu, ödemenin alınması veya kesin rezervasyon onayı** sağlamaz. GitHub Pages yalnızca statik dosya hizmeti verdiği için Node API'sini ve yönetim ekranını çalıştırmaz. Statik vitrinde seçim ve hesaplama önizlenebilir; gerçek kayıt için Node hizmeti veya onaylı başka bir işlem sunucusu gerekir.

Fiyatlar, stok/ekipman sınıfları ve paket sınırları `public/catalog.json` dosyasındadır. Katalog değişikliklerinden sonra kaynak açıklamalarını ve statik çıktıyı kontrol edin, sürüm kimliğini değiştirin, `npm run build` ile derleyin ve testleri çalıştırın. Katalog verileri istemcide gösterilse bile sunucu yalnızca geçerli kimlik, adet ve süreyi kabul eder; istemcinin gönderebileceği bir fiyatı doğru saymaz.

## Test

```bash
npm run build
npm run check
npm test
# Yalnızca depo içindeki app/ klasöründe:
npm run pages:sync
npm run pages:check
```

Testler, geçici veri dizinlerinde çalışır; müşteri kaydı oluşturmaz. Sayfa manifesti, sayfa yolları, SEO başlık ve açıklamaları, kaynaklar, iç bağlantılar, fiyat hesapları, rezervasyon validasyonu, kaynak gizliliği, hız sınırı ve yönetim girişini denetler.

Tarayıcı kontrolleri için Playwright ve Chromium isteğe bağlıdır. Geliştirme ortamında kurulum gerekiyorsa `npm install --no-save playwright` ve `npx playwright install chromium` çalıştırın. Uyumlu bir Chromium varsa `CHROMIUM_PATH` ortam değişkenini gerçek tarayıcı ikilisine yönlendirin. Tarayıcı ikilisi bulunmayan ortamda görsel test otomatik atlanır; sunucu testlerinin başarılı olması piksel/ekran doğrulaması anlamına gelmez.

## SEO ve yayın

İnceleme sürümü kasıtlı olarak `noindex,nofollow` ve `robots.txt` ile taramaya kapalıdır. Node hizmeti ayrıca `X-Robots-Tag` başlığını gönderir. Yapılandırılmış gerçek işletme verisi, canonical URL ve canlı sitemap yalnızca doğrulanmış yayın paketine eklenir.

Claude için depo kökündeki `CLAUDE-YAYIN-DENETIMI.md` dosyasındaki geçiş kontrol listesini izleyin. GitHub Pages kökündeki önizleme çıktısı, gerçek rezervasyon API’sinin yerine geçmez.

Yayın öncesi:

- Marka, gerçek şirket unvanı, adres, telefon, e-posta ve HTTPS alan adı.
- İşletmeye ait veya yetkili stüdyo fotoğrafları, gerçek ekipman envanteri ve paket bedelleri; ücret/KDV, süre, ödeme, değişiklik ve iptal koşulları.
- İşletme tarafından onaylanmış kişisel veri işleme ve saklama süreçleri ile veri bilgilendirme metni.
- Gerçek çalışma saatleri, talep takibi ve zamanlama sorumlusu.

Bu bilgiler kesinleşince kaynak sayfalardaki içerik/işletme bilgileri güncellenmeli, gerçek ekipman ve fiyatlar `public/catalog.json` içine işlenmeli; katalog sürümü değiştirilip `demo:false` yapılmalıdır. `launch-config.example.json` dosyasını **Git'e eklemeden** `launch-config.json` olarak çoğaltın ve gerçek bilgilerle doldurun. Onay seçeneklerini yalnızca ilgili inceleme gerçekten tamamlandıysa açın. Gerçek gizlilik metnini kaynak sayfaya ekleyip derlemeyi ve testleri yenileyin.

```bash
npm run release:prepare
```

Bu komut doğrulanmış alan adı, adres, iletişim, fiyat ve işletme/gizlilik onayları olmadan çalışmaz. `release/` klasöründe ayrı bir yayın adayı hazırlar; mevcut GitHub dalını, özel alan adını ve canlı siteyi değiştirmez. Doğrulama sonrası sayfaların canonical, OG, sitemap ve şema verileri oluşturulur. Konsept görsel işletmeye ait gerçek fotoğraf gibi LocalBusiness şemasına dahil edilmez.

## Node hizmeti için canlı altyapı önerisi

Gerçek talep almak için Node.js hizmetini ayrı güvenli sunucuda veya mevcut barındırma altyapısında çalıştırın. Uygulama portunu doğrudan internete açmayın. HTTPS, reverse proxy ve süreç yöneticisi (örneğin systemd) ile hizmeti ayakta tutun.

Sunucuya `PORT`, `HOST=127.0.0.1`, kalıcı `DATA_DIR`, güçlü `ADMIN_PASSWORD` ve işletmenin gerçek HTTPS kökü olan `PUBLIC_ORIGIN` tanımlanır. Veri dizini web kökü dışında, yalnızca uygulama kullanıcısının erişebileceği şekilde tutulmalı ve düzenli güvenli yedeklenmelidir. Reverse proxy kullanılıyorsa yalnızca doğrudan güvenilir proxy IP'sini `TRUST_PROXY_IP` olarak ayarlayın; proxy, istemciden gelen sahte forwarding başlıklarına güvenmemelidir. Aynı HTTPS kökünden site, `/api/booking`, `/api/health` ve `/admin` çalıştırılmalıdır.

Canlı erişim, HTTPS, gerçek tarih/ücret koşulları, yetkilendirme, spam koruması, talep saklama ve silme süreçleri, görsel kalite ve mobil kullanılabilirlik işletme tarafından test edilmeden yayın yapılmamalıdır.
