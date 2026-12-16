import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {approveBooking,paymentAvailability,startPayment,verifyPaymentWebhook} from '../admin/payments.mjs';
import {validIban} from '../admin/cms.mjs';

const env={PUBLIC_ORIGIN:'https://studio.invalid',PAYMENT_GATEWAY_CREATE_URL:'https://adapter.invalid/checkout',PAYMENT_GATEWAY_REDIRECT_ORIGIN:'https://gateway.invalid',PAYMENT_GATEWAY_API_SECRET:'fixture-secret',PAYMENT_WEBHOOK_SECRET:'a'.repeat(64)};
function fixture(){
 const appointments={};
 // Synthetic zero-bank-number fixture; never shown to customers.
 const iban='TR'+String(98n-(BigInt('0'.repeat(22)+'292700')%97n)).padStart(2,'0')+'0'.repeat(22);
 const p={bankEnabled:true,cardEnabled:true,bankName:'TEST',recipient:'QA',iban,provider:'Fixture',instructions:'Only test'};
 assert.ok(validIban(iban));
 return {payment:()=>p,status:()=>({releaseApproved:true}),catalog:()=>({demo:false}),appointment:r=>appointments[r],appointments:()=>appointments,byToken:t=>Object.values(appointments).find(a=>a.token===t),changeAppointment:(r,a)=>appointments[r]=a};
}
const record=(ref='ST-TEST-1')=>({reference:ref,quote:{total:2345,demo:false},startsAt:'2026-12-22T10:00:00Z',endsAt:'2026-12-22T12:00:00Z',service:'podcast',date:'2026-12-22',time:'13:00'});
test('Kart: sunucu tutarı, izinli sağlayıcı yönlendirmesi, imzalı bildirim, çifte ödeme engeli',async()=>{
 const cms=fixture();const a=approveBooking(cms,record(),'approve');
 assert.equal(paymentAvailability(cms,env).card,true);assert.equal(a.amountMinor,234500);
 let requested;
 const r=await startPayment(cms,a.token,'card',{env,fetcher:async(url,opts)=>{requested=JSON.parse(opts.body);assert.equal(opts.headers['Idempotency-Key'],a.reference);return {ok:true,json:async()=>({paymentId:'PAY-1',checkoutUrl:'https://gateway.invalid/session'})}}});
 assert.equal(r.url,'https://gateway.invalid/session');assert.equal(requested.amountMinor,234500);assert.equal(cms.appointment(a.reference).paymentStatus,'card-pending');
 const event={reference:a.reference,paymentId:'PAY-1',amountMinor:a.amountMinor,currency:'TRY',status:'paid'};
 const send=e=>{const raw=JSON.stringify(e),ts=String(Math.floor(Date.now()/1000));return verifyPaymentWebhook(cms,raw,{'x-payment-timestamp':ts,'x-payment-signature':createHmac('sha256',env.PAYMENT_WEBHOOK_SECRET).update(ts+'.'+raw).digest('hex')},env)};
 assert.throws(()=>verifyPaymentWebhook(cms,JSON.stringify(event),{},env));
 assert.throws(()=>send({...event,amountMinor:1}));
 assert.deepEqual(send(event),{ok:true});assert.equal(cms.appointment(a.reference).paymentStatus,'paid');assert.deepEqual(send(event),{ok:true});
 await assert.rejects(startPayment(cms,a.token,'card',{env}));
 assert.throws(()=>approveBooking(cms,record('OTHER'),'approve'));
});
test('Havale: seçim ödeme değildir, yetkili teyidi gerekir ve örnek IBAN geçersizdir',async()=>{
 const cms=fixture(),a=approveBooking(cms,record(),'approve');
 assert.equal(validIban('TR00 0000 0000 0000 0000 0000 00'),false);
 await startPayment(cms,a.token,'bank',{env});
 assert.equal(cms.appointment(a.reference).paymentStatus,'transfer-pending');
 await assert.rejects(startPayment(cms,a.token,'card',{env}));
 assert.equal(approveBooking(cms,record(),'transfer-confirm').paymentStatus,'paid');
});
