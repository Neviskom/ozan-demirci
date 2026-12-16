/**
 * Deliberately separate, guarded release packaging. Never deploys.
 * Read README and confirm real business data, pricing, photographs and privacy notice.
 */
import { readFileSync, writeFileSync, cpSync, existsSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const configPath = resolve(process.argv[2] || root + '/launch-config.json');
const target = resolve(root, 'release');

if (!existsSync(configPath)) throw Error('Onaylı launch-config.json eksik. Örnek dosyayı gerçek ve doğrulanmış bilgilerle tamamlayın.');
const c = JSON.parse(readFileSync(configPath, 'utf8'));
const required = ['domain','brand','legalName','streetAddress','addressLocality','addressRegion','postalCode','telephone','email'];
for (const key of required) if (typeof c[key] !== 'string' || !c[key].trim()) throw Error('Eksik gerçek işletme bilgisi: '+key);
for (const key of ['privacyApproved','visualsReviewed','businessInformationVerified','pricingVerified']) if(c[key] !== true) throw Error('Yayın onayı eksik: '+key);
if (/örnek|taslak|example|test|placeholder/i.test(c.streetAddress) || !/^https:\/\//.test(c.domain)) throw Error('Gerçek adres ve HTTPS alan adı zorunlu.');
const origin = new URL(c.domain);
if (origin.pathname !== '/' || origin.search || origin.hash || origin.username || origin.password ||
  /(^localhost$|\.invalid$|\.localhost$|\.example$|\.test$|example\.)/i.test(origin.hostname)) throw Error('Gerçek HTTPS site kök adresini girin.');
if (!/^\+?[\d ()-]{8,24}$/.test(c.telephone) || c.telephone.replace(/\D/g,'').length < 8 ||
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) throw Error('Telefon ve e-posta hatalı.');
const base = origin.origin;
const catalog = JSON.parse(readFileSync(resolve(root,'public/catalog.json'),'utf8'));
if (catalog.demo !== false) throw Error('Ekipman ve fiyat kataloğu doğrulanıp public/catalog.json demo=false yapılmadan yayın paketi oluşturulmaz.');

const manifestFile = resolve(root,'public/site-manifest.json');
if (!existsSync(manifestFile)) throw Error('Önce npm run build çalıştırın.');
const raw = JSON.parse(readFileSync(manifestFile,'utf8'));
const manifest = Array.isArray(raw) ? raw : raw.pages;
if (!Array.isArray(manifest) || !manifest.length) throw Error('Sayfa manifesti boş.');
const routePattern = /^\/(?:[a-z0-9-]+\/)*$/;
const validRoutes = new Set(), titles = new Set(), descriptions = new Set();
const pages = manifest.map(page => {
  if (typeof page.path !== 'string' || (!routePattern.test(page.path) && page.path !== '/404.html') || validRoutes.has(page.path)) throw Error('Geçersiz veya tekrar eden rota: '+page.path);
  if (typeof page.title !== 'string' || typeof page.description !== 'string' || !page.title.trim() || !page.description.trim()) throw Error('SEO meta bilgisi eksik: '+page.path);
  for(const [value,set] of [[page.title,titles],[page.description,descriptions]]) {
    const normalized=value.trim().toLocaleLowerCase('tr-TR');
    if(set.has(normalized))throw Error('Tekrar eden SEO meta bilgisi: '+page.path);
    set.add(normalized);
  }
  validRoutes.add(page.path);
  const rel = page.path === '/404.html' ? '404.html' : page.path.slice(1)+'index.html';
  const source=resolve(root,'public',rel);
  if (!existsSync(source)) throw Error('Derleme sayfası eksik: '+rel);
  return { ...page, rel };
});
for (const path of ['/','/gizlilik/','/iletisim/','/rezervasyon/']) if (!validRoutes.has(path)) throw Error('Zorunlu sayfa eksik: '+path);
const privacy = readFileSync(resolve(root,'public/gizlilik/index.html'),'utf8');
// The written notice, not only a boolean, must be approved and edited.
if (/yayın öncesi taslağı|henüz kesinleştirilmemiştir|henüz gerçek işletme tarafından onaylanmamıştır|önizlemeyi test|onaylı metin henüz|veri sorumlusu[^<]{0,60}(belirlenecek|güncellenecek)|tamamlanmış bir kvkk aydınlatma metni olarak kullanılmamalıdır/.test(privacy.toLocaleLowerCase('tr-TR'))) throw Error('Önce gerçek işletmeye ait onaylı veri bilgilendirmesi metnini kaynak sayfaya yerleştirip yeniden derleyin.');
if (existsSync(target)) throw Error('release/ zaten mevcut. Önce önceki sürümü ayrı bir adla arşivleyin.');
const esc=x=>String(x).replace(/[&<>"']/g,z=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[z]);
const replacement=(x,html=false)=>String(x).replace(/Stüdyo Kartal/g,()=>html?esc(c.brand):c.brand).replace(/STÜDYO KARTAL/g,()=>html?esc(c.brand.toLocaleUpperCase('tr-TR')):c.brand.toLocaleUpperCase('tr-TR'));
const imageURL = path => typeof path === 'string' && /^\/assets\/[A-Za-z0-9\/_.-]+$/.test(path) && !path.includes('..') && existsSync(resolve(root,'public',path.slice(1))) ? base+path : null;
const indexable = page => !['/404.html','/gizlilik/','/rezervasyon/'].includes(page.path) && page.noindex !== true;
const homepage=pages.find(page=>page.path==='/');
const publisher={ '@type':'Organization',name:c.brand,url:base+'/' };
const local = {
  '@context':'https://schema.org','@type':'LocalBusiness','@id':base+'/#business',
  name:c.brand,legalName:c.legalName,url:base+'/',telephone:c.telephone,email:c.email,
  address:{'@type':'PostalAddress',streetAddress:c.streetAddress,addressLocality:c.addressLocality,addressRegion:c.addressRegion,postalCode:c.postalCode,addressCountry:'TR'},
  description:replacement(homepage.description)
};
if (c.heroPhotoIsReal === true && imageURL(homepage.image)) local.image=imageURL(homepage.image);

const releaseField = {
  address: [c.streetAddress,c.postalCode,c.addressLocality,c.addressRegion].filter(Boolean).join(', '),
  telephone:c.telephone, phone:c.telephone, email:c.email, brand:c.brand, 'legal-name':c.legalName
};
function replaceFieldMarkup(s) {
  return s.replace(/<([a-z][\w:-]*)\b([^>]*\bdata-release-field=["']([\w-]+)["'][^>]*)>[\s\S]*?<\/\1>/gi,
    (match,tag,attributes,field)=>{
      if (!Object.hasOwn(releaseField,field)) throw Error('Bilinmeyen yayın alanı: '+field);
      if (tag.toLowerCase()==='a' && ['telephone','phone','email'].includes(field)) {
        const href=field==='email'?'mailto:'+c.email:'tel:'+c.telephone.replace(/[^+\d]/g,'');
        attributes=attributes.replace(/\s+href=(["'])[^"']*\1/i,'')+' href="'+esc(href)+'"';
      }
      let value=esc(releaseField[field]);
      if (tag.toLowerCase()!=='a' && ['telephone','phone','email'].includes(field)) {
        const href=field==='email'?'mailto:'+c.email:'tel:'+c.telephone.replace(/[^+\d]/g,'');
        value='<a href="'+esc(href)+'">'+value+'</a>';
      }
      return '<'+tag+attributes+'>'+value+'</'+tag+'>';
    });
}
function removeMeta(s,key,attribute='name') {
  return s.replace(new RegExp('<meta\\s+[^>]*\\b'+attribute+'=["\']'+key+'["\'][^>]*>', 'gi'),'');
}
function schemaFor(page,url) {
  const result=[];
  if (page.path==='/') result.push(local, {'@context':'https://schema.org','@type':'WebSite',name:c.brand,url:base+'/'});
  if (page.type==='article') {
    const article={'@context':'https://schema.org','@type':'Article',headline:replacement(page.headline||page.title),description:replacement(page.description),mainEntityOfPage:url,publisher,author:publisher,inLanguage:'tr-TR'};
    if (/^\d{4}-\d{2}-\d{2}$/.test(page.published || '')) article.datePublished=page.published;
    const image=imageURL(page.image);
    if (image) article.image=image;
    result.push(article);
  }
  if (page.type==='service') result.push({'@context':'https://schema.org','@type':'Service',name:replacement(page.headline||page.title),description:replacement(page.description),url,provider:{'@id':base+'/#business'},areaServed:{'@type':'City',name:c.addressLocality}});
  if (page.path !== '/' && page.path !== '/404.html') {
    const items=[{'@type':'ListItem',position:1,name:'Ana Sayfa',item:base+'/'}];
    if (page.path.startsWith('/blog/') && page.path!=='/blog/') items.push({'@type':'ListItem',position:2,name:'Blog',item:base+'/blog/'});
    items.push({'@type':'ListItem',position:items.length+1,name:replacement(page.title.split(' | ')[0]),item:url});
    result.push({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items});
  }
  return result.map(schema=>'<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script>').join('\n');
}
const temp=target+'.tmp';
if (existsSync(temp)) throw Error('Önce kalan release.tmp klasörünü kontrol edip kaldırın.');
mkdirSync(temp);
try {
  cpSync(resolve(root,'public'),resolve(temp,'public'),{recursive:true});
  for(const dir of ['admin','src'])if(existsSync(resolve(root,dir)))cpSync(resolve(root,dir),resolve(temp,dir),{recursive:true});
  for (const file of ['server.mjs','quote.mjs','package.json','.env.example','.gitignore','README.md']) if(existsSync(resolve(root,file))) cpSync(resolve(root,file),resolve(temp,file));
  const runtimePackage=JSON.parse(readFileSync(resolve(temp,'package.json'),'utf8'));
  runtimePackage.scripts={start:'node server.mjs',check:'node --check server.mjs'};
  writeFileSync(resolve(temp,'package.json'),JSON.stringify(runtimePackage,null,2)+'\n');
  let markers = 0;
  for(const page of pages){
    const path=resolve(temp,'public',page.rel);
    const url=base+page.path;
    let html=readFileSync(path,'utf8');
    markers += [...html.matchAll(/\bdata-release-field=/g)].length;
    html=replaceFieldMarkup(replacement(html,true));
    html=html.replace(/<([a-z][\w:-]*)\b[^>]*\bdata-staging-only=["']true["'][^>]*>[\s\S]*?<\/\1>/gi,'');
    html=removeMeta(html,'robots');
    for(const property of ['og:url','og:image','og:title','og:description','og:type']) html=removeMeta(html,property,'property');
    for(const key of ['twitter:card','twitter:title','twitter:description','twitter:image']) html=removeMeta(html,key);
    html=html.replace(/<link\s+[^>]*\brel=["']canonical["'][^>]*>/gi,'')
      .replace(/<script\s+[^>]*\btype=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi,'')
      .replace(/<title>[\s\S]*?<\/title>/i,'<title>'+esc(replacement(page.title))+'</title>');
    html=removeMeta(html,'description');
    const index=indexable(page);
    const image=imageURL(page.image);
    let tags='<meta name="description" content="'+esc(replacement(page.description))+'">\n<meta name="robots" content="'+(index?'index,follow,max-image-preview:large':'noindex,follow')+'">\n';
    if(page.path!=='/404.html') tags+='<link rel="canonical" href="'+esc(url)+'">\n<meta property="og:url" content="'+esc(url)+'">\n';
    tags+='<meta property="og:title" content="'+esc(replacement(page.title))+'">\n<meta property="og:description" content="'+esc(replacement(page.description))+'">\n<meta property="og:type" content="'+(page.type==='article'?'article':'website')+'">\n';
    tags+='<meta name="twitter:card" content="'+(image?'summary_large_image':'summary')+'">\n<meta name="twitter:title" content="'+esc(replacement(page.title))+'">\n<meta name="twitter:description" content="'+esc(replacement(page.description))+'">\n';
    if(image) tags+='<meta property="og:image" content="'+esc(image)+'">\n<meta name="twitter:image" content="'+esc(image)+'">\n';
    if(index) tags+=schemaFor(page,url);
    if(!/<\/head>/i.test(html)) throw Error('HTML head eksik: '+page.path);
    html=html.replace(/<\/head>/i,()=>tags+'\n</head>');
    writeFileSync(path,html);
  }
  if(!markers) throw Error('Yayın işletme alanı işaretçileri bulunamadı; şablonu güncelleyin.');
  writeFileSync(resolve(temp,'public/robots.txt'),'User-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /odeme/\nSitemap: '+base+'/sitemap.xml\n');
  writeFileSync(resolve(temp,'public/sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.filter(indexable).map(page=>'<url><loc>'+esc(base+page.path)+'</loc></url>').join('\n')+'\n</urlset>\n');
  writeFileSync(resolve(temp,'.release-approved'),'verified-release\n');
  renameSync(temp,target);
} catch(error) {
  rmSync(temp,{recursive:true,force:true});
  throw error;
}
console.log('Yayın adayı hazır: '+target+' — otomatik dağıtım yapılmadı.');

