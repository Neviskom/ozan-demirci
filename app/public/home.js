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
 // Equipment discovery starts on hover and remains active for the five
 // real markers. Manual focus or the pause button stops timed changes.
 let activeSpot=null,playing=false,advanceTimer=0,infoHover=false,infoFocus=false;
 let flightAnimation,cardAnimation;
 const flight=hero.querySelector('.home-spot-flight');
 const track=info.querySelector('.home-spot-progress');
 const toggle=info.querySelector('[data-spot-toggle]');
 const spotPosition=info.querySelector('[data-spot-position]');
 const spotContent={
   category:info.querySelector('[data-spot-category-output]'),
   title:info.querySelector('[data-spot-title-output]'),
   description:info.querySelector('[data-spot-copy-output]'),
   action:info.querySelector('[data-spot-action-output]'),
   link:info.querySelector('[data-spot-link]'),
   icons:[...info.querySelectorAll('[data-spot-icon]')]
 };
 const tour=hero.querySelector('#home-inline-tour'),tourOpen=hero.querySelector('[data-open-home-tour]'),tourClose=hero.querySelector('[data-close-home-tour]');
 const galleryParts=[...hero.querySelectorAll('.home-hero-media,.home-hero-shade,.home-viewfinder,.home-hero-inner,.home-hotspots,.home-tour-button')];
 const scriptURL=new URL('tour.js',document.currentScript.src);
 let tourActive=false,tourBooted=false;
 const visibleSpots=()=>spots.filter(b=>!b.hidden);
 function stopAdvance(){
   clearTimeout(advanceTimer);advanceTimer=0;track.classList.remove('is-running');
 }
 function setPlaying(value){
   playing=value;
   toggle.textContent=playing?'Ⅱ':'▶';
   toggle.setAttribute('aria-label',playing?'Otomatik geçişi duraklat':'Otomatik geçişi başlat');
   toggle.setAttribute('aria-pressed',String(playing));
   if(!value)stopAdvance();
 }
 function closeSpot(){
   stopAdvance();setPlaying(false);info.hidden=true;activeSpot=null;infoHover=false;infoFocus=false;
   flightAnimation?.cancel();cardAnimation?.cancel();
   spots.forEach(b=>b.setAttribute('aria-expanded','false'));
 }
 function startAdvance(){
   stopAdvance();
   if(!playing||!activeSpot||info.hidden||infoHover||infoFocus||document.hidden||tourActive||index!==0)return;
   const list=visibleSpots();
   if(list.length<2)return;
   // Restart the three-second countdown whenever a card is read or resumed.
   void track.offsetWidth;track.classList.add('is-running');
   advanceTimer=setTimeout(()=>{
     const current=visibleSpots();
     if(current.length<2||!activeSpot)return;
     const next=current[(current.indexOf(activeSpot)+1)%current.length];
     openSpot(next,true);
   },3000);
 }
 function positionInfo(){
   if(!activeSpot||info.hidden)return;
   const area=hero.getBoundingClientRect(),dot=activeSpot.getBoundingClientRect();
   const x=dot.left+dot.width/2-area.left,y=dot.top+dot.height/2-area.top;
   const w=info.offsetWidth,h=info.offsetHeight,margin=12,gap=24;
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
 function animateFlight(from,to){
   if(reduce.matches)return;
   // On the very first interaction there is no active marker yet. Begin the
   // incoming light at the preceding visible marker, just as in the loop.
   const list=visibleSpots();
   if(!from&&list.length>1)from=list[(list.indexOf(to)-1+list.length)%list.length];
   to.querySelector('.home-hotspot-dot')?.animate?.([{boxShadow:'0 0 0 0 #78d8ffdd'},{boxShadow:'0 0 0 15px #78d8ff00'}],{duration:680,easing:'ease-out'});
   if(!from||from===to||!flight.animate)return;
   const area=hero.getBoundingClientRect(),a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
   const ax=a.left+a.width/2-area.left,ay=a.top+a.height/2-area.top,bx=b.left+b.width/2-area.left,by=b.top+b.height/2-area.top;
   const angle=Math.atan2(by-ay,bx-ax)*180/Math.PI,length=Math.hypot(bx-ax,by-ay);
   flightAnimation?.cancel();flight.style.left=ax+'px';flight.style.top=ay+'px';flight.style.width=length+'px';flight.style.transform='rotate('+angle+'deg)';
   flightAnimation=flight.animate([{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 30% 0 0)',offset:.55},{opacity:.8,clipPath:'inset(0 0 0 55%)',offset:.8},{opacity:0,clipPath:'inset(0 0 0 100%)'}],{duration:620,easing:'cubic-bezier(.3,.8,.25,1)'});
 }
 function openSpot(b,auto=false){
   if(index!==0||b.hidden||tourActive)return;
   const previous=activeSpot;stopAdvance();activeSpot=b;setPlaying(auto);
   const d=b.dataset;
   spotContent.title.textContent=d.spotTitle;
   spotContent.category.textContent=d.spotCategory;
   spotContent.description.textContent=d.spotCopy;
   spotContent.action.textContent=d.spotAction;
   spotContent.link.href=d.spotUrl;
   spotContent.icons.forEach(icon=>{icon.hidden=icon.dataset.spotIcon!==d.spotTone});
   info.dataset.tone=d.spotTone;
   spots.forEach(other=>other.setAttribute('aria-expanded',String(other===b)));
   spotPosition.textContent=(visibleSpots().indexOf(b)+1)+' / '+visibleSpots().length;
   info.hidden=false;positionInfo();
   if(previous!==b&&!reduce.matches){
     animateFlight(previous,b);cardAnimation?.cancel();
     cardAnimation=info.animate?.([{opacity:.15,transform:'translateY(6px) scale(.97)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:320,delay:125,easing:'ease-out'});
   }
   startAdvance();
 }
 function closeTour(restoreFocus=true){
   if(!tourActive)return;
   tourActive=false;tour.hidden=true;delete hero.dataset.tourMode;
   galleryParts.forEach(el=>{el.inert=false});
   tourOpen.setAttribute('aria-expanded','false');
   if(restoreFocus)tourOpen.focus({preventScroll:true});
   status.textContent=thumbs[index].dataset.homeLabel;
   positionSpots();
 }
 function openTour(){
   if(tourActive)return;
   ++request;closeSpot();tourActive=true;hero.dataset.tourMode='active';
   galleryParts.forEach(el=>{el.inert=true});tour.hidden=false;
   tourOpen.setAttribute('aria-expanded','true');tourClose.focus({preventScroll:true});
   status.textContent='360° stüdyo turu';
   if(!tourBooted){
     tourBooted=true;const script=document.createElement('script');script.src=scriptURL.href;
     script.addEventListener('error',()=>{
       tourBooted=false;hero.querySelector('#tour-loading').textContent='Panorama yüklenemedi.';
       hero.querySelector('[data-tour-fallback]').hidden=false;script.remove();
     });
     document.head.append(script);
   }
 }
 tourOpen.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();openTour()});
 tourClose.addEventListener('click',async()=>{
   const viewer=hero.querySelector('#tour-viewer');
   if(document.fullscreenElement===viewer)await document.exitFullscreen().catch(()=>{});
   if(viewer.classList.contains('tour-maximized'))hero.querySelector('#tour-fullscreen').click();
   closeTour();
 });
 // The mobile crop shows only a portion of the panorama. Hide a point only
 // if its real image position is outside that crop or overlaps the headline.
 function positionSpots(){
   if(tourActive)return;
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
   b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')openSpot(b,true)});
   b.addEventListener('click',e=>{
     if(activeSpot===b&&!playing){closeSpot();return}
     openSpot(b,false);if(e.detail===0)spotContent.link.focus({preventScroll:true})
   });
 });
 info.addEventListener('pointerenter',()=>{infoHover=true;stopAdvance()});
 info.addEventListener('pointerleave',()=>{infoHover=false;startAdvance()});
 info.addEventListener('focusin',()=>{infoFocus=true;stopAdvance()});
 info.addEventListener('focusout',e=>{if(!info.contains(e.relatedTarget)){infoFocus=false;startAdvance()}});
 toggle.addEventListener('click',()=>{setPlaying(!playing);startAdvance()});
 info.querySelector('[data-close-spot]').addEventListener('click',()=>{const current=activeSpot;closeSpot();current?.focus({preventScroll:true})});
 hero.addEventListener('keydown',e=>{
   if(e.key!=='Escape')return;
   if(tourActive&&!document.fullscreenElement&&!hero.querySelector('#tour-viewer').classList.contains('tour-maximized')){closeTour();return}
   if(!info.hidden){const current=activeSpot;closeSpot();current?.focus({preventScroll:true})}
 });
 document.addEventListener('pointerdown',e=>{if(!info.hidden&&!info.contains(e.target)&&!spots.some(b=>b.contains(e.target)))closeSpot()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAdvance();else startAdvance()});
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)closeSpot()},{threshold:0.05}).observe(hero);
 frames[0].addEventListener('load',positionSpots);
 window.addEventListener('resize',positionSpots);
 if(typeof ResizeObserver==='function')new ResizeObserver(positionSpots).observe(hero);
 positionSpots();
 document.fonts?.ready.then(positionSpots);
 async function select(next){
   if(!Number.isInteger(next))return;
   if(tourActive)closeTour(false);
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
