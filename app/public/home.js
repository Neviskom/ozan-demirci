(() => {
 'use strict';
 const hero=document.querySelector('[data-home-carousel]');
 if(!hero)return;
 const frames=[...hero.querySelectorAll('[data-home-frame]')], thumbs=[...document.querySelectorAll('[data-home-thumb]')];
 const rail=document.querySelector('.home-thumb-track'), status=hero.querySelector('[data-home-view-label]');
 const copy=hero.querySelector('.home-hero-inner');
 const copyNodes=Object.fromEntries(['first','accent','service','description'].map(key=>[key,hero.querySelector('[data-copy-'+key+']')]));
 const spots=[...hero.querySelectorAll('[data-home-spot]')], info=hero.querySelector('#home-spot-info');
 let index=0, request=0;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 // Anchor each expandable card to its actual photographed subject. A touch or
 // keyboard click pins it; pointer hover works without an extra click.
 let activeSpot=null,pinned=false,leaveTimer=0;
 const spotContent={
   category:info.querySelector('[data-spot-category-output]'),
   title:info.querySelector('[data-spot-title-output]'),
   description:info.querySelector('[data-spot-copy-output]'),
   action:info.querySelector('[data-spot-action-output]'),
   link:info.querySelector('[data-spot-link]'),
   icons:[...info.querySelectorAll('[data-spot-icon]')]
 };
 function cancelLeave(){clearTimeout(leaveTimer)}
 function closeSpot(){
   cancelLeave();info.hidden=true;activeSpot=null;pinned=false;
   spots.forEach(b=>b.setAttribute('aria-expanded','false'))
 }
 function scheduleClose(){
   cancelLeave();if(!pinned)leaveTimer=setTimeout(()=>{if(!info.matches(':hover')&&!info.contains(document.activeElement))closeSpot()},240)
 }
 function positionInfo(){
   if(!activeSpot||info.hidden)return;
   const area=hero.getBoundingClientRect(),dot=activeSpot.getBoundingClientRect();
   const x=dot.left+dot.width/2-area.left,y=dot.top+dot.height/2-area.top;
   const w=info.offsetWidth,h=info.offsetHeight,margin=12,gap=22;
   const clamp=(v,min,max)=>Math.max(min,Math.min(v,Math.max(min,max)));
   let side,left,top;
   if(x+gap+w<=area.width-margin){side='right';left=x+gap;top=clamp(y-h/2,margin,area.height-h-margin)}
   else if(x-gap-w>=margin){side='left';left=x-gap-w;top=clamp(y-h/2,margin,area.height-h-margin)}
   else{
     side=y-gap-h>=margin?'top':'bottom';
     left=clamp(x-w/2,margin,area.width-w-margin);
     top=clamp(side==='top'?y-gap-h:y+gap,margin,area.height-h-margin);
   }
   info.dataset.side=side;info.style.left=left+'px';info.style.top=top+'px';
   info.style.setProperty('--tip-y',clamp(y-top,15,h-15)+'px');
   info.style.setProperty('--tip-x',clamp(x-left,15,w-15)+'px');
 }
 function openSpot(b,pin=false){
   if(index!==0||b.hidden)return;
   cancelLeave();activeSpot=b;pinned=pin;
   const d=b.dataset;
   spotContent.title.textContent=d.spotTitle;
   spotContent.category.textContent=d.spotCategory;
   spotContent.description.textContent=d.spotCopy;
   spotContent.action.textContent=d.spotAction;
   spotContent.link.href=d.spotUrl;
   spotContent.icons.forEach(icon=>{icon.hidden=icon.dataset.spotIcon!==d.spotTone});
   info.dataset.tone=d.spotTone;
   spots.forEach(other=>other.setAttribute('aria-expanded',String(other===b)));
   info.hidden=false;positionInfo();
 }
 // The mobile crop shows only a portion of the panorama. Hide a point only
 // if its real image position is outside that crop or overlaps the headline.
 function positionSpots(){
   const frame=frames[0],area=hero.getBoundingClientRect();
   if(!frame.naturalWidth||!frame.naturalHeight)return;
   const scale=Math.max(area.width/frame.naturalWidth,area.height/frame.naturalHeight);
   const imageWidth=frame.naturalWidth*scale,imageHeight=frame.naturalHeight*scale;
   const objectPosition=getComputedStyle(frame).objectPosition.split(' ');
   const fraction=(v)=>v?.endsWith('%')?parseFloat(v)/100:.5;
   const offsetX=(area.width-imageWidth)*fraction(objectPosition[0]);
   const offsetY=(area.height-imageHeight)*fraction(objectPosition[1]);
   const textAreas=[...copy.querySelectorAll('.home-hero-service,[data-copy-first],[data-copy-accent],.home-hero-description')].map(el=>el.getBoundingClientRect());
   spots.forEach(b=>{
     const x=offsetX+imageWidth*Number(b.dataset.spotX)/100,y=offsetY+imageHeight*Number(b.dataset.spotY)/100;
     b.style.left=x+'px';b.style.top=y+'px';
     const overlaps=textAreas.some(r=>x+area.left>=r.left-8&&x+area.left<=r.right+8&&y+area.top>=r.top-8&&y+area.top<=r.bottom+8);
     b.hidden=x<18||x>area.width-18||y<18||y>area.height-18||overlaps;
     if(b.hidden&&activeSpot===b)closeSpot();
   });
   positionInfo();
 }
 spots.forEach(b=>{
   b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){if(activeSpot!==b)openSpot(b);else cancelLeave()}});
   b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')scheduleClose()});
   b.addEventListener('click',e=>{
     if(pinned&&activeSpot===b){closeSpot();return}
     openSpot(b,true);if(e.detail===0)spotContent.link.focus({preventScroll:true})
   });
 });
 info.addEventListener('pointerenter',cancelLeave);
 info.addEventListener('pointerleave',scheduleClose);
 info.addEventListener('focusin',cancelLeave);
 info.addEventListener('focusout',scheduleClose);
 info.querySelector('[data-close-spot]').addEventListener('click',()=>{const active=activeSpot;closeSpot();active?.focus({preventScroll:true})});
 hero.addEventListener('keydown',e=>{if(e.key==='Escape'&&!info.hidden){const active=activeSpot;closeSpot();active?.focus({preventScroll:true})}});
 document.addEventListener('pointerdown',e=>{if(!info.hidden&&!info.contains(e.target)&&!spots.some(b=>b.contains(e.target)))closeSpot()});
 frames[0].addEventListener('load',positionSpots);
 window.addEventListener('resize',positionSpots);
 if(typeof ResizeObserver==='function')new ResizeObserver(positionSpots).observe(hero);
 positionSpots();
 document.fonts?.ready.then(positionSpots);
 async function select(next){
   if(!Number.isInteger(next))return;
   next=(next+frames.length)%frames.length;
   const token=++request, frame=frames[next];try{await frame.decode?.()}catch{return}
   if(token!==request)return;
   index=next;closeSpot();hero.dataset.activeAngle=String(index);
   frames.forEach((f,i)=>{f.classList.toggle('is-active',i===index);if(i===index)f.removeAttribute('aria-hidden');else f.setAttribute('aria-hidden','true')});
   thumbs.forEach((t,i)=>{t.classList.toggle('is-active',i===index);t.setAttribute('aria-pressed',String(i===index))});
   const selected=thumbs[index].dataset;
   copyNodes.first.textContent=selected.sloganFirst;
   copyNodes.accent.textContent=selected.sloganAccent;
   copyNodes.service.textContent=selected.sloganService;
   hero.querySelectorAll('[data-hero-icon]').forEach(el=>{el.hidden=Number(el.dataset.heroIcon)!==index});
   copyNodes.description.textContent=selected.sloganDescription;
   if(!reduce.matches&&copy.animate)copy.animate([{opacity:.35,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,easing:'ease-out'});
   status.textContent=selected.homeLabel;
   if(index===0)positionSpots();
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
