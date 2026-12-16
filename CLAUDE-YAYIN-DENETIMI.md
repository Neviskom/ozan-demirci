# Stüdyo Kartal — Claude yayın öncesi teslimi (16 Aralık 2026)

## Dal ve yayın sınırı

- Depo: Neviskom/ozan-demirci
- İnceleme dalı: chatgpt/studyo-kartal-premium-20261216, taslak PR #1.
- Var olan GitHub Pages özel alan adı CNAME: ozan.neydiney.com.tr. Bunun nihai müşteri alan adı olduğu varsayılmamalı. Mevcut main, CNAME ve Pages ayarlarına dokunulmadı.
- Kök statik önizleme app/public ile eşitlendi; kök HTML ve app/public taramaya kapalıdır (noindex/nofollow + robots). Kod incelemeden ve gerçek işletme verileri girilmeden main'e birleştirme/dağıtım yapma.
- Kullanıcı son yayın yetkisini Claude'a ayırdı. Bu paket teknik yayın adayıdır; gerçek müşteri kabulü ve son altyapı onayı bekler.

## Kapsam ve denetim

- 29 sayfa: ana sayfa, 7 ayrı SEO hizmet açılış sayfası, 10 özgün blog rehberi, hizmet dizini, ekipman, fiyat, rezervasyon, tur, SSS, hakkımızda, iletişim, veri bilgilendirmesi ve 404.
- Özgün title, açıklama ve H1, Türkçe HTML lang, iç bağlantılar ve görsellerin alt öznitelikleri, 404 durum kodu, 308 tekil rota yönlendirmeleri.
- İndekslenebilir canlı sayfalar için canonical, OG ve Twitter kartları, WebSite, LocalBusiness, Service, Article ve BreadcrumbList JSON-LD; onaylı pakette sitemap 26 rotadan oluşur; 404, rezervasyon, veri bilgilendirmesi hariç.
- Son bağlı Chromium mobil doğrulaması: 29 rota × iki ekran (320 ve 390 px, toplam 58 yükleme). Tümünde yatay taşma, H1 taşması ve yüklenemeyen görsel denetimi temiz. Önceki gizlilik H1 taşması düzeltilmiş. 390 px ekipman kartı 372 px, açıklaması 348 px; blog metin alanı 372 px. Blog tarih/okuma süresi mobilde gizli. Menü akordeonu, kartları ve kapanış klavyeyle doğrulandı; bağlı tarayıcıdaki sonraki fare tıklaması otomasyon bağlantısı zaman aşımına takıldı, gerçek mobil dokunma kontrolü Claude tarafından tekrarlanmalı. Ekipman sayfası elle ekran görüntüsünde de incelendi.
- Otomatik: scratch ve Mac yerel kopyada build başarılı; pages:check 77 statik dosya eşitliğini doğruladı. 50 JS kaynak dosyası sözdizimi hatasız, 14 testten 13 başarılı, bir Playwright senaryosu bağımsız çalışma ortamında Chromium, Mac kopyasında Playwright eksik olduğu için atlandı. Gerçek bağlı tarayıcıda ekran kontrolleri ayrıdır. Test verileri geçici dizinlerde tutulur.
- Manşet ışık efekti: ilk noktaya girişte de mavi ışık ve vurgu başlar; sonraki 3 saniyelik geçişler korunur. İlk giriş, yeniden açılış, tek görünür nokta ve azaltılmış hareket tercihleri için iki yeni otomatik test başarılı.
- Tam 29 sayfalı izole fixture ile release üretimi, 26 canonical sitemap rotası ve JSON-LD test edildi. Fixture alan adı/adres/iletişim değerleri üretim verisi değildir; çıktı atılır.

## Gerçek iş bilgileri — yayın engelleri

1. Marka ve yasal işletme unvanı, gerçek adres (mahalle/sokak/kapı no, posta kodu), telefon, e-posta, yayın HTTPS alan adı. Gerçek harita ve çalışma saatleri varsa ekle.
2. Envanter, kamera/mikrofon/lens/ışık modelleri, adet, kiralama bedeli, süre kapsamı, KDV dahil/hariç, iptal/değişiklik, teslim ve ödeme şartları. Şu an demo katalog; onaydan sonra app/public/catalog.json ve kaynak içeriklerini güncelle. Katalog sürümünü değiştir; demo:false yalnız teyit sonunda.
3. Yapay zekâ ile oluşturulan stüdyo ve panorama görselleri konsepttir; gerçek mekân fotoğrafı olarak sunma. Gerçek fotoğraf ve panorama geldiğinde değiştir, alt metinlerini doğrula. Konsepti kullanacaksa müşterinin görebileceği şekilde açık tut ve işletme onayı al.
4. Gerçek veri sorumlusu, iletişim, saklama ve silme süreci ile onaylanmış veri bilgilendirme metnini app/src/pages/privacy.mjs içine yaz. Üretim formunu bundan önce açma.
5. Fiyat örneği, taslak, konsept metinleri, gösterilen özelliklerin gerçek işletmede olup olmadığı: tüm sayfalarda hem görünen içerik hem meta verilerini kontrol et. Sahte değerlendirme, puan, konum, kapasite, ödeme garantisi ekleme.
6. Repo içine .env, gerçek müşteri verisi, launch-config.json, yönetici parolası koyma.

