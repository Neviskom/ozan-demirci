(() => {
  'use strict';
  const hero = document.querySelector('[data-home-carousel]');
  if (!hero) return;
  const frames = [...hero.querySelectorAll('[data-home-frame]')];
  const thumbs = [...document.querySelectorAll('[data-home-thumb]')];
  const rail = document.querySelector('.home-thumb-track');
  const caption = document.querySelector('[data-home-view-label]');
  const pause = document.querySelector('[data-home-pause]');
  if (!frames.length || !thumbs.length || !rail || !caption || !pause) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, timer = 0, request = 0, autoplay = !motion.matches, visible = false;
  function syncPause() {
    pause.textContent = autoplay ? 'Ⅱ' : '▶';
    pause.setAttribute('aria-label', autoplay ? 'Otomatik geçişi duraklat' : 'Otomatik geçişi başlat');
  }
  function schedule() {
    clearTimeout(timer);
    if (autoplay && visible && !document.hidden) timer = setTimeout(() => select((index + 1) % frames.length), 9000);
  }
  function stop() { autoplay=false; syncPause(); clearTimeout(timer); }
  async function select(next, manual = false) {
    if (!Number.isInteger(next)) return;
    if (manual) stop();
    next=(next+frames.length)%frames.length;
    const currentRequest=++request;
    const frame=frames[next];
    try { if (frame.decode) await frame.decode(); }
    catch { schedule(); return; }
    if (currentRequest!==request) return;
    index=next;
    frames.forEach((f,i)=>f.classList.toggle('is-active',i===index));
    thumbs.forEach((t,i)=>{
      t.classList.toggle('is-active',i===index);
      t.setAttribute('aria-pressed',String(i===index));
    });
    caption.textContent=thumbs[index].dataset.homeLabel;
    if (manual && rail.scrollWidth>rail.clientWidth+1) {
      const rect=thumbs[index].getBoundingClientRect(), track=rail.getBoundingClientRect();
      if (rect.left<track.left || rect.right>track.right) rail.scrollBy({left:rect.left-track.left-(rail.clientWidth-rect.width)/2,behavior:motion.matches?'instant':'smooth'});
    }
    schedule();
  }
  thumbs.forEach((t,i)=>t.addEventListener('click',()=>select(i,true)));
  document.querySelectorAll('[data-home-step]').forEach(el=>el.addEventListener('click',()=>select(index+Number(el.dataset.homeStep),true)));
  rail.addEventListener('keydown',e=>{
    if (e.key!=='ArrowLeft'&&e.key!=='ArrowRight') return;
    e.preventDefault();
    const i=(index+(e.key==='ArrowRight'?1:-1)+frames.length)%frames.length;
    select(i,true);
    thumbs[i].focus({preventScroll:true});
  });
  pause.addEventListener('click',()=>{autoplay=!autoplay;syncPause();schedule();});
  document.addEventListener('visibilitychange',schedule);
  motion.addEventListener?.('change',e=>{if(e.matches)stop();});
  document.querySelector('.home-thumb-row')?.addEventListener('focusin',e=>{if(e.target!==pause)stop();});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{
      visible=entries[0].isIntersecting;
      schedule();
    },{threshold:.2}).observe(hero);
  } else { visible=true; schedule(); }
  syncPause();
})();
