import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { CmsError, esc, validIban } from './cms.mjs';
const fail=(m,s=400)=>{throw new CmsError(m,s)};
const money=n=>new Intl.NumberFormat('tr-TR',{style:'currency',currency:'TRY'}).format(n/100);
function secureURL(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u:null;}catch{return null}}
export function gatewayConfig(env=process.env){
 const create=secureURL(env.PAYMENT_GATEWAY_CREATE_URL),redirect=secureURL(env.PAYMENT_GATEWAY_REDIRECT_ORIGIN),origin=secureURL(env.PUBLIC_ORIGIN);
 if(!create||!redirect||redirect.pathname!=='/'||redirect.search||redirect.hash||!origin||origin.pathname!=='/'||origin.search||origin.hash||!env.PAYMENT_GATEWAY_API_SECRET||String(env.PAYMENT_WEBHOOK_SECRET||'').length<32)return null;
 return {create:create.href,redirect:redirect.origin,origin:origin.origin,secret:env.PAYMENT_GATEWAY_API_SECRET,webhook:env.PAYMENT_WEBHOOK_SECRET};
}
export function paymentAvailability(cms,env=process.env){
 const p=cms.payment();const ready=cms.status().releaseApproved&&cms.catalog().demo===false;
 return {bank:ready&&p.bankEnabled&&validIban(p.iban)&&!!p.recipient&&!!p.bankName,card:ready&&p.cardEnabled&&!!gatewayConfig(env),ready,provider:p.provider,bankConfigured:p.bankEnabled&&validIban(p.iban),cardConfigured:!!gatewayConfig(env)};
}
export function approveBooking(cms,record,action){
 if(!record?.reference||!record.quote||!Number.isSafeInteger(record.quote.total)||record.quote.total<0)fail('Geçerli fiyatı olan talep bulunamadı.',404);
 const existing=cms.appointment(record.reference);
 if(action==='approve'){
  if(existing?.status==='approved')return existing;
  if(existing?.paymentStatus==='paid')fail('Ödemesi alınmış çekim yeniden açılamaz.');
  // A single rental studio cannot silently confirm overlapping requests.
  for(const a of Object.values(cms.appointments()))if(a.status==='approved'&&a.reference!==record.reference&&record.startsAt<a.endsAt&&record.endsAt>a.startsAt)fail('Bu zaman diliminde onaylanmış başka bir çekim var.',409);
  const item={reference:record.reference,token:randomBytes(32).toString('hex'),status:'approved',paymentStatus:'unpaid',amountMinor:record.quote.total*100,currency:'TRY',demo:!!record.quote.demo,startsAt:record.startsAt,endsAt:record.endsAt,createdAt:new Date().toISOString(),service:record.service,date:record.date,time:record.time};
  if(!Number.isSafeInteger(item.amountMinor))fail('Tutar geçersiz.');
  cms.changeAppointment(record.reference,item,'Rezervasyon onaylandı');return item;
 }
 if(action==='reject'){
  if(existing&&['paid','card-creating','card-pending','transfer-pending'].includes(existing.paymentStatus))fail('Ödeme sürecindeki talebi iptal etmeden önce ödeme/iadeyi işletme prosedürüyle değerlendirin.',409);
  const item={...(existing||{}),reference:record.reference,status:'rejected',paymentStatus:'unpaid'};cms.changeAppointment(record.reference,item,'Rezervasyon reddedildi');return item;
 }
 if(action==='transfer-confirm'){
  if(!existing||existing.status!=='approved'||existing.paymentStatus!=='transfer-pending'||existing.demo||!cms.status().releaseApproved)fail('Doğrulanabilir havale bekleyen sipariş bulunamadı.',409);
  const item={...existing,paymentStatus:'paid',paidAt:new Date().toISOString(),paymentMethod:'bank'};cms.changeAppointment(record.reference,item,'Havale yetkili tarafından teyit edildi');return item;
 }
 fail('Bilinmeyen rezervasyon işlemi.');
}
function order(cms,token){
 if(!/^[a-f0-9]{64}$/.test(token))fail('Ödeme bağlantısı bulunamadı.',404);
 const a=cms.byToken(token);if(!a||a.status!=='approved')fail('Ödeme bağlantısı bulunamadı.',404);return a;
}
export function checkoutHTML(cms,token){
 const a=order(cms,token);const p=cms.payment(),availability=paymentAvailability(cms);
 const ready=availability.ready&&!a.demo;
 const paid=a.paymentStatus==='paid',bankPending=a.paymentStatus==='transfer-pending',cardPending=['card-creating','card-pending'].includes(a.paymentStatus);
 const bank=ready&&availability.bank&&!paid&&!cardPending,card=ready&&availability.card&&!paid&&!bankPending&&!cardPending;
 const label=paid?'Ödeme teyit edildi':bankPending?'Havale teyidi bekleniyor':cardPending?'Kart ödeme sonucu bekleniyor':'Ödeme bekleniyor';
 const bankDetails=a.bankInstructions||p;
 return '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Çekim ödemesi | Stüdyo Kartal</title><link rel="stylesheet" href="/style.css"><style>body{min-height:100vh}.pay{width:min(100% - 24px,620px);margin:32px auto}.pay-card{padding:clamp(16px,4vw,30px);background:white;border:1px solid #cbe2ef;border-radius:16px;margin:14px 0;box-shadow:0 10px 30px #203b5310}.pay h1{font-size:34px}.pay h2{font-size:22px;margin-bottom:10px}.pay-total{font-size:34px;font-weight:700;color:#087ee9}.pay button{width:100%;margin-top:12px}.pay-code{overflow-wrap:anywhere;font-family:monospace}.pay a{color:#086bc8}.pay button:disabled{opacity:.55;cursor:not-allowed}.pay-notice{background:#edf8ff;padding:12px;border-radius:10px;margin-top:12px}</style></head><body><main class="pay"><a href="/">← Stüdyo Kartal</a><div class="pay-card"><p class="eyebrow">Onaylanan çekim</p><h1>Çekim ödemesi</h1><p>'+esc(a.reference)+' · '+esc(a.date)+' '+esc(a.time)+'</p><p class="pay-total">'+esc(money(a.amountMinor))+'</p><p>'+esc(label)+'</p></div>'+
 (paid?'<div class="pay-card"><h2>Teşekkür ederiz</h2><p>Ödemeniz stüdyo tarafından doğrulandı.</p></div>':
 '<div class="pay-card"><h2>Havale / EFT</h2>'+
 (bankPending?'<p>'+esc(bankDetails.bankName)+'</p><p>Hesap sahibi: <strong>'+esc(bankDetails.recipient)+'</strong></p><p class="pay-code">'+esc(bankDetails.iban)+'</p><p>Açıklama: <strong>'+esc(a.reference)+'</strong></p><p>'+esc(bankDetails.instructions||'')+'</p><p>Ödeme banka hesabında görüldüğünde yetkili teyit eder. Henüz ödeme alındı olarak işaretlenmedi.</p>':bank?'<p>Onaylanan tutarı işletmenin IBAN hesabına gönderin. IBAN bilgisi seçiminizden sonra gösterilir.</p><form method="post"><button class="button" name="method" value="bank">Havale / EFT seç</button></form>':'<p>Havale ile ödeme şu anda kullanılamıyor.</p>')+'</div>'+
 '<div class="pay-card"><h2>Kredi veya banka kartı</h2>'+(card?'<p>'+esc(p.provider)+' güvenli ödeme sayfasına yönlendirileceksiniz. Kart bilgileri bu sitede alınmaz.</p><form method="post"><button name="method" value="card" class="button">Kartla öde</button></form>':cardPending?(a.checkoutURL?'<p>Ödeme işlemi henüz doğrulanmadı.</p><a class="button" href="'+esc(a.checkoutURL)+'">Güvenli ödeme sayfasına dön</a>':'<p>Ödeme oturumu hazırlanıyor. Bir süre sonra bu sayfayı yenileyin.</p>'):'<p>Kart ödeme sağlayıcısı henüz aktif değil.</p>')+'</div>')+
 (!ready?'<p class="pay-notice">Önizleme: gerçek ödeme alınmaz. Örnek IBAN: TR00 0000 0000 0000 0000 0000 00 (geçersiz, para göndermeyin).</p>':'')+'<p>Rezervasyon ve ödeme sorularınız için <a href="/iletisim/">iletişim</a>.</p></main></body></html>';
}
export async function startPayment(cms,token,method,{env=process.env,fetcher=fetch}={}){
 const a=order(cms,token);const available=paymentAvailability(cms,env);
 if(a.demo||!available.ready||a.amountMinor<=0)fail('Önizleme sürümünde gerçek ödeme alınmaz.',409);
 if(a.paymentStatus==='paid')fail('Bu ödeme daha önce tamamlandı.',409);
 if(method==='bank'){
  if(!available.bank)fail('Havale kullanılamıyor.',409);if(['card-creating','card-pending'].includes(a.paymentStatus))fail('Kart ödeme işlemi bekliyor.',409);
  if(a.paymentStatus!=='transfer-pending'){const p=cms.payment();cms.changeAppointment(a.reference,{...a,paymentStatus:'transfer-pending',paymentMethod:'bank',bankInstructions:{bankName:p.bankName,recipient:p.recipient,iban:p.iban,instructions:p.instructions}},'Havale seçildi');}
  return {url:'/odeme/'+token};
 }
 if(method!=='card'||!available.card)fail('Kart ödeme sağlayıcısı bağlı değil.',409);
 if(a.paymentStatus==='transfer-pending'||a.paymentStatus==='card-creating')fail('Başka ödeme işlemi bekliyor.',409);
 if(a.paymentStatus==='card-pending'&&a.checkoutURL)return {url:a.checkoutURL};
 const g=gatewayConfig(env);
 // Store the durable idempotency key before contacting the merchant adapter.
 cms.changeAppointment(a.reference,{...a,paymentStatus:'card-creating',paymentMethod:'card'},'Kart oturumu hazırlanıyor');
 try{
  const response=await fetcher(g.create,{method:'POST',headers:{'Authorization':'Bearer '+g.secret,'Content-Type':'application/json','Idempotency-Key':a.reference},body:JSON.stringify({reference:a.reference,amountMinor:a.amountMinor,currency:'TRY',returnUrl:g.origin+'/odeme/'+token,webhookUrl:g.origin+'/api/payment/webhook'}),redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw Error('Gateway failure');
  const data=await response.json(),url=secureURL(data.checkoutUrl);
  if(!url||url.origin!==g.redirect||typeof data.paymentId!=='string'||!/^[\w.-]{1,150}$/.test(data.paymentId))throw Error('Bad adapter response');
  cms.changeAppointment(a.reference,{...a,paymentStatus:'card-pending',paymentMethod:'card',providerPaymentId:data.paymentId,checkoutURL:url.href},'Kart ödeme oturumu açıldı');return {url:url.href};
 } catch{
  cms.changeAppointment(a.reference,{...a,paymentStatus:'unpaid'},'Kart bağlantısı başarısız');
  fail('Kart ödeme sayfası açılamadı. Lütfen tekrar deneyin.',502);
 }
}
export function verifyPaymentWebhook(cms,raw,headers,env=process.env){
 const g=gatewayConfig(env);if(!g)fail('Ödeme bağlantısı kapalı.',404);
 const ts=String(headers['x-payment-timestamp']||''),signature=String(headers['x-payment-signature']||'');
 if(!/^\d{10}$/.test(ts)||Math.abs(Date.now()/1000-Number(ts))>300||!/^[a-f0-9]{64}$/i.test(signature))fail('İmza geçersiz.',403);
 const expected=createHmac('sha256',g.webhook).update(ts+'.'+raw).digest();
 if(!timingSafeEqual(expected,Buffer.from(signature,'hex')))fail('İmza geçersiz.',403);
 let e;try{e=JSON.parse(raw)}catch{fail('Geçersiz bildirim.')}
 if(!cms.status().releaseApproved)fail('Ödeme bağlantısı kapalı.',404);
 const a=cms.appointment(e.reference);
 if(!a||a.demo||a.status!=='approved'||a.providerPaymentId!==e.paymentId||a.amountMinor!==e.amountMinor||e.currency!=='TRY')fail('Sipariş veya tutar doğrulanamadı.',409);
 if(a.paymentStatus==='paid')return {ok:true};
 if(a.paymentStatus!=='card-pending')fail('Ödeme durumu geçersiz.',409);
 if(e.status==='paid'){cms.changeAppointment(a.reference,{...a,paymentStatus:'paid',paidAt:new Date().toISOString(),checkoutURL:undefined},'Kart ödemesi imzalı bildirimle doğrulandı');}
 else if(e.status==='failed'||e.status==='cancelled'){cms.changeAppointment(a.reference,{...a,paymentStatus:'unpaid',checkoutURL:undefined,providerPaymentId:undefined},'Kart ödemesi başarısız veya iptal');}
 else fail('Bilinmeyen ödeme durumu.');
 return {ok:true};
}
