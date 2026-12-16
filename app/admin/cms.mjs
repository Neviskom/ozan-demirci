import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync, renameSync, readdirSync, statSync, fsyncSync, openSync, closeSync } from 'node:fs';
import { join, resolve, extname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
export const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const decode=s=>String(s).replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,(all,x)=>{if(x[0]==='#'){const n=x[1].toLowerCase()==='x'?parseInt(x.slice(2),16):Number(x.slice(1));return n>0&&n<=0x10ffff?String.fromCodePoint(n):all;}return ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '})[x.toLowerCase()]??all;});
const clone=x=>structuredClone(x);
const hash=x=>createHash('sha256').update(x).digest('hex');
export class CmsError extends Error {constructor(message,status=400){super(message);this.status=status;}}
const fail=(message,status)=>{throw new CmsError(message,status)};
const isObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const routeOK=p=>typeof p==='string'&&(/^\/(?:[a-z0-9-]+\/)*$/.test(p)||p==='/404.html');
const asText=(s,max=5000,min=0)=>{if(typeof s!=='string'||s.length<min||s.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(s))fail('Geçersiz metin.');return s};
const catText=(s,max=300,min=1)=>{s=asText(s,max,min).trim();if(s.length<min||/[<>]/.test(s))fail('Katalog alanında geçersiz karakter.');return s;};
const integer=(x,min,max)=>{if(!Number.isInteger(x)||x<min||x>max)fail('Geçersiz sayı veya ücret.');return x};
const id=x=>{if(typeof x!=='string'||!/^([a-z0-9]+)(-[a-z0-9]+)*$/.test(x)||x.length>48)fail('Geçersiz kayıt kimliği.');return x};
const duration=x=>{if(![1,2,3,4,5,6,8].includes(x))fail('Geçersiz paket süresi.');return x};
const arr=(a,min,max)=>{if(!Array.isArray(a)||a.length<min||a.length>max)fail('Geçersiz liste.');return a};
const uniq=a=>{if(new Set(a).size!==a.length)fail('Tekrar eden kayıt.');return a};
const pathOf=p=>p==='/404.html'?'404.html':p.slice(1)+'index.html';
const tokenPattern=/<!--[\s\S]*?-->|<\/?[A-Za-z][\w:-]*(?:\s+(?:[^\s"'<>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>\x60]+))?))*\s*\/?>|<![^>]*>|[^<]+|</g;
const attrPattern=/([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g;
const textOnly=s=>decode(s.replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
const voidTags=new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
const skipTags=new Set(['script','style','svg','noscript','textarea','template']);
const catalogClasses=/\b(?:bk-packages|bk-addon-list|bk-gear-nav|bk-equipment-grid|bk-service-grid|bk-compare|bk-summary|home-plan-grid|home-equipment-grid)\b/;
const catalogIDs=new Set(['bk-package-select','bk-duration-select','bk-addon-summary']);
function attrs(tag){return Object.fromEntries([...tag.matchAll(attrPattern)].map(m=>[m[1].toLowerCase(),decode(m[3]??m[4])]));}
function absolute(value,path){try{const u=new URL(value,'https://studio.invalid'+path);if(u.origin==='https://studio.invalid')return u.pathname+u.search+u.hash;}catch{}return value;}
const imgPath=x=>typeof x==='string'&&/^\/(?:assets\/[\w./-]+|media\/[a-f0-9]{32,64}\.(?:png|jpg|webp))$/.test(x)&&!x.split('/').includes('..');
const imageAttr=new Set(['src','poster','data-image','data-src']);
const textAttr=/^(?:alt|data-spot-(?:title|category|copy|action)|data-slogan-(?:first|accent|service|description)|data-home-label)$/;
const navAttr=new Set(['href','data-spot-url']);
function editable(html,path,mode='page',overrides={}) {
  const tokens=html.match(tokenPattern)||[];
  const fields=[],counts=new Map(),stack=[];
  const currentScope=()=>stack.find(x=>['main','header','footer'].includes(x.tag))?.tag||'';
  const active=()=>mode==='common'?['header','footer'].includes(currentScope()):currentScope()==='main';
  const blocked=()=>stack.some(x=>x.skip);
  function field(type,raw,label,tag,write,normalize=x=>x){
    const value=normalize(decode(raw)); const basis=[type,tag,value].join('|'), n=counts.get(basis)||0;
    counts.set(basis,n+1); const key=hash(basis+'|'+n).slice(0,24);
    const edited=Object.hasOwn(overrides,key)?overrides[key]:value;
    fields.push({id:key,type,label,value:edited,original:value});
    return write(edited);
  }
  const output=tokens.map(t=>{
    if(t.startsWith('<!--')||t.startsWith('<!'))return t;
    const end=t.match(/^<\/([\w:-]+)/);
    if(end){const i=stack.map(x=>x.tag).lastIndexOf(end[1].toLowerCase());if(i>=0)stack.length=i;return t;}
    const opening=t.match(/^<([\w:-]+)/);
    if(opening){
      const tag=opening[1].toLowerCase(), a=attrs(t);
      const ownSkip=skipTags.has(tag)||catalogClasses.test(a.class||'')||catalogIDs.has(a.id)||a['data-staging-only']==='true';
      const within=active()&&!blocked()&&!ownSkip;
      const scope=mode==='common'?'site':currentScope();
      let changed=t;
      if(within){
        changed=t.replace(attrPattern,(whole,k,q,one,two)=>{
          const key=k.toLowerCase(),raw=one??two;
          if((imageAttr.has(key)&&(tag==='img'||tag==='source'||key==='data-image'||key==='poster')) && imgPath(absolute(decode(raw),path))){
            return field('image',raw,'Görsel · '+(a.alt||a.class||tag),scope+'|'+tag+'|'+key,v=>v===absolute(decode(raw),path)?whole:k+'="'+esc(v)+'"',v=>absolute(v,path));
          }
          if(key==='alt'&&tag==='img')return field('alt',raw,'Görsel açıklaması',scope+'|'+tag+'|alt',v=>v===decode(raw)?whole:k+'="'+esc(v)+'"');
          if(textAttr.test(key)&&key!=='alt'&&raw)return field('text',raw,'Manşet · '+key.replace(/^data-/,'').replaceAll('-',' '),scope+'|'+tag+'|'+key,v=>v===decode(raw)?whole:k+'="'+esc(v)+'"');
          // Navigation is limited to existing same-site links (no scripts/externals).
          if(navAttr.has(key)&&(tag==='a'||key==='data-spot-url')&&!raw.startsWith('#')&&(absolute(decode(raw),path).startsWith('/')||/^(?:mailto:|tel:)/i.test(raw))){
            return field('link',raw,'Bağlantı · '+(a['aria-label']||a.class||'sayfa'),scope+'|'+tag+'|'+key,v=>v===absolute(decode(raw),path)?whole:k+'="'+esc(v)+'"',v=>absolute(v,path));
          }
          return whole;
        });
      }
      if(!voidTags.has(tag)&&!t.endsWith('/>'))stack.push({tag,skip:ownSkip,cls:a.class||''});
      return changed;
    }
    if(!active()||blocked()||stack.at(-1)?.tag==='select')return t;
    const value=decode(t).trim();
    if(!/[\p{L}\p{N}]/u.test(value))return t;
    const tag=stack.at(-1)?.tag||'metin', label=/^h[1-6]$/.test(tag)?'Başlık '+tag.toUpperCase():tag==='a'?'Bağlantı metni':tag==='button'?'Düğme metni':tag==='p'?'Paragraf':tag==='li'?'Liste maddesi':'Metin';
    const lead=t.match(/^\s*/)?.[0]||'',trail=t.match(/\s*$/)?.[0]||'';
    return field('text',t.trim(),label,mode+'|'+tag,v=>v===value?t:lead+esc(v)+trail);
  });
  return {fields,html:output.join('')};
}
function metaValue(html,key,attribute='name'){
  for(const match of html.matchAll(/<meta\b[^>]*>/gi)){const a=attrs(match[0]);if(a[attribute]===key)return a.content??'';}return '';
}
function replaceMeta(html,key,value,attribute='name'){
  return html.replace(/<meta\b[^>]*>/gi,t=>attrs(t)[attribute]===key?t.replace(/\bcontent\s*=\s*("[^"]*"|'[^']*')/i,()=> 'content="'+esc(value)+'"'):t);
}
function seoMeta(html,seo){
  const beforeTitle=decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]||'');
  const beforeDescription=metaValue(html,'description');
  const title=seo?.title??beforeTitle,desc=seo?.description??beforeDescription;
  html=html.replace(/<title>[\s\S]*?<\/title>/i,()=>'<title>'+esc(title)+'</title>');
  for(const [k,v,attr] of [['description',desc,'name'],['og:title',title,'property'],['og:description',desc,'property'],['twitter:title',title,'name'],['twitter:description',desc,'name']])html=replaceMeta(html,k,v,attr);
  if(seo?.image){const canonical=html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/i)?.[1];const img=canonical?new URL(seo.image,canonical).href:seo.image;html=replaceMeta(html,'og:image',img,'property');html=replaceMeta(html,'twitter:image',img);}
  const h1=textOnly(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||'');
  return html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(tag,raw)=>{
    try{const obj=JSON.parse(raw);if(obj['@type']==='Article'){obj.headline=h1||title;obj.description=desc;if(seo?.image){const canonical=html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/i)?.[1];if(canonical)obj.image=new URL(seo.image,canonical).href;}}else if(obj['@type']==='Service'){obj.name=h1||title;obj.description=desc;}else if(obj['@type']==='LocalBusiness')obj.description=desc;else if(obj['@type']==='BreadcrumbList'&&obj.itemListElement?.length)obj.itemListElement.at(-1).name=title.split(' | ')[0];return '<script type="application/ld+json">'+JSON.stringify(obj).replace(/</g,'\\u003c')+'</script>';}catch{return tag;}
  });
}
function atomic(file,value){
  const tmp=file+'.'+randomUUID()+'.tmp';const fd=openSync(tmp,'wx',0o600);
  try{writeFileSync(fd,JSON.stringify(value));fsyncSync(fd);}finally{closeSync(fd);}
  renameSync(tmp,file);
}
export const EMPTY_PAYMENT={bankEnabled:false,bankName:'',recipient:'',iban:'TR00 0000 0000 0000 0000 0000 00',cardEnabled:false,provider:'',instructions:'Ödemeyi yalnızca stüdyonun teyit ettiği çekim için yapın.'};
export const validIban=value=>{const x=String(value).replace(/\s/g,'').toUpperCase();if(!/^TR\d{24}$/.test(x)||/^TR0{24}$/.test(x))return false;const converted=(x.slice(4)+x.slice(0,4)).replace(/[A-Z]/g,c=>String(c.charCodeAt(0)-55));return BigInt(converted)%97n===1n;};
export function validatePayment(p){
 if(!isObj(p)||typeof p.bankEnabled!=='boolean'||typeof p.cardEnabled!=='boolean')fail('Ödeme ayarları geçersiz.');
 const out={bankEnabled:p.bankEnabled,cardEnabled:p.cardEnabled,bankName:catText(p.bankName||'',80,0),recipient:catText(p.recipient||'',160,0),iban:catText(p.iban||'',40,0),provider:catText(p.provider||'',80,0),instructions:catText(p.instructions||'',700,0)};
 if(out.bankEnabled&&(!validIban(out.iban)||!out.bankName||!out.recipient))fail('Havale açmak için geçerli IBAN, banka ve hesap sahibi gerekir.');
 if(out.cardEnabled&&!out.provider)fail('Kart ödemesi için sağlayıcı adı gerekli.');
 return out;
}
export function createCms({root,publicRoot,dataDir,releaseApproved}){
 const baseCatalog=JSON.parse(readFileSync(join(publicRoot,'catalog.json'),'utf8'));
 const manifest=JSON.parse(readFileSync(join(publicRoot,'site-manifest.json'),'utf8'));
 const routeMap=new Map(manifest.map(p=>[p.path,p]));
 const file=join(dataDir,'studio-cms.json'),mediaDir=join(dataDir,'media');mkdirSync(mediaDir,{recursive:true,mode:0o700});
 const blank=()=>({pages:{},common:{},catalog:null,payment:{...EMPTY_PAYMENT}});
 let state=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{revision:0,published:blank(),draft:blank(),history:[],activity:[],appointments:{}};
 if(!isObj(state)||!Number.isInteger(state.revision)||!state.published||!state.draft)throw Error('CMS store invalid');
 const csrf=randomUUID()+randomUUID();
 const assets=()=>readdirSync(join(publicRoot,'assets')).filter(p=>/\.(png|jpe?g|webp|avif)$/i.test(p)).map(p=>'/assets/'+p);
 const media=()=>[...assets(),...readdirSync(mediaDir).filter(p=>/^[a-f0-9]{64}\.(?:png|jpg|webp)$/.test(p)).map(p=>'/media/'+p)];
 const imgExists=x=>imgPath(x)&&(x.startsWith('/assets/')?existsSync(join(publicRoot,x)):existsSync(join(mediaDir,x.slice(7))))&&media().includes(x);
 function catalogValidate(c){
  if(!isObj(c))fail('Katalog geçersiz.');
  const add=arr(c.addons,1,60).map(a=>{if(!isObj(a)||!['hour','session'].includes(a.unit))fail('Ek hizmet geçersiz.');const out={id:id(a.id),name:catText(a.name,100),description:catText(a.description,350,0),unit:a.unit,price:integer(a.price,0,10000000),max:integer(a.max,0,100)};if(a.photo){const p='/'+a.photo.replace(/^\//,'');if(!imgExists(p))fail('Görsel bulunamadı.');out.photo=p.slice(1)}if(a.maxByPackage!=null){if(!isObj(a.maxByPackage))fail('Paket sınırı geçersiz.');out.maxByPackage={};for(const [k,v] of Object.entries(a.maxByPackage)){if(!['studio','creator','full'].includes(k))fail('Paket kimliği geçersiz.');out.maxByPackage[k]=integer(v,0,out.max);}}return out;});
  uniq(add.map(a=>a.id));if(!['extra-camera','extra-mic','led-light'].every(x=>add.some(a=>a.id===x)))fail('Temel kamera, mikrofon ve ışık hizmetleri korunmalıdır.');const known=new Set(add.map(a=>a.id));
  const packages=arr(c.packages,3,3).map((p,i)=>{if(p.id!==['studio','creator','full'][i])fail('Üç temel paket kimliği değiştirilemez.');const out={id:p.id,name:catText(p.name,100),tag:catText(p.tag,30),duration:duration(p.duration),hourlyRate:integer(p.hourlyRate,0,10000000),description:catText(p.description,700),includes:arr(p.includes,1,30).map(x=>catText(x,200)),includedAddonIds:uniq(arr(p.includedAddonIds||[],0,60).map(x=>{if(!known.has(x))fail('Paketteki ek hizmet bulunamadı.');return x}))};if(p.photo){const v='/'+p.photo.replace(/^\//,'');if(!imgExists(v))fail('Paket görseli bulunamadı.');out.photo=v.slice(1)}return out});
  const equipment=arr(c.equipment,1,40).map(e=>{if(!known.has(e.addon))fail('Ekipmana bağlı ek hizmet bulunamadı.');const photo='/'+String(e.photo).replace(/^\//,'');if(!imgExists(photo))fail('Ekipman görseli bulunamadı.');return {id:id(e.id),name:catText(e.name,100),photo:photo.slice(1),alt:catText(e.alt,200,0),items:arr(e.items,1,60).map(x=>{arr(x,2,2);return [catText(x[0],150),catText(x[1],80)]}),addon:e.addon,description:catText(e.description,700,0)}});
  uniq(equipment.map(e=>e.id));if(!['camera','audio','lighting','acoustic'].every(x=>equipment.some(e=>e.id===x)))fail('Dört temel ekipman kategorisi korunmalıdır.');return {version:'studio-'+randomUUID(),currency:'TRY',demo:baseCatalog.demo,packages,equipment,addons:add};
 }
 const generatedCache=new Map();
 function generated(cat){
  if(!cat)return {};
  if(generatedCache.has(cat.version))return generatedCache.get(cat.version);
  const r=spawnSync(process.execPath,[join(root,'admin','render-catalog.mjs')],{input:JSON.stringify(cat),cwd:root,encoding:'utf8',maxBuffer:5*1024*1024,timeout:10000,env:{...process.env}});
  if(r.status!==0)fail('Katalog sayfaları üretilemedi.',422);
  const result=JSON.parse(r.stdout);
  generatedCache.clear();generatedCache.set(cat.version,result);return result;
 }
 function baseline(path,snapshot){
  if(!routeMap.has(path))fail('Sayfa bulunamadı.',404);
  let html=readFileSync(join(publicRoot,pathOf(path)),'utf8');
  const replacement=generated(snapshot.catalog)[path];
  if(replacement){
    let main=replacement;
    const brand=metaValue(html,'og:site_name','property');
    if(releaseApproved){
      if(brand&&brand!=='Stüdyo Kartal')main=main.replace(/Stüdyo Kartal/g,()=>esc(brand)).replace(/STÜDYO KARTAL/g,()=>esc(brand.toLocaleUpperCase('tr-TR')));
      main=main.replace(/<([a-z][\w:-]*)\b[^>]*\bdata-staging-only=["']true["'][^>]*>[\s\S]*?<\/\1>/gi,'');
    }
    html=html.replace(/<main\b[^>]*>[\s\S]*?<\/main>/i,()=>main);
  }
  return html;
 }
 function render(path,snapshot){
  let html=baseline(path,snapshot);
  html=editable(html,path,'common',snapshot.common).html;
  const page=snapshot.pages[path]||{};
  html=editable(html,path,'page',page.fields||{}).html;
  if(path==='/rezervasyon/')html=html.replace('Ödeme alınmaz. Talebin stüdyo onayıyla kesinleşir.','Talep aşamasında ödeme alınmaz. Stüdyo çekimini onayladıktan sonra güvenli ödeme bağlantısı paylaşılır.');
  return seoMeta(html,page.seo);
 }
 function pageInfo(path,snapshot,mode='page'){
  const actual=mode==='common'?'/':path;
  const html=baseline(actual,snapshot);
  const page=snapshot.pages[actual]||{};
  return {path:actual,fields:editable(html,actual,mode,mode==='common'?snapshot.common:page.fields).fields,seo:{title:page.seo?.title??decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]||''),description:page.seo?.description??metaValue(html,'description'),image:page.seo?.image??absolute(metaValue(html,'og:image','property'),actual)}};
 }
 function validateField(f,v){
  if(f.type==='image'){if(!imgExists(v))fail('Görsel bulunamadı.');return v;}
  if(f.type==='link'){
   asText(v,500,1);
   if(/^mailto:/i.test(v)&&/^mailto:[^\s@?&<>]+@[^\s@?&<>]+\.[^\s@?&<>]+$/i.test(v))return v;
   if(/^tel:/i.test(v)&&/^tel:\+?[0-9() -]{8,24}$/i.test(v))return v;if(!v.startsWith('/')||v.startsWith('//')||/[\\\u0000-\u001f]/.test(v))fail('Yalnızca site içi bağlantı eklenebilir.');
   const u=new URL(v,'https://studio.invalid');if(u.origin!=='https://studio.invalid'||!routeMap.has(u.pathname))fail('Hedef sayfa bulunamadı.');return v;
  }
  return asText(v,f.type==='alt'?300:5000, f.type==='alt'?0:1);
 }
 function applyFields(path,vals,snapshot,mode){
  if(!isObj(vals)||Object.keys(vals).length>1500)fail('Alanlar geçersiz.');
  const available=new Map(pageInfo(path,snapshot,mode).fields.map(f=>[f.id,f]));
  const out={...(mode==='common'?snapshot.common:snapshot.pages[path]?.fields||{})};
  for(const [k,v] of Object.entries(vals)){const field=available.get(k);if(!field)fail('Sayfa değişmiş; yeniden yükleyin.',409);const val=validateField(field,v);if(val===field.original)delete out[k];else out[k]=val}
  return out;
 }
 function save(next,action){
  next.revision=state.revision+1;next.activity=[{time:new Date().toISOString(),action},...state.activity].slice(0,100);atomic(file,next);state=next;
 }
 const snapshot=(mode='draft')=>state[mode];
 function publishCheck(snap){
  const titles=new Set(),descs=new Set();
  generated(snap.catalog);
  for(const p of manifest){const html=render(p.path,snap);const title=decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]||'').trim();const desc=metaValue(html,'description').trim();
   if(!title||!desc||titles.has(title.toLocaleLowerCase('tr'))||descs.has(desc.toLocaleLowerCase('tr')))fail('SEO başlığı/açıklaması boş veya tekrarlı: '+p.path,422);titles.add(title.toLocaleLowerCase('tr'));descs.add(desc.toLocaleLowerCase('tr'));
  }
 }
 const sameToken=x=>typeof x==='string'&&x.length===csrf.length&&timingSafeEqual(Buffer.from(x),Buffer.from(csrf));
 function command(body){
  if(!isObj(body)||body.revision!==state.revision)fail('Panel başka bir işlemle değişti; yeniden yükleyin.',409);
  const next=clone(state),draft=next.draft;
  switch(body.action){
   case 'page':{const path=body.path;if(!routeOK(path)||!routeMap.has(path))fail('Sayfa bulunamadı.',404);
     const previous=draft.pages[path]||{};const fields=applyFields(path,body.fields||{},draft,'page');const seo=previous.seo||{};
     if(body.seo){seo.title=asText(body.seo.title,160,3).trim();seo.description=asText(body.seo.description,350,5).trim();if(body.seo.image){let img=body.seo.image;if(/^https?:/.test(img)&&img===pageInfo(path,draft).seo.image)img=new URL(img).pathname;if(!imgExists(img))fail('SEO görseli bulunamadı.');seo.image=img;}}
     draft.pages[path]={fields,seo};break;}
   case 'common':draft.common=applyFields('/',body.fields||{},draft,'common');break;
   case 'catalog':draft.catalog=catalogValidate(body.catalog);generated(draft.catalog);break;
   case 'payment':draft.payment=validatePayment(body.payment);break;
   case 'publish':publishCheck(draft);next.history=[{time:new Date().toISOString(),snapshot:clone(next.published)},...next.history].slice(0,10);next.published=clone(draft);break;
   case 'discard':next.draft=clone(next.published);break;
   case 'restore':{const i=integer(body.index,0,next.history.length-1);next.draft=clone(next.history[i].snapshot);break;}
   default:fail('İşlem bulunamadı.',404);
  }
  save(next,body.action+(body.path?' '+body.path:''));return {revision:state.revision};
 }
 function upload(body){
  if(!isObj(body)||typeof body.base64!=='string'||body.base64.length>7*1024*1024||!/^[A-Za-z0-9+/]+={0,2}$/.test(body.base64))fail('Görsel dosyası geçersiz.');
  const bytes=Buffer.from(body.base64,'base64');if(bytes.length<16||bytes.length>5*1024*1024)fail('Görsel en fazla 5 MB olabilir.');
  let ext='';if(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))ext='png';else if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)ext='jpg';else if(bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP')ext='webp';else fail('JPEG, PNG veya WebP dosyası yükleyin.');
  const name=hash(bytes)+'.'+ext,target=join(mediaDir,name);if(!existsSync(target))writeFileSync(target,bytes,{flag:'wx',mode:0o600});
  const next=clone(state);save(next,'media upload '+name.slice(0,12));return {url:'/media/'+name,revision:state.revision};
 }
 return {csrf,sameToken,command,upload,media,mediaFile:p=>{if(!/^\/media\/[a-f0-9]{64}\.(?:png|jpg|webp)$/.test(p))return null;const target=join(mediaDir,p.slice(7));return existsSync(target)?target:null;},
  baseCatalog,catalog:()=>state.published.catalog||baseCatalog,readDraft:()=>clone(state.draft),manifest,routeMap,
  render:path=>render(path,state.published),preview:path=>render(path,state.draft),hasChanges:path=>path==='/rezervasyon/'||path==='/fiyatlar/'||!!state.published.pages[path]||Object.keys(state.published.common).length>0||!!state.published.catalog,
  info:(path,mode)=>pageInfo(path,state.draft,mode),status:()=>({revision:state.revision,dirty:JSON.stringify(state.draft)!==JSON.stringify(state.published),catalog:clone(state.draft.catalog||baseCatalog),payment:clone(state.draft.payment),activity:clone(state.activity),history:state.history.map(x=>({time:x.time})),releaseApproved}),
  payment:()=>clone(state.published.payment),appointment:ref=>clone(state.appointments[ref]||null),appointments:()=>clone(state.appointments),
  byToken:token=>Object.values(state.appointments).find(x=>x.token===token),
  changeAppointment(ref,value,action){const next=clone(state);next.appointments[ref]=clone(value);save(next,action+' '+ref);}
 };
}
