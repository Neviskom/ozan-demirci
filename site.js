(() => {
  'use strict';
  const nav = document.querySelector('#primary-nav');
  const toggle = document.querySelector('#mobile-toggle');
  const triggers = Array.from(document.querySelectorAll('.nav-trigger'));
  function closeMenus(except) {
    triggers.forEach(btn => {
      if(btn===except) return;
      btn.setAttribute('aria-expanded','false');
      const panel=document.getElementById(btn.getAttribute('aria-controls'));
      if(panel)panel.hidden=true;
    });
  }
  function setNav(open) {
    if(!nav||!toggle)return;
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Menüyü kapat':'Menüyü aç');
    nav.classList.toggle('mobile-open',open);
    if(!open)closeMenus();
  }
  toggle?.addEventListener('click',()=>setNav(toggle.getAttribute('aria-expanded')!=='true'));
  triggers.forEach(btn=>{
    btn.addEventListener('click',()=>{
      const isOpen=btn.getAttribute('aria-expanded')==='true';
      closeMenus(btn);
      const panel=document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded',String(!isOpen));
      if(panel)panel.hidden=isOpen;
    });
  });
  document.addEventListener('click',event=>{
    if(!event.target.closest('.site-header')){closeMenus();setNav(false);}
  });
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape')return;
    const open=triggers.find(t=>t.getAttribute('aria-expanded')==='true');
    if(open){closeMenus();open.focus();}
    else if(toggle?.getAttribute('aria-expanded')==='true'){setNav(false);toggle.focus();}
  });
  nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setNav(false)));
  window.matchMedia('(min-width: 1001px)').addEventListener?.('change',()=>setNav(false));
})();
