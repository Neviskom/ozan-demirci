import {posts, card, postPath} from '../content/blog-content.mjs';
const featured=posts[0];
const groups=[
 {id:'video-uretim',title:'Video çekimi ve prodüksiyon',intro:'YouTube, green screen ve kurumsal video çekimlerinde kamera ve ışık planı oluşturun.',filter:p=>['Video üretimi','Teknik rehber'].includes(p.category)},
 {id:'podcast-ses',title:'Podcast ve ses',intro:'Podcast mikrofonlarını seçin, konuşmacıları ayrı kaydedin ve yankıyı kontrol edin.',filter:p=>p.category==='Podcast ve ses'},
 {id:'kiralama-planlama',title:'Kiralama ve içerik planı',intro:'Kiralama bedelini hesaplayın, çekim gününe hazırlanın ve dikey içeriklerinizi planlayın.',filter:p=>['Stüdyo kiralama','İçerik planlama'].includes(p.category)}
];

export default {
 path:'/blog/',
 title:'Çekim ve Stüdyo Rehberi | Stüdyo Kartal Blog',
 description:'YouTube ve podcast çekimi, yeşil ekran, stüdyo kiralama, kamera, ses ve ışık kurulumu için 10 pratik rehber. Çekim planınızı hazırlayın.',
 image:'/assets/studio-blue.webp',
 styles:['/blog.css'],
 body:`<div class="blog-index-top"><div class="shell blog-breadcrumb"><a href="/">Ana sayfa</a><span aria-hidden="true">/</span><span aria-current="page">Blog</span></div>
 <div class="shell blog-index-intro"><div><span class="blog-index-eyebrow">STÜDYO KARTAL BLOG</span><h1>Çekim ve stüdyo rehberi</h1></div>
 <p>YouTube ve podcast çekimlerine hazırlanın. Kamera açıları, anlaşılır ses, ışık düzeni, stüdyo kiralama ve içerik üretimi hakkında pratik rehberleri keşfedin.</p></div>
 <div class="shell"><nav class="blog-category-nav" aria-label="Blog kategorileri"><a href="#one-cikan">Öne çıkan</a>${groups.map(g=>`<a href="#${g.id}">${g.title}</a>`).join('')}</nav></div></div>
 <div class="shell blog-index-body">
 <section class="blog-featured" id="one-cikan"><img src="/assets/${featured.image}" alt="${featured.alt}" width="1440" height="810" fetchpriority="high"><div class="blog-featured-content"><div class="blog-featured-tag">Öne çıkan rehber<span class="blog-time"> · ${featured.minutes} dk</span></div><h2><a href="${postPath(featured.slug)}">${featured.title}</a></h2><p>${featured.meta}</p><a class="blog-featured-link" href="${postPath(featured.slug)}">Rehberi okuyun <span aria-hidden="true">↗</span></a></div></section>
 ${groups.map(g=>`<section class="blog-group" id="${g.id}"><div class="blog-section-heading"><div><h2>${g.title}</h2><p>${g.intro}</p></div></div><div class="blog-cards">${posts.filter(p=>p!==featured&&g.filter(p)).map(p=>card(p)).join('')}</div></section>`).join('')}
 <section class="blog-index-end"><div><h2>Kendi hikâyenizi kaydetmeye hazır mısınız?</h2><p>Çekim alanını ve ekipmanı keşfedin. İhtiyacınıza göre bir rezervasyon talebi oluşturun.</p></div><div><a class="button button-secondary" href="/studyo-turu/">Stüdyo turu <span aria-hidden="true">↗</span></a> <a class="button" href="/rezervasyon/">Çekim planla <span aria-hidden="true">→</span></a></div></section>
 </div>`
};
