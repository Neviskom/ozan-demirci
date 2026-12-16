import {servicePage} from '../content/service-template.mjs';
export default servicePage({
  path:'/roportaj-studyosu/',
  title:'Kartal Kiralık Röportaj Stüdyosu',
  description:'Kartal’da video röportajı çekmek için konuk düzeni, mikrofon, kamera açıları ve ışık seçeneklerini planla. Stüdyo kiralama paketlerini keşfet.',
  h1:'Kartal Röportaj Stüdyosu',
  lead:'Uzman söyleşileri, portre videoları ve iki kişilik röportajlar için konuk düzenini, kamera açılarını ve ses kaydını planla. Çekim süresi ile ek ekipman seçeneklerini incele.',
  eyebrow:'Röportaj stüdyosu · Kartal',service:'corporate',
  image:'/assets/studio-podcast.webp',alt:'İki konuk için koltuk ve mikrofonlarla hazırlanmış söyleşi seti konsepti',
  facts:[['Çekim türü','Soru-cevap / portre'],['Kamera','Genel ve yakın plan'],['Ses','Konuşmacı odaklı']],
  intro:{title:'Video röportajı ve konuklu söyleşi çekimi',paragraphs:[
    'Kartal’da röportaj stüdyosu kiralamak isteyen gazeteciler, içerik ekipleri ve kurumlar için konukların rahat konuşabileceği bir kayıt düzeni önemlidir. Uzman görüşü ile kişisel hikâye veya iki kişinin karşılıklı konuştuğu bir röportaj aynı çekim açısına ihtiyaç duymaz. O nedenle görüşmecinin ve konuğun kamera karşısındaki yerini, soru akışını ve yayın kanalını önceden belirle.',
    'Portre röportajında konuşmacının ifadelerini gösteren tek yakın plan yeterli olabilir. İki kişilik söyleşide konuşmanın bütününü gösteren geniş kadrajın yanı sıra konuğun veya görüşmecinin yakın planı tercih edilebilir. Konuşmacıların ayrı mikrofonlarla kaydedilmesi, ses seviyesini sonradan düzenlemeye yardımcı olur. Set dekoru dikkat dağıtmadan konu ve konuşmacıyı öne çıkarmalıdır.',
    'Birden fazla konukla art arda görüşme yapmayı düşünüyorsan her oturumun sorularını, tahmini kayıt süresini ve sonraki konuk için hazırlanma aralığını planla. Röportajı yalnızca video olarak mı yoksa sesli bir yayın veya kısa sosyal medya klipleri halinde mi değerlendireceğini önceden belirle. Konukların kayıt ve yayın konusundaki izinleri ile teslim biçimini çekimden önce netleştir.'
  ]},
  context:{title:'Röportaj kaydı kontrol listesi',description:'Görüşme konusunu, katılımcıları ve kullanılacak kayıt formatını bildir.',list:['Konuk sayısı ve görüşme akışı','Göz hizası ve kadraj tercihi','Söyleşinin yayın yeri ve süresi','Kayıt ve kullanım izinleri']},
  formats:{title:'Röportaj formatları ve çekim açıları',description:'Konuk ve görüşmeci düzeni çekimin anlatım biçimini etkiler.',cards:[
    ['Uzman söyleşisi','Bilgi aktaran uzman, gazeteci veya danışmanla soru-cevap. Önden hazırlanmış ana sorular ve doğal takip sorularıyla akıcı bir içerik geliştir.'],
    ['Portre ve kişisel hikâye','Tek kişinin kendi deneyimini anlattığı çekim. Sade fon ve dikkat dağıtmayan ışık, izleyicinin konuşmacıya odaklanmasını sağlar.'],
    ['İki kişilik video röportaj','Görüşmeci ve konuğun aynı sette yer aldığı format. Genel kadraj ve konuğa ait bir yakın plan, kurguda esneklik sağlar.']
  ]},
  setup:{title:'Röportaj çekiminde kamera ve mikrofon seçimi',image:'/assets/equip-blue-audio.webp',alt:'Röportaj kaydı için mikrofon, kayıt ve kulaklık ekipmanı konsepti',description:'Örnek ekipman kataloğundan konuşmacı sayısına uygun mikrofonlar, kamera açıları ve kontrollü ışık düzeni değerlendirilebilir. Konuk rahatlığına uygun set ve ekipman kurulumu çekim öncesinde teyit edilir.',items:[
    ['Kadraj','Genel plan, yakın plan veya tek kişilik çekim'],['Ses','Ayrı mikrofon ve kayıt kontrolü'],['Işık','Yumuşak ana ışık ve arka set ışığı seçenekleri'],['Ek iş','Operatör, video kurgu ve kısa klip seçenekleri']
  ]},
  workflow:{title:'Konuklu röportaj çekimi hazırlığı',description:'Teknik hazırlığa ayrılan kısa süre, sohbetin kesintisiz ilerlemesine yardımcı olur.',steps:[
    ['Konuk akışını planla','Soruları, yaklaşık konuşma süresini ve konuğun rahatlık ihtiyaçlarını belirle.'],
    ['Set düzenini oluştur','Konuşmacıların oturma konumu, görüşmeci ve kamera açılarını kararlaştır.'],
    ['Deneme kaydını kontrol et','Ses seviyesi ve kadrajı kontrol ettikten sonra gereksiz teknik değişiklikleri azalt.'],
    ['Kurgu ve izinleri netleştir','Hangi bölümlerin yayınlanacağını ve ham kayıt ya da düzenleme beklentisini kararlaştır.']
  ]},
  faq:{title:'Röportaj çekimi hakkında sık sorulanlar',description:'Konuklu bir çekim planının temel kararları.',items:[
    ['Röportaj için en az kaç kamera gerekir?','Tek kamera ile bir portre röportajı yapılabilir. İki konuşmacılı bir söyleşide ikinci açı veya genel plan, kurgu sırasında sahne geçişleri için avantaj sağlayabilir.'],
    ['Birden fazla konuğu aynı gün çekebilir miyim?','Konuk sayısı, kayıt süresi ve her oturum arasındaki kurulum değişiklikleri zaman planını belirler. Yarım veya tam gün paketlerini bu süreleri hesaba katarak karşılaştırabilirsin.'],
    ['Röportajın ses kaydı ayrı alınmalı mı?','Konuşmacıların ayrı mikrofonlarla kaydedilmesi, sonradan ses seviyelerinin düzenlenmesini kolaylaştırır. Gerekli ekipman ve kanal sayısı kayıt biçimine göre değerlendirilir.'],
    ['Röportajdan sosyal medyaya klip çıkarılabilir mi?','Görüşme sırasında öne çıkan anların belirlenmesi iyi bir başlangıçtır. Dikey kadraj ve kısa klip montajı ayrı bir teslim ihtiyacı olarak planlanabilir.']
  ]},
  related:['/podcast-studyosu/','/kurumsal-video/','/youtube-studyosu/'],
  cta:{title:'Sıradaki konuğuna iyi bir kayıt deneyimi hazırla',description:'Konuşmacı sayısını, çekim süresini ve röportaj biçimini belirle. Çekim talebini oluştur.'}
});
