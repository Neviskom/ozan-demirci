(() => {
 'use strict';
 const hero=document.querySelector('[data-home-carousel]');
 if(!hero)return;
 const frames=[...hero.querySelectorAll('[data-home-frame]')], thumbs=[...document.querySelectorAll('[data-home-thumb]')];
 const rail=document.querySelector('.home-thumb-track'), status=hero.querySelector('[data-home-view-label]');
 const copy=hero.querySelector('.home-hero-inner');
 const copyNodes=Object.fromEntries(['category','headline','description'].map(key=>[key,hero.querySelector('[data-copy-'+key+']')]));
 const spots=[...hero.querySelectorAll('[data-home-spot]')], info=hero.querySelector('#home-spot-info');
 let index=0, request=0;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function closeSpot(){info.hidden=true;spots.forEach(b=>b.setAttribute('aria-expanded','false'))}
 spots.forEach(b=>b.addEventListener('click',()=>{
   const open=b.getAttribute('aria-expanded')==='true';closeSpot();if(open)return;
   info.querySelector('[data-spot-title-output]').textContent=b.dataset.spotTitle;
   info.querySelector('[data-spot-copy-output]').textContent=b.dataset.spotCopy;
   info.querySelector('[data-spot-link]').href=b.dataset.spotUrl;
   info.hidden=false;b.setAttribute('aria-expanded','true');
 }));
 info.querySelector('[data-close-spot]').addEventListener('click',()=>{const active=spots.find(b=>b.getAttribute('aria-expanded')==='true');closeSpot();active?.focus()});
 hero.addEventListener('keydown',e=>{if(e.key==='Escape'&&!info.hidden){const active=spots.find(b=>b.getAttribute('aria-expanded')==='true');closeSpot();active?.focus()}});
 async function select(next){
   if(!Number.isInteger(next))return;
   next=(next+frames.length)%frames.length;
   const token=++request, frame=frames[next];try{await frame.decode?.()}catch{return}
   if(token!==request)return;
   index=next;closeSpot();hero.dataset.activeAngle=String(index);
   frames.forEach((f,i)=>{f.classList.toggle('is-active',i===index);if(i===index)f.removeAttribute('aria-hidden');else f.setAttribute('aria-hidden','true')});
   thumbs.forEach((t,i)=>{t.classList.toggle('is-active',i===index);t.setAttribute('aria-pressed',String(i===index))});
   const selected=thumbs[index].dataset;
   copyNodes.category.textContent=selected.sloganCategory;
   copyNodes.headline.textContent=selected.sloganHeadline;
   copyNodes.description.textContent=selected.sloganDescription;
   if(!reduce.matches&&copy.animate)copy.animate([{opacity:.35,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,easing:'ease-out'});
   status.textContent=selected.homeLabel;
   if(rail.scrollWidth>rail.clientWidth+1){
      const r=thumbs[index].getBoundingClientRect(), track=rail.getBoundingClientRect();
      if(r.left<track.left||r.right>track.right)rail.scrollBy({left:r.left-track.left-(rail.clientWidth-r.width)/2,behavior:reduce.matches?'auto':'smooth'});
   }
 }
 thumbs.forEach((t,i)=>t.addEventListener('click',()=>select(i)));
 document.querySelectorAll('[data-home-step]').forEach(b=>b.addEventListener('click',()=>select(index+Number(b.dataset.homeStep))));
 rail.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();
   const i=(index+(e.key==='ArrowRight'?1:-1)+frames.length)%frames.length;select(i);thumbs[i].focus({preventScroll:true});
 });
 const form=document.querySelector('#home-quick-form');
 if(form){
   const localNow=()=>Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(p=>[p.type,p.value]));
   const validate=()=>{const n=localNow(), date=n.year+'-'+n.month+'-'+n.day, time=n.hour+':'+n.minute;
     form.elements.date.min=date;form.elements.time.setCustomValidity(form.elements.date.value===date&&form.elements.time.value&&form.elements.time.value<=time?'İleri bir saat seçin.':'')};
   validate();form.elements.date.addEventListener('change',validate);form.elements.time.addEventListener('change',validate);form.addEventListener('submit',e=>{validate();if(!form.checkValidity()){e.preventDefault();form.reportValidity()}});
 }
})();
