import {servicePage} from '../content/service-template.mjs';
export default servicePage({
  path:'/roportaj-studyosu/',
  title:'Kartal Kiralık Röportaj Stüdyosu',
  description:'Kartal’da video röportajı çekmek için konuk düzeni, mikrofon, kamera açıları ve ışık seçeneklerini planla. Stüdyo kiralama paketlerini keşfet.',
  h1:'Röportaj stüdyosu. Hikâyelerin doğal sesi.',
  lead:'Uzman görüşleri, portre söyleşileri ve iki kişilik röportajlar için konukların rahat konuşabileceği, kamera ve ses düzeni düşünülmüş bir çekim ortamı planla.',
  eyebrow:'Röportaj stüdyosu · Kartal',service:'corporate',
  image:'/assets/studio-podcast.webp',alt:'İki konuk için koltuk ve mikrofonlarla hazırlanmış söyleşi seti konsepti',
  facts:[['Çekim türü','Soru-cevap / portre'],['Kamera','Genel ve yakın plan'],['Ses','Konuşmacı odaklı']],
  intro:{title:'İyi bir röportajda teknik hazırlık, sohbeti rahatlatır',paragraphs:[
    'Bir röportajın gücü konuk ile görüşmeci arasındaki iletişime dayanır. Kamera karşısında rahat hisseden bir konuşmacı düşüncelerini daha doğal ifade edebilir. Bu yüzden Kartal’da röportaj stüdyosu kiralarken oturma düzeni, göz hizası, ses kayıt kalitesi ve çekim sırasında dikkat dağıtmayan bir ortam önemlidir.',
    'Portre röportajlarında tek konuşmacı kameraya doğrudan ya da hafif yan açıyla konuşabilir. İki kişilik söyleşide genel bir çekim planı mekânı ve konuşmanın bağlamını verir. Her konuşmacının yakın planı ise kurgu sırasında detaylı ifadeleri gösterme ve soru-cevap geçişlerini düzenleme imkânı sağlar.',
    'Görüntü ve sesin yanı sıra görüşmenin amacı da net olmalıdır. Röportaj sorularını önceden sırala ancak doğal takip soruları için esnek alan bırak. Mikrofon yerleşimi ve kısa bir deneme kaydı, konu başladığında teknik müdahaleleri azaltır. Çekim öncesinde konuğun görüntü ve ses kullanımına ilişkin izinleri düzenlemeyi de unutma.'
  ]},
  context:{title:'Konuklu çekim hazırlığı',description:'Görüşme konusunu, katılımcıları ve kullanılacak kayıt formatını bildir.',list:['Konuk sayısı ve görüşme akışı','Göz hizası ve kadraj tercihi','Söyleşinin yayın yeri ve süresi','Kayıt ve kullanım izinleri']},
  formats:{title:'Röportajın amacına göre set planı',description:'Konuk ve görüşmeci düzeni çekimin anlatım biçimini etkiler.',cards:[
    ['Uzman söyleşisi','Bilgi aktaran uzman, gazeteci veya danışmanla soru-cevap. Önden hazırlanmış ana sorular ve doğal takip sorularıyla akıcı bir içerik geliştir.'],
    ['Portre ve kişisel hikâye','Tek kişinin kendi deneyimini anlattığı çekim. Sade fon ve dikkat dağıtmayan ışık, izleyicinin konuşmacıya odaklanmasını sağlar.'],
    ['İki kişilik video röportaj','Görüşmeci ve konuğun aynı sette yer aldığı format. Genel kadraj ve konuğa ait bir yakın plan, kurguda esneklik sağlar.']
  ]},
  setup:{title:'Konuklar konuşurken teknik tarafı önceden çöz',image:'/assets/equip-blue-audio.webp',alt:'Röportaj kaydı için mikrofon, kayıt ve kulaklık ekipmanı konsepti',description:'Örnek ekipman kataloğundan konuşmacı sayısına uygun mikrofonlar, kamera açıları ve kontrollü ışık düzeni değerlendirilebilir. Konuk rahatlığına uygun set ve ekipman kurulumu çekim öncesinde teyit edilir.',items:[
    ['Kadraj','Genel plan, yakın plan veya tek kişilik çekim'],['Ses','Ayrı mikrofon ve kayıt kontrolü'],['Işık','Yumuşak ana ışık ve arka set ışığı seçenekleri'],['Ek iş','Operatör, video kurgu ve kısa klip seçenekleri']
  ]},
  workflow:{title:'Röportaj günü doğal bir akış yakala',description:'Teknik hazırlığa ayrılan kısa süre, sohbetin kesintisiz ilerlemesine yardımcı olur.',steps:[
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
  cta:{title:'Sıradaki konuğuna iyi bir kayıt deneyimi hazırla.',description:'Konuşmacı sayısını, çekim süresini ve röportaj biçimini belirle. Çekim talebini oluştur.'}
});
