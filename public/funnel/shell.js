(() => {
 if(document.body.dataset.page==='cadastro-recebido'){
  let accepted=false;
  try{const t=Number(sessionStorage.getItem('miura:receipt'));sessionStorage.removeItem('miura:receipt');const age=Date.now()-t;accepted=t>0&&age>=0&&age<300000;}catch{}
  document.body.dataset.confirmedLead=accepted?'1':'0';
 }
 const trigger=document.querySelector('[data-menu-open]'),panel=document.querySelector('#f-navigation'),close=document.querySelector('[data-menu-close]');
 if(trigger&&panel&&close){
  const toggle=expanded=>{
   panel.hidden=!expanded;trigger.setAttribute('aria-expanded',String(expanded));trigger.setAttribute('aria-label',expanded?'Fechar menu':'Abrir menu');
   if(expanded)close.focus();else trigger.focus();
  };
  trigger.addEventListener('click',()=>toggle(panel.hidden));close.addEventListener('click',()=>toggle(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)toggle(false)});
  document.addEventListener('click',e=>{if(!panel.hidden&&!e.target.closest('.f-header'))toggle(false)});
  document.querySelector('.f-header').addEventListener('focusout',e=>{if(!panel.hidden&&e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget)) {panel.hidden=true;trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-label','Abrir menu')}});
 }
 const modal=document.getElementById('tiktok-opcoes');
 if(modal && typeof modal.showModal==='function'){
   for(const link of document.querySelectorAll('[data-tiktok]')){
     link.setAttribute('href','#tiktok-opcoes');link.removeAttribute('target');
     link.setAttribute('aria-controls',modal.id);link.setAttribute('aria-haspopup','dialog');
     link.addEventListener('click',e=>{e.preventDefault();if(!modal.open)modal.showModal();});
   }
   modal.querySelector('.ap-close').addEventListener('click',()=>modal.close());
   modal.addEventListener('click',e=>{if(e.target!==modal)return;const r=modal.getBoundingClientRect();
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();});
 }
 const market=document.querySelector('[data-market-destination]');
 if(market){
   const timer=setTimeout(()=>location.replace(market.href),1250);
   window.addEventListener('pagehide',()=>clearTimeout(timer),{once:true});
 }
 if(document.body.dataset.page==='servicos'){
  const front=new URLSearchParams(location.search).get('frente');
  if(['growth','studio','eventos'].includes(front))document.querySelector('[data-m27-front="'+front+'"]')?.click();
 }
})();
