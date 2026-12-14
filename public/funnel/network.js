/* A single motion preference controls every ornament in the funnel. */
(() => {
  const root = document.documentElement, key = 'miura-motion';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const switches = document.querySelectorAll('[data-motion-toggle]');
  let pref = 'auto';
  try { if(localStorage.getItem(key)==='paused') pref='paused'; } catch {}
  function sync() {
    const paused = reduce.matches || pref === 'paused';
    root.dataset.motion = paused ? 'paused' : 'auto';
    const label = reduce.matches ? 'Movimento reduzido pelo sistema' : paused ? 'Ativar animações' : 'Pausar animações';
    for (const el of switches) {
      (el.querySelector('[data-motion-label]') || el).textContent = label;
      el.setAttribute('aria-pressed', String(paused)); el.setAttribute('aria-label',label);
      el.disabled=reduce.matches;
    }
    window.dispatchEvent(new CustomEvent('miura:motion',{detail:{paused}}));
  }
  for (const el of switches) el.addEventListener('click',()=>{
    if(reduce.matches) return;
    pref = pref==='paused'?'auto':'paused';
    try { localStorage.setItem(key,pref); } catch {}
    sync();
  });
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null){pref=e.newValue==='paused'?'paused':'auto';sync();}});
  if(reduce.addEventListener) reduce.addEventListener('change',sync); else reduce.addListener(sync);
  sync();
})();
