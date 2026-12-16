import {servicePage} from '../content/service-template.mjs';
export default servicePage({
  path:'/kiralik-cekim-studyosu/',
  title:'Kartal Saatlik ve Günlük Çekim Stüdyosu',
  description:'Kartal kiralık çekim stüdyosu: saatlik, yarım gün ve günlük çekim planı, ekipman seçimleri ve stüdyo kiralama fiyatlarını karşılaştır.',
  h1:'Kartal Kiralık Çekim Stüdyosu',
  lead:'Saatlik, yarım günlük ve tam günlük stüdyo seçeneklerini çekim sürene göre karşılaştır. İhtiyacın olan kamera, ses, ışık ve teknik destek kapsamını belirleyerek bütçeni planla.',
  eyebrow:'Stüdyo kiralama · Kartal',service:'other',
  image:'/assets/studio-blue.webp',alt:'Kamera, ışık ve set dekoru bulunduran kiralık çekim stüdyosu konsepti',
  facts:[['Süre','Saatlik / yarım / tam gün'],['Kullanım','Bireysel veya ekipli'],['Bütçe','Paket + ek ekipman']],
  intro:{title:'Saatlik ve günlük stüdyo kiralama seçenekleri',paragraphs:[
    'Kartal’da kiralık çekim stüdyosu ararken saatlik ücretin yanında paketteki ekipman ve hizmetleri de karşılaştır. Kamera, mikrofon, ışık, dekor düzeni, operatör ve teslim kapsamı toplam bütçeyi etkiler. Tek video için gereken çekim süresi ile bir ajansın aynı gün içerisinde art arda hazırlayacağı içeriklerin kapsamı farklı olabilir.',
    'Kısa bir kamera önü anlatımında saatlik kiralama uygun bir başlangıç seçeneğidir. Birden fazla video, konuk veya farklı dekorla çalışacaksan ses kontrolü, prova, set değişimi, tekrar çekimler ve molalar için ek süre bırak. Yarım gün ve tam gün seçeneklerini bu sürelerin toplamına göre incele.',
    'Kendi kamerasıyla gelen bir prodüksiyon ekibi ile kamera ve ses donanımına ihtiyaç duyan bağımsız içerik üreticisinin teknik gereksinimleri farklıdır. Mevcut donanımını, bağlantı türünü ve stüdyoda kullanmak istediğin ekipmanı talebinde paylaş. Örnek fiyat hesabında süre ve ek donanım tercihini belirleyebilir, gerçek ekipman kapsamını ve nihai tutarı rezervasyon onayından önce netleştirebilirsin.'
  ]},
  context:{title:'Kiralama bütçesi için kontrol listesi',description:'Fiyat sayfasında süre ve ekipman kombinasyonlarını karşılaştırmadan önce şu bilgileri hazırla.',list:['Çekim süresi ve hazırlık payı','Ekipteki kişi ve konuşmacı sayısı','Getireceğin ve ihtiyaç duyduğun ekipman','Kaydın teslim ve düzenleme kapsamı']},
  formats:{title:'Hangi stüdyo kiralama paketi uygun?',description:'Tek bir fiyat üzerinden değil, gerçek kullanım süren üzerinden karar ver.',cards:[
    ['Saatlik kiralama','Kısa anlatım, tek bölüm veya küçük ürün tanıtımı için kontrollü bir zaman planı. Kurulum ve ses kontrolünü toplam süreye dahil etmeyi unutma.'],
    ['Yarım gün kiralama','Birkaç bölüm, birden fazla konuk veya dekor değişimine zaman ayırmak gereken işler için örnek bir orta süre planı.'],
    ['Tam gün kiralama','Seri içerikler, daha büyük ekipler veya uzun çekim akışı olan projelerde daha geniş bir zaman blokunu değerlendirebilirsin.']
  ]},
  setup:{title:'Kiralama paketine dahil ekipman nasıl seçilir?',image:'/assets/equip-blue-camera.webp',alt:'Kiralık çekim alanında profesyonel kamera ve tripod konsepti',description:'Örnek paketler farklı kamera, mikrofon, aydınlatma ve ek hizmet seçenekleri içerir. Paket içeriğini ekipman sayfasından karşılaştırıp seçimlerini fiyat hesabına ekleyebilirsin.',items:[
    ['Temel kurulum','Kamera, tripod, mikrofon ve temel ışık'],['Ek donanım','İlave kamera, ses veya dekor ışığı seçenekleri'],['Teknik destek','Operatör veya çok kamera reji seçeneği'],['Post prodüksiyon','Temel kurgu ve kısa video düzenleme seçenekleri']
  ]},
  workflow:{title:'Çekim stüdyosu kiralama adımları',description:'Çekim türünü belirledikten sonra rezervasyon ve ekipman seçimleri daha net olur.',steps:[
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
  cta:{title:'Projene uygun stüdyo kiralama planını oluştur',description:'Saat, kişi sayısı ve ekipman tercihlerini belirleyerek bütçeni hesapla ve rezervasyon talebini gönder.'}
});
