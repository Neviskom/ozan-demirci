# Çalışma talimatları (ChatGPT / Codex ve diğer yapay zekâ araçları için)

Bu depo **Ozan Demirci** sitesidir ve `https://ozan.neydiney.com.tr` adresinde yayınlanır.

## Yayın nasıl çalışır

- Site GitHub Pages ile yayınlanır: `main` dalının kök dizini doğrudan canlıya çıkar.
- `main` dalına giren her commit birkaç dakika içinde canlı siteye yansır. Derleme adımı yoktur.
- Bu yüzden değişiklikleri ayrı bir dalda yap ve pull request aç; doğrudan `main` dalına push etme.

## Dokunulmaması gereken dosyalar

- `CNAME` — alan adını (`ozan.neydiney.com.tr`) tutar. Silinirse veya değişirse site alan adından düşer.
- `.nojekyll` — GitHub'ın dosyaları olduğu gibi sunmasını sağlar.

## Yapı

- `index.html` — ana sayfa (şu an "hazırlanıyor" sayfası).
- `assets/` — CSS, JavaScript, görseller.
- Yeni sayfalar kök dizine `sayfa-adi.html` veya `sayfa-adi/index.html` olarak eklenir.

## Kurallar

- Saf HTML, CSS ve JavaScript kullan; derleme gerektiren bir araç (React, Vite vb.) eklenecekse önce depo sahibine sor, çünkü yayın ayarının değişmesi gerekir.
- Dosya yollarını göreli yaz (`assets/style.css`), kök dizinden başlatma zorunlu değilse `/` ile başlatma.
- Sayfa dili Türkçe: `<html lang="tr">`, UTF-8.
- Sayfalar telefonda da düzgün görünmeli.
- Depoya parola, API anahtarı veya kişisel veri koyma; depo herkese açıktır.
- `index.html` içindeki `<meta name="robots" content="noindex">` satırı site gerçekten yayına hazır olunca kaldırılır.
