(()=>{const fig=document.querySelector('.mini-showcase'),wire=fig?.querySelector('#mini-wire-panel'),photo=fig?.querySelector('#mini-photo-panel');if(!wire||!photo)return;
const renderName=fig.querySelector('[data-atelier-name]').textContent,renderInfo=fig.querySelector('[data-atelier-info]').textContent;
const buttons=Array.from(fig.querySelectorAll('[data-view]'));for(const button of buttons)button.addEventListener('click',()=>{
const isPhoto=button.dataset.view==='foto';wire.hidden=isPhoto;photo.hidden=!isPhoto;
for(const btn of buttons)btn.setAttribute('aria-pressed',String(btn===button));
fig.querySelector('[data-atelier-name]').textContent=isPhoto?'MINI GT · Kenmeri 702':renderName;fig.querySelector('[data-atelier-info]').textContent=isPhoto?'ACERVO / 1:64':renderInfo;
});fig.classList.add('atelier-ready')})();
