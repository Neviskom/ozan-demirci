(() => {
  'use strict';
  const page = document.querySelector('[data-booking-page]');
  if (!page || page.dataset.bookingPage === 'equipment') return;
  const $ = selector => page.querySelector(selector);
  const $$ = selector => [...page.querySelectorAll(selector)];
  const baseURL = new URL('./', document.currentScript?.src || location.href);
  const catalogURL = new URL('catalog.json', baseURL);
  const durationOptions = [1, 2, 3, 4, 5, 6, 8];
  const storageKey = 'studyo-kartal-quote-v1';
  const packageSelect = $('#bk-package-select');
  const durationSelect = $('#bk-duration-select');
  const form = $('#bk-reservation-form');
  const submit = $('#bk-submit');
  const status = $('#bk-booking-status');
  const result = $('#bk-booking-result');
  let catalog;
  let state;
  let mode = 'checking';
  let sending = false;
  let copyContent = '';
  const formatter = new Intl.NumberFormat('tr-TR', {style:'currency', currency:'TRY', maximumFractionDigits:0});
  const money = value => formatter.format(value);
  const instantParts = new Intl.DateTimeFormat('en-GB', {
    timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit',
    hour:'2-digit',minute:'2-digit',hourCycle:'h23'
  });
  const getDateParts = instant => {
    const parts = Object.fromEntries(instantParts.formatToParts(instant).map(({type,value}) => [type,value]));
    return {date: parts.year+'-'+parts.month+'-'+parts.day, time: parts.hour+':'+parts.minute};
  };
  const safeFetch = async (url,options={}) => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try { return await fetch(url,{...options,signal:controller.signal}); }
    finally { clearTimeout(timeout); }
  };
  const getJSON = async (url,options={}) => {
    const res = await safeFetch(url,options);
    if (!res.headers.get('content-type')?.includes('application/json')) throw new Error('Beklenen veri alınamadı.');
    const body = await res.json();
    if (!res.ok || body.ok === false) throw new Error(body.error || 'İşlem tamamlanamadı.');
    return body;
  };
  function message(text, error=false) {
    if (!status) return;
    status.textContent = text;
    status.hidden = !text;
    status.classList.toggle('bk-error',error);
    status.setAttribute('role',error?'alert':'status');
  }
  function readStored(){
    try {const parsed=JSON.parse(sessionStorage.getItem(storageKey)||'null');return parsed && parsed.version===catalog.version?parsed:null}
    catch {return null}
  }
  function saveState(){
    try {sessionStorage.setItem(storageKey,JSON.stringify({version:catalog.version,packageId:state.packageId,duration:state.duration,qty:state.qty}));}
    catch {/* Booking does not require storage. */}
  }
  const selected = () => catalog.packages.find(p=>p.id===state.packageId);
  const cap = (a,p=selected()) => p.includedAddonIds.includes(a.id)?0:Number(a.maxByPackage?.[p.id]??a.max);
  function normalizeQty(num,max){
    const val=Number(num);
    return Number.isFinite(val)?Math.min(max,Math.max(0,Math.trunc(val))):0;
  }
  function normalizeState(){
    const p=selected();
    state.qty=Object.fromEntries(catalog.addons.map(a=>[a.id,normalizeQty(state.qty?.[a.id],cap(a,p))]));
  }
  function selectPackage(id, preset=true){
    const p=catalog.packages.find(x=>x.id===id);
    if(!p) return;
    state.packageId=id;
    if(preset)state.duration=p.duration;
    normalizeState();
    render();
  }
  function compute(){
    const p=selected();
    const addons=catalog.addons.filter(a=>state.qty[a.id]>0).map(a=>({
      id:a.id,name:a.name,quantity:state.qty[a.id],
      subtotal:a.price*state.qty[a.id]*(a.unit==='hour'?state.duration:1)
    }));
    const base=p.hourlyRate*state.duration;
    const extras=addons.reduce((acc,a)=>acc+a.subtotal,0);
    return {base,extras,total:base+extras,addons,packageName:p.name};
  }
  function render(){
    const p=selected();
    const quote=compute();
    packageSelect.value=state.packageId;
    durationSelect.value=String(state.duration);
    $$('.bk-package').forEach(card=>{
      const active=card.dataset.packageCard===state.packageId;
      card.classList.toggle('bk-package-selected',active);
      const button=card.querySelector('[data-choose-package]');
      button.setAttribute('aria-pressed',String(active));
      button.firstChild.nodeValue=active?'Seçili paket ':'Paketi seç ';
    });
    $$('[data-addon-row]').forEach(row=>{
      const a=catalog.addons.find(a=>a.id===row.dataset.addonRow);
      if(!a)return;
      const input=row.querySelector('[data-addon-qty]');
      const included=p.includedAddonIds.includes(a.id);
      const max=cap(a,p);
      input.max=String(max);
      input.value=String(state.qty[a.id]);
      input.disabled=max===0;
      row.classList.toggle('bk-addon-unavailable',max===0);
      row.classList.toggle('bk-addon-selected',state.qty[a.id]>0);
      row.querySelector('[data-addon-note]').textContent=included?'Pakete dahil':max===0?'Bu paket kapasitesinde ek adet yok':'En fazla '+max+' adet';
      row.querySelector('[data-step="-1"]').disabled=max===0 || state.qty[a.id]===0;
      row.querySelector('[data-step="1"]').disabled=max===0 || state.qty[a.id]>=max;
    });
    $('#bk-summary-package').textContent=p.name+' · '+state.duration+' saat';
    $('#bk-base').textContent=money(quote.base);
    $('#bk-extras').textContent=money(quote.extras);
    $('#bk-total').textContent=money(quote.total);
    const list=$('#bk-addon-summary');
    list.replaceChildren(...quote.addons.map(a=>{
      const li=document.createElement('li'),label=document.createElement('span'),value=document.createElement('strong');
      label.textContent=a.quantity+' × '+a.name;value.textContent=money(a.subtotal);
      li.append(label,value);return li;
    }));
    saveState();
  }
  function updateDate(){
    if (!form) return;
    const date=form.elements.date;
    const time=form.elements.time;
    const now=getDateParts(new Date());
    date.min=now.date;
    if(date.value===now.date) {
      const delta=15*60*1000-Date.now()%(15*60*1000);
      const next=getDateParts(new Date(Date.now()+delta));
      time.min=next.date===now.date?next.time:'23:59';
    } else time.removeAttribute('min');
    time.setCustomValidity('');
  }
  const bindControls=()=>{
    packageSelect.addEventListener('change',()=>selectPackage(packageSelect.value));
    durationSelect.addEventListener('change',()=>{
      const v=Number(durationSelect.value); if(durationOptions.includes(v)){state.duration=v;render();}
    });
    $$('[data-choose-package]').forEach(button=>button.addEventListener('click',()=>{
      selectPackage(button.dataset.choosePackage);
      $('#teklif')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
    }));
    $$('[data-addon-qty]').forEach(input=>{
      const apply=()=>{
        const a=catalog.addons.find(x=>x.id===input.dataset.addonQty);
        state.qty[a.id]=normalizeQty(input.value,cap(a));render();
      };
      input.addEventListener('change',apply);
      // Yazarken de toplamı güncelle; alan boşken kullanıcının yazmasını bölme.
      input.addEventListener('input',()=>{ if(input.value.trim()!=='') apply(); });
    });
    $$('[data-step]').forEach(button=>button.addEventListener('click',()=>{
      const id=button.closest('[data-addon-row]').dataset.addonRow;
      const a=catalog.addons.find(x=>x.id===id);
      state.qty[id]=normalizeQty(state.qty[id]+Number(button.dataset.step),cap(a));render();
    }));
    $('#bk-reset')?.addEventListener('click',()=>{
      state.qty={};normalizeState();render();
    });
  };
  function applyURL(){
    const url=new URL(location.href);
    let changed=false;
    const packageId=url.searchParams.get('package');
    if(packageId && catalog.packages.some(p=>p.id===packageId)){
      selectPackage(packageId);url.searchParams.delete('package');changed=true;
    }
    const add=url.searchParams.get('add');
    if(add){
      const a=catalog.addons.find(x=>x.id===add);
      if(a){
        let description='';
        if(selected().includedAddonIds.includes(a.id)){
          description=a.name+' seçili pakete zaten dahil.';
        }else{
          if(cap(a)===0){
            const alternative=catalog.packages.find(p=>cap(a,p)>0);
            if(alternative){selectPackage(alternative.id);description='Ek ekipman için '+alternative.name+' paketine geçildi. ';}
          }
          const old=state.qty[a.id];
          state.qty[a.id]=normalizeQty(old+1,cap(a));render();
          description+=state.qty[a.id]>old?a.name+' çekim planına eklendi.':
            cap(a)>0?a.name+' için seçilen paketin azami adedine ulaşılmış.':'Seçili pakette ek '+a.name.toLocaleLowerCase('tr-TR')+' bulunmuyor.';
        }
        const list=$('#bk-config-title');
        if(list){const p=document.createElement('p');p.className='bk-notice';p.setAttribute('role','status');p.textContent=description;list.after(p)}
      }
      url.searchParams.delete('add');changed=true;
    }
    if(changed)history.replaceState(null,'',url.pathname+url.search+url.hash);
    if(form){
      const service=url.searchParams.get('service');
      if([...form.elements.service.options].some(o=>o.value===service))form.elements.service.value=service;
      const date=url.searchParams.get('date'), time=url.searchParams.get('time');
      if(date && /^\d{4}-\d{2}-\d{2}$/.test(date))form.elements.date.value=date;
      if(time && /^([01]\d|2[0-3]):[0-5]\d$/.test(time))form.elements.time.value=time;
      if(date||time){url.searchParams.delete('date');url.searchParams.delete('time');history.replaceState(null,'',url.pathname+url.search+url.hash);}
    }
  }
  async function setupBooking(){
    if(!form)return;
    const fieldset=$('#bk-contact-fields');
    const modeStatus=$('#bk-form-mode');
    updateDate();
    form.elements.date.addEventListener('change', updateDate);
    form.elements.time.addEventListener('input',()=>form.elements.time.setCustomValidity(''));
    try{
      const health=await getJSON(new URL('/api/health',location.origin),{cache:'no-store',credentials:'same-origin'});
      mode=health.ok===true?'server':'preview';
    }catch{mode='preview'}
    if(mode==='server'){
      fieldset.disabled=false;
      fieldset.hidden=false;
      modeStatus.hidden=true;
    }else{
      fieldset.disabled=true;
      fieldset.hidden=true;
      modeStatus.classList.add('bk-preview-note');
      modeStatus.textContent='Önizleme modu: Talep sunucusu bağlı değil. İletişim bilgisi istenmez. Çekim planını cihazında hazırlayıp kopyalayabilirsin; stüdyoya gönderilmez.';
      submit.firstChild.nodeValue='Çekim planını hazırla ';
      $('#bk-form-caption').textContent='Yalnızca yerel plan özeti oluşturulur; rezervasyon gönderilmez.';
      $('#bk-summary-title').closest('.bk-summary').querySelector('.bk-summary-caption').textContent='Önizleme fiyatı. Bu tutar yerel plan özeti içindir.';
    }
    submit.disabled=false;
  }
  function validDateTime(){
    updateDate();
    const date=form.elements.date.value;
    const time=form.elements.time.value;
    const start=new Date(date+'T'+time+':00+03:00');
    const valid=Number.isFinite(start.getTime()) && getDateParts(start).date===date && getDateParts(start).time===time && start.getTime()>Date.now();
    if(!valid)form.elements.time.setCustomValidity('Geçmiş tarih veya saat seçilemez. İstanbul saat dilimine göre geçerli bir saat seç.');
    return form.reportValidity() && valid;
  }
  function renderSuccess({preview,reference,summary,quote}){
    const title=$('#bk-result-title'),desc=$('#bk-result-text'),label=$('#bk-result-label'),ref=$('#bk-reference'),local=$('#bk-local-summary'),amount=$('#bk-confirm-total'),copy=$('#bk-copy-reference');
    result.classList.toggle('bk-local-result',preview);
    title.textContent=preview?'Çekim planın hazır':'Çekim talebin alındı';
    desc.textContent=preview?'Bu özet cihazında hazırlandı; stüdyoya bir talep gönderilmedi.':'Rezervasyonun henüz onaylanmadı. Talep numaranı sakla.';
    label.textContent=preview?'Plan durumu':'Talep numarası';
    ref.textContent=preview?'Yerel önizleme':reference;
    local.hidden=!preview;
    local.textContent=preview?summary:'';
    amount.textContent='Tahmini toplam: '+money(quote.total)+(quote.demo?' (örnek fiyat).':'.');
    copy.textContent=preview?'Plan özetini kopyala':'Talep numarasını kopyala';
    copyContent=preview?summary:reference;
    $('#bk-copy-status').textContent='';
    result.hidden=false;
    result.focus();
  }
  function buildLocalSummary(data, quote){
    const service=form.elements.service.selectedOptions[0].textContent;
    return [
      'STÜDYO KARTAL – YEREL ÇEKİM PLANI',
      service,quote.packageName+' · '+data.duration+' saat',data.date+' · '+data.time+' (İstanbul)',
      ...quote.addons.map(a=>a.quantity+' × '+a.name+' — '+money(a.subtotal)),
      'Tahmini toplam: '+money(quote.total)+(catalog.demo?' (örnek fiyat)':''),
      'Bu plan stüdyoya gönderilmedi. Rezervasyon değildir.'
    ].join('\n');
  }
  function bindBooking(){
    if(!form)return;
    form.addEventListener('submit',async event=>{
      event.preventDefault();if(sending||mode==='checking'||!catalog)return;
      if(!validDateTime())return;
      const fields=new FormData(form),quote=compute();
      const data={
        service:String(fields.get('service')||''),duration:state.duration,date:String(fields.get('date')||''),time:String(fields.get('time')||''),
        packageId:state.packageId,catalogVersion:catalog.version,addons:quote.addons.map(({id,quantity})=>({id,quantity}))
      };
      message('');
      result.hidden=true;
      if(mode==='preview'){
        renderSuccess({preview:true,summary:buildLocalSummary(data,quote),quote:{...quote,demo:catalog.demo}});
        return;
      }
      Object.assign(data,{
        name:String(fields.get('name')||'').trim(),email:String(fields.get('email')||'').trim(),
        phone:String(fields.get('phone')||'').trim(),notes:String(fields.get('notes')||'').trim(),
        consent:fields.get('consent')==='on',website:String(fields.get('website')||'')
      });
      sending=true;submit.disabled=true;form.setAttribute('aria-busy','true');
      message('Çekim talebin gönderiliyor…');
      try{
        const response=await getJSON(new URL('/api/booking',location.origin),{
          method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)
        });
        if(response.ok!==true||typeof response.reference!=='string'||!Number.isFinite(response.quote?.total))throw new Error('Sunucu talebi doğrulamadı. Lütfen bağlantını kontrol et.');
        form.reset();updateDate();
        message('');
        renderSuccess({preview:false,reference:response.reference,quote:response.quote});
        submit.disabled=true;
      }catch(error){
        message(error?.name==='AbortError'?'Bağlantı zaman aşımına uğradı. Gönderim durumunu stüdyoyla teyit et.':error.message||'Talep gönderilemedi. Lütfen tekrar dene.',true);
      }finally{
        sending=false;form.removeAttribute('aria-busy');if(result.hidden)submit.disabled=false;
      }
    });
    $('#bk-copy-reference')?.addEventListener('click',async()=>{
      const copyStatus=$('#bk-copy-status');if(!copyContent)return;
      try{await navigator.clipboard.writeText(copyContent);copyStatus.textContent='Kopyalandı.'}
      catch{
        const selection=window.getSelection(),range=document.createRange();
        const source=mode==='preview'?$('#bk-local-summary'):$('#bk-reference');
        range.selectNodeContents(source);selection?.removeAllRanges();selection?.addRange(range);
        copyStatus.textContent='Metin seçildi. Kopyalama kısayolunu kullanabilirsin.';
      }
    });
  }
  async function init(){
    try{
      catalog=await getJSON(catalogURL,{cache:'no-store',credentials:'same-origin'});
      if(!Array.isArray(catalog.packages)||!catalog.packages.length||!Array.isArray(catalog.addons))throw new Error('Katalog eksik.');
      const stored=readStored();
      state={
        packageId:catalog.packages.some(p=>p.id===stored?.packageId)?stored.packageId:catalog.packages[0].id,
        duration:durationOptions.includes(stored?.duration)?stored.duration:catalog.packages[0].duration,
        qty:stored?.qty||{}
      };
      normalizeState();bindControls();render();applyURL();bindBooking();await setupBooking();
    }catch(error){
      const notice=$('#bk-catalog-error');if(notice){notice.hidden=false;notice.textContent='Paket kataloğu yüklenemedi. Fiyat hesaplama veya talep gönderme için sayfayı yenile.'}
      $$('button[data-choose-package],input[data-addon-qty],button[data-step],#bk-package-select,#bk-duration-select,#bk-reset,#bk-submit').forEach(el=>el.disabled=true);
      const next=$('.bk-summary-next');if(next){next.removeAttribute('href');next.setAttribute('aria-disabled','true')}
      if(form){$('#bk-form-mode').textContent='Katalog yüklenemedi; şu anda çekim talebi oluşturulamaz.';}
      console.warn('Katalog başlatılamadı:',error?.message);
    }
  }
  init();
})();