## Yayın yolu

GitHub Pages sadece statik vitrin sunabilir. Bu projede gerçek çekim talebini saklamak ve yönetmek için Node sunucusu gerekiyor; Pages üzerinden API ve admin çalışmaz. Otomatik uygunluk, ödeme ve kesin rezervasyon yok; yalnızca talep ve yetkilinin sonradan onayı var.

Önizleme:
```bash
cd app
npm run build
npm run check
npm test
npm run pages:sync
npm run pages:check
```

Gerçek yayın:
- Onaylı işletme verileri girildikten sonra launch-config.example.json dosyasını yerelde launch-config.json olarak çoğalt; gerçek metin, fotoğraf ve katalog onaylarından sonra işaretleri aç.
- npm run build && npm run check && npm test
- npm run release:prepare : ayrı release/ üretir; repo kökünü/Pages'i otomatik değiştirmez.
- Node 20+ veya güncel LTS, güvenli HTTPS reverse proxy, HOST=127.0.0.1, kalıcı DATA_DIR (public dışında), PUBLIC_ORIGIN gerçek HTTPS kökü, güçlü ADMIN_PASSWORD, süreç yöneticisi, yedekleme ve erişim sınırları.
- Gerçek Node dağıtımında NODE_ENV=production ile **release/** dizininden çalıştır; kök statik demo veya app/ önizleme üzerinden değil.
- Yayın öncesi HTTPS, 200/404/308, robots.txt ve sitemap.xml, canonical ve OG URL, gerçek içerik, web ve mobil tarayıcı, hatalı/başarılı talep, admin yetkisi ve form kayıt kontrolü. Test talebini belirgin şekilde işaretle ve işletme sürecine göre temizle.
- Yayın sonrasında Search Console'a doğrulanmış alan adı ile sitemap gönder, indeksleme/404 ve Core Web Vitals izle. Canlı alan adı, sunucu ve gerçek veriler henüz onaylanmadığından canlı Google ölçümü veya sıralama garantisi verilmemiştir.


## Ek denetim: yönetim paneli ve ödeme

- Aynı geliştirme dalında `app/admin/` eklendi. Filom/Comducom yönetim yaklaşımı bağımsız Node altyapısına uyarlandı; ortak veritabanına veya diğer sitelere müdahale edilmedi.
- Canlıda statik Pages yerine kalıcı DATA_DIR ile Node + HTTPS gerekir. `/admin`, `/api/admin/*` güçlü benzersiz yönetici parolasıyla korunur; yönetim ve özel ödeme sayfasında noindex/no-store. `ADMIN_PASSWORD` boşsa panel kapalıdır. Canlı sırrı Git'e konmamalı.
- Sayfa metin/görsel/SEO, ortak menü, medya, fiyat/ekipman taslağı, rezervasyon onayı, ödeme ayarı, yayın ve revizyon işlemlerini doğrula. Son 200 talep panelde görünür; tüm kayıtlar özel ledger'da saklanır.
- Mevcut 29 rota düzenlenir. Yeni blog/sayfa rotası bu sürümde kaynak kodla eklenir. İrtibat detayları ve yasal içerik gerçek işletme onayı gerektirir.
- Onaylı rezervasyondan önce ödeme istenmez. Örnek IBAN geçersizdir. Katalog demo veya yayın paketi onaysız ise kart/havale kapalı. Kart sağlayıcı adapter sözleşmesi `app/README.md` içindedir; gerçek sanal POS bağlantısı, sandbox, webhook mutabakatı, iade ve işletme hesabı ayrıca doğrulanmalıdır. Ham kart bilgisi uygulamaya girilmez.
- `npm run build`, `npm run check`, `npm run pages:check`, `npm test` komutlarını gerçek varlıklarla çalıştır; CMS ve ödeme testlerini incele. Özel verinin public dizininde bulunmadığını ve mevcut SEO/yayın kapısının çalıştığını yeniden kontrol et.
- Ana dal, CNAME, canlı site, diğer projeler ve sağlayıcı hesapları bu değişiklik kapsamında değiştirilmez.
