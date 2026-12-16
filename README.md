# Ozan Demirci

`https://ozan.neydiney.com.tr` adresinde yayınlanacak site.

## Yerelde görüntüleme

```bash
python3 -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000` adresini aç.

## Canlıya alma adımları

1. **GitHub deposu:** Bu klasör GitHub'a gönderilir (depo herkese açık olmalı; ücretsiz planda GitHub Pages yalnızca açık depolarda çalışır).
2. **GitHub Pages:** Depo ayarlarında Pages kaynağı `main` dalı, kök dizin (`/`) seçilir. Alan adı `CNAME` dosyasından otomatik okunur.
3. **DNS (Cloudflare, neydiney.com.tr):** Şu kayıt eklenir:

   | Tür   | Ad     | Hedef                    | Proxy                  |
   |-------|--------|--------------------------|------------------------|
   | CNAME | `ozan` | `neviskom.github.io` | Kapalı (yalnızca DNS) |

   Proxy, GitHub sertifikayı verene kadar kapalı kalmalı; yoksa HTTPS sertifikası alınamaz.
4. **HTTPS:** DNS yayıldıktan sonra Pages ayarlarında "Enforce HTTPS" işaretlenir.

## ChatGPT ile çalışma

Depo GitHub'a gönderildikten sonra ChatGPT'de GitHub bağlantısı açılır ve bu depoya erişim verilir. ChatGPT'nin uyacağı kurallar [AGENTS.md](AGENTS.md) dosyasındadır.
