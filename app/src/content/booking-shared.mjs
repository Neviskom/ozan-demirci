import { readFileSync } from 'node:fs';
export const catalog = JSON.parse(process.env.STUDIO_CMS_CATALOG_JSON ?? readFileSync(new URL('../../public/catalog.json', import.meta.url),'utf8'));
export const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export const money = value => new Intl.NumberFormat('tr-TR',{style:'currency',currency:catalog.currency,maximumFractionDigits:0}).format(value);
export const draftNote = text => catalog.demo ? `<p class="bk-demo"><span aria-hidden="true">◌</span> ${esc(text)}</p>` : '';
const durations=[1,2,3,4,5,6,8];
const packageUseCases={
 studio:'Tek konuşmacılı anlatımlar, kısa tanıtım videoları ve temel kayıt ihtiyaçları için.',
 creator:'Karşılıklı söyleşiler, podcast bölümleri ve birden fazla kamera açısı gerektiren içerikler için.',
 full:'Birden fazla bölüm kaydetmek, daha uzun çekim akışı ve kapsamlı teknik hazırlık için.'
};
export const priceUnit = addon => addon.unit === 'hour' ? ' / saat' : ' / seans';
export const availability = (addon,pkg) => pkg.includedAddonIds.includes(addon.id) ? 0 : addon.maxByPackage?.[pkg.id] ?? addon.max;

export const addonVisual = {
 'extra-camera':{image:'/assets/equip-blue-camera.webp',alt:'Profesyonel kamera konsepti'},
 'extra-mic':{image:'/assets/equip-blue-audio.webp',alt:'Yayın mikrofonu konsepti'},
 'led-light':{image:'/assets/equip-blue-light.webp',alt:'Profesyonel LED aydınlatma konsepti'},
 teleprompter:{image:'/assets/equip-blue-camera.webp',alt:'Kamera önü sunum ekipmanı konsepti'},
 switcher:{image:'/assets/equip-control-room.webp',alt:'Çok kameralı görüntü reji masası konsepti'},
 operator:{image:'/assets/reference-hero.webp',alt:'Kameraları ve stüdyo ışıklarını içeren teknik kurulum'},
 editing:{image:'/assets/equip-editing-desk.webp',alt:'Video kurgu çalışma alanı konsepti'},
 'short-clips':{image:'/assets/equip-editing-desk.webp',alt:'Dikey video düzenleme ekranı konsepti'}
};
const packageVisuals=['/assets/studio-blue.webp','/assets/studio-podcast.webp','/assets/reference-hero.webp'];

export function pageHero({kicker,title,description,image,alt,link='/rezervasyon/',cta='Çekim talebi oluştur',secondary='',secondaryLink='/fiyatlar/'}) {
 return `<section class="bk-hero">
   <img class="bk-hero-image" src="${esc(image)}" alt="${esc(alt)}" width="1600" height="900" fetchpriority="high">
   <div class="shell bk-hero-inner"><div class="bk-hero-copy">
   <p class="bk-kicker">${esc(kicker)}</p>
   <h1>${esc(title)}</h1><p class="bk-hero-description">${esc(description)}</p>
   <div class="bk-actions"><a class="bk-btn" href="${esc(link)}">${esc(cta)} <span aria-hidden="true">↗</span></a>${secondary ? `<a class="bk-btn bk-btn-ghost" href="${esc(secondaryLink)}">${esc(secondary)} <span aria-hidden="true">→</span></a>`:''}</div>
   </div></div></section>`;
}

