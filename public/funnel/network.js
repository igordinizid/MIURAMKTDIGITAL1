/* Original procedural artwork for MIURA: light traveling on a braided torus. */
(() => {
  'use strict';
  const start = () => {
    const root = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const toggle = Array.from(document.querySelectorAll('[data-motion-toggle]'));
    const networks = [];
    const key = 'miura-motion';
    const tau = Math.PI * 2;
    let pref = 'auto';
    try { if (localStorage.getItem(key) === 'paused') pref = 'paused'; } catch (_) {}
    let paused = false, raf = 0, t = 0, last = 0, aim = 0, scroll = 0;
    const animate = () => !paused && !document.hidden;
    const getScroll = () => Math.min(4, Math.max(0, window.scrollY || 0) / Math.max(450, window.innerHeight));
    const colors = ['#421e27','#5c202c','#832733','#a93540','#c9494b','#e25c59','#fb7670','#ffa194'];
    const silver = ['#382c30','#4c3639','#65474a','#806063','#997877','#b59191','#d0a9aa','#ebccd0'];

    function updatePreference() {
      paused = reduce.matches || pref === 'paused';
      root.dataset.motion = paused ? 'paused' : 'auto';
      toggle.forEach(el => {
        const label = reduce.matches ? 'Movimento reduzido pelo sistema' : (paused ? 'Ativar animações' : 'Pausar animações');
        const inner = el.querySelector('[data-motion-label]');
        if (inner) inner.textContent = label;
        else if (!el.childElementCount) el.textContent = label;
        el.setAttribute('aria-label', label);
        el.setAttribute('title', label);
        el.setAttribute('aria-pressed', String(paused));
        if (el.tagName === 'BUTTON') el.disabled = reduce.matches;
      });
      window.dispatchEvent(new CustomEvent('miura:motion', {detail:{paused}}));
      if (raf) cancelAnimationFrame(raf);
      raf = 0; last = 0; aim = getScroll(); scroll = paused ? 0 : aim;
      networks.forEach(n=>{if (n.visible) paint(n)}); schedule();
    }
    function schedule() {
      if (!raf && animate() && networks.some(n => n.visible)) raf = requestAnimationFrame(frame);
    }
    function frame(now) {
      raf = 0;
      if (!animate() || !networks.some(n => n.visible)) { last=0; return; }
      const dt = last ? Math.min((now-last)/1000,.12) : 1/30;
      if (!last || now-last >= 1000/30-1) {
        last=now; t+=dt; scroll += (aim-scroll)*(1-Math.exp(-dt*6));
        for (const n of networks) if (n.visible) paint(n);
      }
      schedule();
    }
    function measure(n) {
      const rect=n.host.getBoundingClientRect();
      if (!(rect.width>0 && rect.height>0)) return;
      n.w=rect.width; n.h=rect.height;
      const ratio=Math.min(window.devicePixelRatio || 1, n.hero ? 1.65 : 1.2);
      n.canvas.width=Math.max(1,Math.round(n.w*ratio)); n.canvas.height=Math.max(1,Math.round(n.h*ratio));
      n.ctx.setTransform(n.canvas.width/n.w,0,0,n.canvas.height/n.h,0,0);
      if (n.visible) paint(n);
    }
    function paint(n) {
      if (!n.w || !n.h) return;
      const {ctx,w,h}=n;
      ctx.clearRect(0,0,w,h);
      if (n.hero) { weave(n); } else { sweep(n); }
    }
    // The base shape and its filaments are geometry, not charts or customer data.
    function weave(n) {
      const {ctx,w,h}=n;
      const small = w < 480;
      const scale = Math.min(w*.36,h*(small ? .397 : .383));
      const cx = w*.515, cy = h*.51;
      const rx = .76+.055*Math.sin(t*.17)+.12*Math.min(1,scroll);
      const rz = -.48+.035*Math.sin(t*.21)+.11*Math.min(1,scroll);
      const sx=Math.sin(rx), kx=Math.cos(rx), sz=Math.sin(rz), kz=Math.cos(rz);
      const T=t*.16;
      function project(u,v) {
        const turn=v+2*u;
        const rad=.905+.064*Math.sin(3*u+T*.45)+(.29+.035*Math.sin(u+.6))*Math.cos(turn);
        const x=rad*Math.cos(u), y=rad*Math.sin(u);
        const z=.36*Math.sin(turn)+.19*Math.sin(2*u-T*.45+.3);
        const Y=y*kx-z*sx,Z=y*sx+z*kx, persp=1+.07*Z;
        return [cx+(x*kz-Y*sz)*scale*persp, cy+(x*sz+Y*kz)*scale*persp, Z];
      }
      const steps=small?74:100, strands=small?40:60;
      // Paint short arcs in depth order so the front ribbon reads as a surface.
      const buckets = Array.from({length:16},()=>[]);
      for(let i=0;i<strands;i++){
        const v=i/strands*tau+T;
        let prev=project(0,v);
        for(let j=1;j<=steps;j++){
          const u=tau*j/steps, next=project(u,v);
          const light=Math.min(7,Math.max(0,Math.round((prev[2]+next[2]) * 1.9 + 3.3 + Math.cos(u-.4)*.65 + (i%9===0?.65:0))));
          buckets[light*2+Number(i%11===0)].push(prev[0],prev[1],next[0],next[1]);
          prev=next;
        }
      }
      ctx.lineCap='round';
      for(let i=0;i<buckets.length;i++){
        const arr=buckets[i], b=i>>1;ctx.strokeStyle=(i%2?silver:colors)[b];ctx.lineWidth=(small?.64:.84)+(b/7)*.26;
        ctx.beginPath();
        for(let j=0;j<arr.length;j+=4){ctx.moveTo(arr[j],arr[j+1]);ctx.lineTo(arr[j+2],arr[j+3]);}
        ctx.stroke();
      }
      // A few traveling points follow exactly the same surface as the filaments.
      for(let k=0;k<7;k++){
        const [x,y,d] = project(k*2.137 + t*(k%2?.105:.14) + scroll*.32,(k*9%strands)/strands*tau+T);
        if(d<-.12)continue;
        ctx.fillStyle='#e97f6855';ctx.beginPath();ctx.arc(x,y,3.7,0,tau);ctx.fill();
        ctx.fillStyle='#ffd0af';ctx.beginPath();ctx.arc(x,y,1.1,0,tau);ctx.fill();
      }
    }
    function sweep(n) {
      const {ctx,w,h}=n, ratio=w<680?.64:1;
      const y0=h*.28;
      for(let j=0;j<16;j++){
        const offset=(j-7)*4*ratio;
        const phase=t*.15+j*.07+scroll*.5;
        const y=x=>y0+.25*h*Math.sin((x/w)*3.3-.6+scroll*.2)+Math.sin(phase+x/w*6)*13*ratio+offset*(.4+Math.pow(Math.sin(x/w*3.6+.24),2));
        ctx.beginPath();ctx.strokeStyle=j%5===0?'rgba(182,94,88,.32)':'rgba(161,45,44,.24)';ctx.lineWidth=j%5===0?1.05:.85;
        for(let k=0;k<=50;k++){const x=w*k/50;if(k===0)ctx.moveTo(x,y(x));else ctx.lineTo(x,y(x));}ctx.stroke();
        if(j%4===0){const x=w*((t*.035+j*.237)%1);ctx.beginPath();ctx.fillStyle='#e98e7970';ctx.arc(x,y(x),1.35,0,tau);ctx.fill();}
      }
    }
    for (const host of document.querySelectorAll('[data-network]')) {
      if (host.hasAttribute('data-network-ready')) continue;
      const canvas=document.createElement('canvas');canvas.className='miura-network';canvas.setAttribute('aria-hidden','true');
      let ctx;try {ctx=canvas.getContext('2d');}catch(_){}
      if (!ctx) continue;
      host.prepend(canvas);
      const n={host,canvas,ctx,hero:host.dataset.network==='hero',w:0,h:0,visible:true};networks.push(n);
      host.setAttribute('data-network-ready',''); measure(n);
    }
    if('ResizeObserver' in window) {
      const resize=new ResizeObserver(entries=>{for(const e of entries){const n=networks.find(a=>a.host===e.target);if(n)measure(n);}});networks.forEach(n=>resize.observe(n.host));
    }else window.addEventListener('resize',()=>networks.forEach(measure),{passive:true});
    if('IntersectionObserver' in window) {
      const observer=new IntersectionObserver(entries=>{
        for(const e of entries){const n=networks.find(a=>a.host===e.target);if(!n)continue;n.visible=e.isIntersecting;if(n.visible && paused)paint(n);}
        schedule();
      },{rootMargin:'80px'});networks.forEach(n=>observer.observe(n.host));
    }
    window.addEventListener('scroll',()=>{aim=getScroll();},{passive:true});
    document.addEventListener('visibilitychange',()=>{last=0;schedule()});
    window.addEventListener('storage',e=>{if(e.key===key||e.key===null){pref=e.newValue==='paused'?'paused':'auto';updatePreference();}});
    toggle.forEach(el=>el.addEventListener('click',()=>{
      if(reduce.matches)return;
      pref=pref==='paused'?'auto':'paused';try{localStorage.setItem(key,pref);}catch(_){}
      updatePreference();
    }));
    if(reduce.addEventListener)reduce.addEventListener('change',updatePreference);else if(reduce.addListener)reduce.addListener(updatePreference);
    updatePreference();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
