import {servicePage} from '../content/service-template.mjs';
export default servicePage({
  path:'/kiralik-cekim-studyosu/',
  title:'Kartal Saatlik ve Günlük Çekim Stüdyosu',
  description:'Kartal kiralık çekim stüdyosu: saatlik, yarım gün ve günlük çekim planı, ekipman seçimleri ve stüdyo kiralama fiyatlarını karşılaştır.',
  h1:'Kiralık çekim stüdyosu. Setin hazır, planın senin.',
  lead:'İçerik ajansları, kreatif ekipler ve bağımsız üreticiler için doğru alanı ve ihtiyacına göre ekipman içeren bir kiralama planını seç.',
  eyebrow:'Stüdyo kiralama · Kartal',service:'other',
  image:'/assets/studio-blue.webp',alt:'Kamera, ışık ve set dekoru bulunduran kiralık çekim stüdyosu konsepti',
  facts:[['Süre','Saatlik / yarım / tam gün'],['Kullanım','Bireysel veya ekipli'],['Bütçe','Paket + ek ekipman']],
  intro:{title:'Bir çekim stüdyosu kiralarken sadece saate bakma',paragraphs:[
    'Kiralık çekim stüdyosu araştıran bir içerik üreticisi için en önemli karar, projenin gerektirdiği çekim ortamını belirlemektir. Saatlik ücret faydalı bir karşılaştırma noktasıdır ancak temel ekipman, ışık, ses, operatör, dekor değişimi ve teslim kapsamı da toplam bütçeyi etkiler. Kartal’da bir stüdyo ararken bu başlıkları aynı plan üzerinde değerlendirmek daha doğru seçim yapmanı sağlar.',
    'Tek kişinin kamera önü anlatımı için bir saatlik hızlı çekim yeterli olabilir. Birden fazla video veya konukla çalışan ekipler ise kurulum, prova, tekrar ve molaları hesaba kattığında yarım gün ya da tam gün kiralama seçeneğine ihtiyaç duyabilir. Hazırlık süresinin kiralama kapsamında nasıl ele alındığını rezervasyon öncesinde netleştirmek önemlidir.',
    'Kendi kamera ve ses ekipmanın varsa uyumlu bağlantılar ile kurulum ihtiyacını önceden paylaş. Stüdyo ekipmanını kullanmayı tercih ediyorsan örnek katalogdaki kamera, mikrofon, ışık, teknik operatör ve kurgu seçeneklerini incele. Böylece gereksiz bir paket yerine gerçekten ihtiyacın olan kapsamı seçebilirsin.'
  ]},
  context:{title:'Doğru paketi bul',description:'Fiyat sayfasında süre ve ekipman kombinasyonlarını karşılaştırmadan önce şu bilgileri hazırla.',list:['Çekim süresi ve hazırlık payı','Ekipteki kişi ve konuşmacı sayısı','Getireceğin ve ihtiyaç duyduğun ekipman','Kaydın teslim ve düzenleme kapsamı']},
  formats:{title:'Kiralama biçimini projenin akışına uydur',description:'Tek bir fiyat üzerinden değil, gerçek kullanım süren üzerinden karar ver.',cards:[
    ['Saatlik kiralama','Kısa anlatım, tek bölüm veya küçük ürün tanıtımı için kontrollü bir zaman planı. Kurulum ve ses kontrolünü toplam süreye dahil etmeyi unutma.'],
    ['Yarım gün kiralama','Birkaç bölüm, birden fazla konuk veya dekor değişimine zaman ayırmak gereken işler için örnek bir orta süre planı.'],
    ['Tam gün kiralama','Seri içerikler, daha büyük ekipler veya uzun çekim akışı olan projelerde daha geniş bir zaman blokunu değerlendirebilirsin.']
  ]},
  setup:{title:'İhtiyacın olan ekipman kadarını planla',image:'/assets/equip-blue-camera.webp',alt:'Kiralık çekim alanında profesyonel kamera ve tripod konsepti',description:'Örnek paketler farklı kamera, mikrofon, aydınlatma ve ek hizmet seçenekleri içerir. Paket içeriğini ekipman sayfasından karşılaştırıp seçimlerini fiyat hesabına ekleyebilirsin.',items:[
    ['Temel kurulum','Kamera, tripod, mikrofon ve temel ışık'],['Ek donanım','İlave kamera, ses veya dekor ışığı seçenekleri'],['Teknik destek','Operatör veya çok kamera reji seçeneği'],['Post prodüksiyon','Temel kurgu ve kısa video düzenleme seçenekleri']
  ]},
  workflow:{title:'Stüdyonu dört adımda seç',description:'Çekim türünü belirledikten sonra rezervasyon ve ekipman seçimleri daha net olur.',steps:[
    ['Formatını belirle','YouTube, podcast, green screen, röportaj veya diğer çekimlerden uygun olanı seç.'],
    ['Alanı ve ekipmanı incele','Stüdyo turu ve ekipman sayfasıyla ihtiyaçlarını karşılaştır.'],
    ['Süre ve bütçeyi hesapla','Paket süresini, ek ekipman ve hizmet adedini fiyat hesabı üzerinden seç.'],
    ['Talep gönder','Tarih, saat ve iletişim bilgilerinle rezervasyon talebi oluştur; uygunluk teyidini bekle.']
  ]},
  faq:{title:'Stüdyo kiralarken merak edilenler',description:'Fiyatı ve çekim süresini belirleyen temel ayrıntılar.',items:[
    ['Stüdyo kiralama fiyatına ekipman dahil mi?','Paketler farklı örnek ekipman listeleri içerir. İhtiyaç duyduğun ek kamera, mikrofon veya hizmetlerin ücretini hesaplama ekranından ayrı takip edebilirsin.'],
    ['En az kaç saat kiralama yapabilirim?','Örnek katalog bir saatten başlayan seçenekler sunar. Kurulum, test ve çekim hazırlığının toplam sürede nasıl değerlendirileceği talep sırasında teyit edilir.'],
    ['Kendi ekibimle stüdyo kiralayabilir miyim?','Kendi ekibinle ve ekipmanınla gelmeyi düşünüyorsan kişi sayısını, donanım ve bağlantı ihtiyaçlarını rezervasyon notlarında paylaş. Alan ve teknik uyumluluk proje bazında değerlendirilir.'],
    ['Rezervasyon talebi gönderince stüdyo kesinleşir mi?','Hayır. Form ilettiğinde bir rezervasyon talebi oluşturulur. Tarih, saat, ekipman ve nihai koşullar işletme tarafından onaylandıktan sonra rezervasyon kesinleşir.'],
    ['Stüdyoyu çekimden önce görebilir miyim?','Sitedeki panoramik tur, konsept stüdyo alanını incelemeni sağlar. Gerçek mekân ziyareti koşulları ve müsaitlik işletmeyle ayrıca teyit edilmelidir.']
  ]},
  related:['/youtube-studyosu/','/podcast-studyosu/','/green-screen-studyosu/'],
  cta:{title:'Projene uygun stüdyo kiralama planını oluştur.',description:'Saat, kişi sayısı ve ekipman tercihlerini belirleyerek bütçeni hesapla ve rezervasyon talebini gönder.'}
});