export function packageCards(){
 return `<div class="bk-packages" aria-label="Stüdyo kiralama paketleri">${catalog.packages.map((p,i)=>`<article class="bk-package ${i===1?'bk-package-highlight':''}" data-package-card="${esc(p.id)}">
 <img class="bk-package-photo" src="${esc(p.photo?'/'+p.photo:packageVisuals[i]??packageVisuals[0])}" alt="" width="640" height="360" loading="lazy" decoding="async"><div class="bk-package-top"><span class="bk-package-duration">${p.duration} saat</span><span class="bk-package-dot" aria-hidden="true"></span></div>
 <h3>${esc(p.name)}</h3><p class="bk-package-description">${esc(process.env.STUDIO_CMS_CATALOG_JSON?p.description:packageUseCases[p.id]??p.description)}</p>
 <p class="bk-rate"><strong>${money(p.hourlyRate*p.duration)}</strong><small>/ ${p.duration} saat</small></p>
 <p class="bk-package-unit">${money(p.hourlyRate)} / saat</p>
 <ul class="bk-checks">${p.includes.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
 <button class="bk-btn bk-package-button" type="button" data-choose-package="${esc(p.id)}">Paketi seç <span aria-hidden="true">→</span></button>
 </article>`).join('')}</div>`;
}

export function quoteControls({ compact=false }={}){
 const p=catalog.packages[0];
 return `<section class="bk-quote-controls ${compact?'bk-quote-compact':''}" aria-labelledby="bk-config-title">
 <div class="bk-section-intro"><p class="bk-kicker">Çekim planı</p><h2 id="bk-config-title">${compact?'Paket ve süre':'Paketini özelleştir'}</h2><p>${compact?'Çekim süresini ve ihtiyaç duyduğun ek hizmetleri gözden geçir.':'Paket fiyatına ilave ekipman ve hizmet ücretlerini ekleyerek çekim bütçeni hesapla.'}</p></div>
 <div class="bk-fields bk-fields-two">
 <label class="bk-field">Kiralama paketi <select id="bk-package-select" name="packageId">${catalog.packages.map(p=>`<option value="${esc(p.id)}">${esc(p.name)} · ${money(p.hourlyRate)}/saat</option>`).join('')}</select></label>
 <label class="bk-field">Çekim süresi <select id="bk-duration-select" name="duration">${durations.map(d=>`<option value="${d}"${d===p.duration?' selected':''}>${d} saat</option>`).join('')}</select></label></div>
 <h3 class="bk-addon-heading">Ek ekipman ve hizmetler</h3>
 <div class="bk-addon-list">${catalog.addons.map(a=>`<div class="bk-addon" data-addon-row="${esc(a.id)}"><img class="bk-addon-photo" src="${esc(a.photo?'/'+a.photo:addonVisual[a.id]?.image??'/assets/studio-blue.webp')}" alt="" width="100" height="100" loading="lazy" decoding="async"><div class="bk-addon-text"><label for="bk-addon-${esc(a.id)}">${esc(a.name)}</label><small>${esc(a.description)}</small><strong class="bk-addon-price">${money(a.price)}<small>${priceUnit(a)}</small></strong><small data-addon-note class="bk-addon-note">En fazla ${availability(a,p)} adet</small></div><div class="bk-stepper"><button type="button" class="bk-step" data-step="-1" aria-label="${esc(a.name)} azalt">−</button><input id="bk-addon-${esc(a.id)}" data-addon-qty="${esc(a.id)}" type="number" min="0" max="${availability(a,p)}" step="1" value="0" inputmode="numeric" aria-label="${esc(a.name)} adedi"><button type="button" class="bk-step" data-step="1" aria-label="${esc(a.name)} artır">+</button></div></div>`).join('')}</div>
 <button class="bk-text-button" type="button" id="bk-reset">Ek hizmetleri sıfırla</button>
 </section>`;
}
export function quoteSummary({booking=false}={}){
 const p=catalog.packages[0];
 return `<aside class="bk-summary" aria-labelledby="bk-summary-title">
 <div class="bk-summary-head"><p class="bk-kicker">Fiyat özeti</p><h2 id="bk-summary-title">Tahmini çekim ücreti</h2><p id="bk-summary-package">${esc(p.name)} · ${p.duration} saat</p></div>
 <dl class="bk-summary-lines"><div><dt>Stüdyo paketi</dt><dd id="bk-base">${money(p.hourlyRate*p.duration)}</dd></div><div><dt>Ek ekipman ve hizmetler</dt><dd id="bk-extras">${money(0)}</dd></div></dl>
 <ul class="bk-summary-addons" id="bk-addon-summary" aria-label="Seçilen ek ekipmanlar"></ul>
 <div class="bk-summary-total" aria-live="polite" aria-atomic="true"><span>Tahmini toplam</span><strong id="bk-total">${money(p.hourlyRate*p.duration)}</strong></div>
 <p class="bk-summary-caption">${catalog.demo?'Örnek fiyatlandırma. ':''}Kesin kapsam, fiyat ve müsaitlik stüdyo teyidinden sonra belirlenir.</p>
 ${booking?`<a class="bk-text-button bk-summary-edit" href="#bk-config-title">Paket ve ekipman seçimini düzenle →</a>`:`<a class="bk-btn bk-summary-next" href="/rezervasyon/">Rezervasyona geç <span aria-hidden="true">↗</span></a><p class="bk-summary-caption">Talep aşamasında ödeme alınmaz.</p>`}
 </aside>`;
}

