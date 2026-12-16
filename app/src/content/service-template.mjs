/** Shared service detail layout. All copy is owned by the individual route. */
const escape = (value='') => String(value).replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const e = escape;
const brand = 'Stüdyo Kartal';

export const services = [
  {path:'/youtube-studyosu/',title:'YouTube stüdyosu',image:'/assets/studio-blue.webp',alt:'YouTube video çekimi için çok kameralı stüdyo konsepti',desc:'Kanal videoları, eğitim anlatımları ve video serileri.'},
  {path:'/podcast-studyosu/',title:'Podcast stüdyosu',image:'/assets/studio-podcast.webp',alt:'Ahşap dekorlu, karşılıklı mikrofon masası olan podcast stüdyosu konsepti',desc:'Tek kişilik yayınlar, sohbetler ve video podcast.'},
  {path:'/green-screen-studyosu/',title:'Green screen stüdyosu',image:'/assets/studio-green.webp',alt:'Yeşil fonlu ve ayarlanabilir ışıklı çekim alanı konsepti',desc:'Sanal arka planlar, ürün anlatımları ve eğitim videoları.'},
  {path:'/kurumsal-video/',title:'Kurumsal video çekimi',image:'/assets/studio-lounge.webp',alt:'Marka röportajları için modern dekor konsepti',desc:'Marka hikâyeleri, uzman görüşleri ve kurum içi eğitim.'},
  {path:'/roportaj-studyosu/',title:'Röportaj stüdyosu',image:'/assets/studio-podcast.webp',alt:'İki kişilik video röportajı için kayıt konsepti',desc:'Konuk ağırlama, uzman söyleşileri ve portre videoları.'},
  {path:'/kiralik-cekim-studyosu/',title:'Kiralık çekim stüdyosu',image:'/assets/studio-blue.webp',alt:'Kamera, ışık ve dekorla oluşturulmuş video stüdyosu konsepti',desc:'Çekim ekibinle gel, projene uygun süre ve donanımı seç.'},
];

export function serviceCards(items) {
  return items.map(item => `<a class="svc-photo-card" href="${e(item.path)}"><img loading="lazy" decoding="async" src="${e(item.image)}" alt="${e(item.alt)}" width="630" height="354"><div><h3>${e(item.title)}</h3><p>${e(item.desc)}</p><span class="svc-card-link">İncele <span aria-hidden="true">↗</span></span></div></a>`).join('');
}

export function serviceHero({h1,lead,image,alt,eyebrow,service,path,primaryLabel='Çekimini planla'}) {
  const primary = service ? '/rezervasyon/?service='+encodeURIComponent(service) : '/rezervasyon/';
  return `<section class="svc-hero" aria-labelledby="service-title">
    <img class="svc-hero-photo" src="${e(image)}" alt="${e(alt)}" width="1600" height="900" fetchpriority="high">
    <div class="svc-hero-shade" aria-hidden="true"></div>
    <div class="shell svc-hero-inner">
      <nav aria-label="Sayfa konumu" class="svc-breadcrumb"><a href="/">Ana sayfa</a><span aria-hidden="true">/</span>${path === '/studyo-hizmetleri/' ? '' : '<a href="/studyo-hizmetleri/">Hizmetler</a><span aria-hidden="true">/</span>'}<span aria-current="page">${e(eyebrow)}</span></nav>
      <div class="svc-hero-copy">
        <h1 id="service-title">${e(h1)}</h1>
        <p class="svc-hero-lead">${e(lead)}</p>
        <div class="svc-action-row"><a class="button svc-primary" href="${e(primary)}">${e(primaryLabel)} <span aria-hidden="true">↗</span></a><a class="button svc-secondary" href="/studyo-turu/">Stüdyo turu <span aria-hidden="true">→</span></a></div>
      </div>
      <span class="svc-image-note">Stüdyo tasarım konsepti</span>
    </div>
  </section>`;
}

