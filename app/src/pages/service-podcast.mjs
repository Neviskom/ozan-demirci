import {servicePage} from '../content/service-template.mjs';
export default servicePage({
  path:'/podcast-studyosu/',
  title:'Kartal Podcast ve Video Podcast Stüdyosu',
  description:'Kartal podcast stüdyosu kiralama: tek kişilik kayıt, konuklu sohbet ve video podcast için mikrofon, kamera ve paket seçeneklerini incele.',
  h1:'Kartal Podcast Stüdyosu',
  lead:'Tek kişilik podcast, konuklu sohbet ve video podcast için kayıt planını oluştur. Konuşmacı sayısına uygun mikrofon, ses kaydı, kamera ve kiralama süresi seçeneklerini karşılaştır.',
  image:'/assets/studio-podcast.webp',alt:'Ahşap dekor, iki koltuk ve mikrofon kollu masa ile tasarlanmış podcast kayıt stüdyosu konsepti',
  eyebrow:'Podcast stüdyosu · Kartal',service:'podcast',
  facts:[['Kayıt planı','Ses veya video podcast'],['Konuk formatı','Tek kişilik / sohbet'],['Teslim seçeneği','Ham kayıt veya ek kurgu']],
  intro:{title:'Sesli podcast ve video podcast çekimi',paragraphs:[
    'Kartal’da podcast stüdyosu kiralama araştırırken, sesin anlaşılır ve dengeli kaydedilebildiği bir düzen aramak önemlidir. Özellikle konuklu bölümlerde konuşmacılara ayrı mikrofonlar ayrılması, fısıltı ve yüksek ses arasındaki farkların kayıt sonrasında düzenlenmesini kolaylaştırır. Podcastini yalnızca ses platformlarında mı, yoksa videolu olarak YouTube’da da mı yayınlayacağını baştan belirle.',
    'Sesli podcast için mikrofon yerleşimi, kulaklıkla kayıt kontrolü ve ortam yankısının azaltılması önceliklidir. Video podcastte ses kurulumuna ek olarak kamera açıları, ışık ve konuşmacıların oturma düzeni gerekir. İki kişinin karşılıklı sohbet ettiği bir bölümde genel kadraj, her konuşmacının ayrı yakın planıyla desteklenebilir. Bu seçimler ekipman ihtiyacını ve toplam çekim süresini değiştirir.',
    'Birden fazla bölümü aynı gün kaydetmeyi düşünüyorsan her bölümün konuk, konu, tahmini süre ve giriş-kapanış metnini ayrı hazırla. Mikrofon denemesi, konuk değişimi ve kısa molalar için kayıt planında zaman bırak. Ham ses dosyası, düzenlenmiş bölüm, video montajı veya dikey tanıtım klibi gibi teslim seçeneklerinden hangisini istediğini de rezervasyon öncesinde söyle.'
  ]},
  context:{title:'Podcast kaydı için gereken bilgiler',description:'Talebini hazırlarken kayıt formatını mümkün olduğunca netleştir.',list:['Kaç konuşmacı ve mikrofon gerekli?','Yalnızca ses mi, video podcast mi?','Bir oturumda kaç bölüm planlanıyor?','Ham kayıt, düzenleme veya kısa klip ihtiyacı']},
  formats:{title:'Podcast kayıt türleri',description:'Podcast konseptini, konuk sayısını ve yayın kanalını birlikte planla.',cards:[
    ['Solo podcast','Bireysel anlatım, yorum veya eğitim yayını. Metin notlarını yanında bulundurmak kurgu aşamasında anlatım tekrarlarını azaltabilir.'],
    ['Karşılıklı sohbet','Sunucu ve konuk için ayrı mikrofon, dengeli ses seviyeleri ve rahat bir oturma düzeni. Samimi bir konuşma akışı için sade bir set tercih edilebilir.'],
    ['Video podcast','Ses kaydına ek olarak genel çekim ve yakın plan açıları. YouTube sürümünün yanı sıra dikey tanıtım klipleri için de kadraj planı oluştur.']
  ]},
  setup:{title:'Podcast kaydı için mikrofon ve ses ekipmanı',image:'/assets/equip-blue-audio.webp',alt:'Podcast kayıt mikrofonu, ses ekipmanı ve kapalı tip kulaklık',description:'Örnek katalog broadcast mikrofon sınıfı, çok kanallı kayıt ünitesi ve referans kulaklık seçeneklerini içerir. Video podcast için kamera ve dekor ışığı ayrıca planlanabilir.',items:[
    ['Mikrofon','Konuşmacı başına mikrofon planı'],['Ses kaydı','Çok kanallı kayıt ve dinleme kontrolü'],['Görüntü','Video podcast için uygun kamera açısı seçenekleri'],['Ek iş','Temel kurgu veya kısa tanıtım klibi']
  ]},
  workflow:{title:'Bir podcast bölümü nasıl kaydedilir?',description:'Kayıt günü sadece konuşmadan ibaret değil; hazırlık ve teslimi de planla.',steps:[
    ['Konuyu ve akışı yaz','Bölümün süresini, konuk sayısını ve konuşmanın ana başlıklarını belirle.'],
    ['Mikrofon planını yap','Ses veya video podcast seçimine göre mikrofon ve kamera kurulumunu netleştir.'],
    ['Ses kontrolünü unutma','Kayıttan önce konuşmacıların ses seviyesini ve mikrofon mesafesini kontrol et.'],
    ['Yayın materyalini ayır','Bölümün kapanışı, öne çıkan kısa bölümler ve teslim edilecek dosyaları kararlaştır.']
  ]},
  faq:{title:'Podcast kaydı hakkında merak edilenler',description:'Kayıt biçimini seçmeden önce sık gelen sorulara göz at.',items:[
    ['Podcast kaydında kaç mikrofon gerekir?','Genellikle konuşmacı başına ayrı mikrofon tercih edilir. Konuk sayısı ve kayıt formatı talepte belirtildiğinde uygun ekipman adedi planlanabilir.'],
    ['Video podcast ile sesli podcast arasındaki fark nedir?','Sesli podcastte mikrofon ve akustik temel ihtiyaçtır. Video podcastte ayrıca kamera açıları, çekim ışığı, dekor ve görüntü-ses uyumu önem kazanır.'],
    ['Kendi mikrofonumu getirebilir miyim?','Kendi ekipmanını kullanmayı düşünüyorsan bağlantı tipini ve diğer teknik gereksinimleri çekim öncesinde paylaş. Uyumlu bir kayıt kurulumu oluşturulması için bunların teyidi gerekir.'],
    ['Podcast stüdyosu fiyatları neye göre hesaplanır?','Paket süresi, mikrofon ve kamera sayısı, operatör ihtiyacı ile kurgu gibi ek hizmetler toplam tutarı etkiler. Fiyat sayfasında örnek seçenekleri karşılaştırabilirsin.'],
    ['Podcast düzenlemesi de planlanabilir mi?','Ham kayıt tesliminden farklı olarak düzenleme, video kurgu ve kısa tanıtım klipleri ek kapsam olabilir. İhtiyacın olan teslim biçimini rezervasyon talebinde açıkla.']
  ]},
  related:['/youtube-studyosu/','/roportaj-studyosu/','/kiralik-cekim-studyosu/'],
  cta:{title:'Sohbetin için mikrofonları hazırla',description:'Bölüm formatın ve konuk sayınla birlikte kayıt gününü planla; ekipman ve süre seçimini yap.'}
});