// Each format has a relevant studio or equipment photograph; all are concept visuals.
const formatPhotos={
 youtube:['equip-blue-camera','studio-podcast','studio-green'],
 podcast:['equip-blue-audio','studio-podcast','reference-hero'],
 'green-screen':['studio-green','equip-blue-light','equip-editing-desk'],
 corporate:['studio-lounge','studio-green','studio-podcast'],
 other:['studio-blue','studio-podcast','studio-lounge']
};
const formatImage=(path,service,i)=>{
 const files=path==='/roportaj-studyosu/'?['studio-lounge','equip-blue-camera','studio-podcast']:path==='/kiralik-cekim-studyosu/'?['studio-blue','studio-podcast','reference-hero']:path==='/istanbul-anadolu-yakasi-studyosu/'?['equip-blue-camera','equip-control-room','studio-podcast']:formatPhotos[service]??formatPhotos.other;
 return files[i%files.length];
};
export function servicePage(data) {
  const {
    path,title,description,h1,lead,image,alt,eyebrow,service,facts,intro,formats,
    setup,workflow,faq,related,cta,context
  } = data;
  const reserve = '/rezervasyon/?service='+encodeURIComponent(service);
  const relatedCards=services.filter(s=>related.includes(s.path));
  const body = `
    ${serviceHero(data)}
    <div class="shell svc-facts" aria-label="Çekim planının temel bilgileri">${facts.map(f=>`<div><p>${e(f[0])}</p><strong>${e(f[1])}</strong></div>`).join('')}</div>
    <section class="svc-band"><div class="shell svc-section">
      <div class="svc-heading"><div><p class="svc-overline">Kullanım alanları</p><h2>${e(formats.title)}</h2></div><p>${e(formats.description)}</p></div>
      <div class="svc-use-grid">${formats.cards.map(card=>`<article class="svc-use-card svc-use-visual"><img class="svc-use-photo" src="/assets/${e(formatImage(path,service,formats.cards.indexOf(card)))}.webp" alt="${e(card[0])} çekim konsepti" width="640" height="360" loading="lazy" decoding="async"><div class="svc-use-body"><h3>${e(card[0])}</h3><p>${e(card[1])}</p></div></article>`).join('')}</div>
    </div></section>
    <section class="shell svc-section svc-setup">
      <figure><img src="${e(setup.image)}" alt="${e(setup.alt)}" width="630" height="472" loading="lazy" decoding="async"><figcaption>Çekim alanı ve donanım konsepti</figcaption></figure>
      <div><p class="svc-overline">Teknik altyapı</p><h2>${e(setup.title)}</h2><p class="svc-muted">${e(setup.description)}</p>
        <dl class="svc-specs">${setup.items.map(x=>`<div><dt>${e(x[0])}</dt><dd>${e(x[1])}</dd></div>`).join('')}</dl>
        <p class="svc-note">Gösterilen donanım seçenekleri örnek kataloğa aittir. Net model, kapasite ve dahil hizmetler çekim öncesinde teyit edilir.</p>
        <a class="svc-inline-link" href="/ekipmanlar/">Tüm ekipman seçeneklerini gör <span aria-hidden="true">→</span></a>
      </div>
    </section>
    <section class="shell svc-intro">
      <div><p class="svc-overline">Çekimini tasarla</p><h2>${e(intro.title)}</h2><div class="svc-prose">${intro.paragraphs.map(p=>`<p>${e(p)}</p>`).join('')}</div></div>
      <aside class="svc-planner" aria-label="Hızlı çekim planı"><h3>${e(context.title)}</h3><p>${e(context.description)}</p><ul class="svc-ticks">${context.list.map(x=>`<li>${e(x)}</li>`).join('')}</ul><a class="button svc-primary" href="${e(reserve)}">Çekim talebi oluştur <span aria-hidden="true">↗</span></a><a class="svc-inline-link" href="/fiyatlar/">Paketleri ve fiyatları karşılaştır <span aria-hidden="true">→</span></a></aside>
    </section>
    <section class="svc-process-band"><div class="shell svc-section">
      <div class="svc-heading"><div><p class="svc-overline">Adım adım</p><h2>${e(workflow.title)}</h2></div><p>${e(workflow.description)}</p></div>
      <ol class="svc-process">${workflow.steps.map((x,i)=>`<li><span aria-hidden="true">${String(i+1).padStart(2,'0')}</span><h3>${e(x[0])}</h3><p>${e(x[1])}</p></li>`).join('')}</ol>
    </div></section>
    <section class="shell svc-section svc-faq"><div><p class="svc-overline">Merak edilenler</p><h2>${e(faq.title)}</h2><p>${e(faq.description)}</p><a class="svc-inline-link" href="/blog/">Çekim rehberlerini oku <span aria-hidden="true">↗</span></a></div>
      <div class="svc-faq-list">${faq.items.map(x=>`<details><summary>${e(x[0])}<span aria-hidden="true">+</span></summary><div>${e(x[1])}</div></details>`).join('')}</div>
    </section>
    <section class="svc-band"><div class="shell svc-section">
      <div class="svc-heading"><div><p class="svc-overline">Alternatif çekim alanları</p><h2>Diğer stüdyoları keşfet</h2></div><a class="svc-inline-link" href="/studyo-hizmetleri/">Tüm stüdyo hizmetleri <span aria-hidden="true">→</span></a></div>
      <div class="svc-related-grid">${serviceCards(relatedCards)}</div>
    </div></section>
    <section class="shell svc-cta-wrap"><div class="svc-cta"><div><h2>${e(cta.title)}</h2><p>${e(cta.description)}</p></div><div class="svc-action-row"><a class="button svc-primary" href="${e(reserve)}">Çekim planını oluştur <span aria-hidden="true">↗</span></a><a class="button svc-secondary" href="/iletisim/">Bize ulaş <span aria-hidden="true">→</span></a></div></div></section>
  `;
  return {path,title:title+' | '+brand,description,image,body,type:'service',styles:['/services.css']};
}
