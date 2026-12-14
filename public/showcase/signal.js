/* Miura — sinal óptico. One transparent canvas for the entire document. */
(() => {
  'use strict';
  function mount() {
    const host = document.getElementById('signal-field');
    if (!host || host.dataset.mounted) return;
    host.dataset.mounted = '1';
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d', {alpha:true});
    if (!ctx) return;
    host.appendChild(canvas);

    // phase, vertical shear, vertical offset, number of bundles, and RGB.
    const scenes = {
      inicio:        [.8, .02, .00, 6, '239,33,47'],
      'quem-somos': [1.7,-.14, .05, 5, '228,37,53'],
      diagnostico:  [2.8, .15,-.02, 6, '246,49,43'],
      servicos:     [3.7,-.07, .02, 6, '239,31,52'],
      resultados:   [4.4, .19,-.04, 6, '241,61,48'],
      metodo:       [5.9,-.17, .03, 5, '229,38,43'],
      avaliacoes:   [6.6, .08, .01, 5, '226,33,64'],
      'miura-minis':[7.4,-.12,-.03, 6, '245,37,71'],
      contato:      [8.1, .11, .05, 5, '229,24,47'],
      'cadastro-recebido':[2.2,-.14,.03,4,'220,38,55']
    };
    // Each fiber spans both edges and curves around the content, rather than
    // ending at the middle of the display. Values are height fractions.
    const bundles = [
      [.93,.48,.88,.13, .040, 1.00], [.81,.90,.14,.08,-.032,.64],
      [.05,.17,.66,.78, .045,.94], [.24,-.09,.58,.96,-.029,.60],
      [1.20,.72,.97,.36, .023,.67], [-.14,.09,.33,.40,-.035,.49]
    ];
    const [phase, shear, yOffset, count, red] = scenes[document.body.dataset.route]
      || (/^miura-minis\//.test(document.body.dataset.route || '') ? scenes['miura-minis'] : scenes.inicio);
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const fine = matchMedia('(pointer: fine)');
    const clamp = (n, a, b) => Math.max(a, Math.min(n, b));
    const color = a => 'rgba('+red+','+clamp(a,0,1)+')';
    const muted = () => preference.matches || ['paused','off'].includes(document.documentElement.dataset.motion);
    let width=0, height=0, ratio=1, t=0, raf=0, last=0, stamp=0;
    let px=0,py=0,tx=0,ty=0,scroll=0,push=0,destPush=0,oldY=window.scrollY;
    const gradient = new Map();
    function size() {
      const w = host.clientWidth, h = host.clientHeight;
      const d = Math.min(window.devicePixelRatio || 1, w < 700 ? 1.65 : 1.45);
      if (!w || !h) return false;
      if (w !== width || h !== height || d !== ratio) {
        width=w; height=h; ratio=d; canvas.width=Math.round(w*d); canvas.height=Math.round(h*d);
        ctx.setTransform(d,0,0,d,0,0); gradient.clear();
      }
      return true;
    }
    function ink(strength) {
      const key = strength.toFixed(3);
      if (!gradient.has(key)) {
        const g = ctx.createLinearGradient(0,0,width,0);
        for (const [at,alpha] of [[0,1],[.18,.76],[.44,.43],[.62,.53],[.84,.89],[1,1]]) g.addColorStop(at,color(alpha*strength));
        gradient.set(key,g);
      }
      return gradient.get(key);
    }
    function point(a,b,c,d,n) {
      const m=1-n; return m*m*m*a+3*m*m*n*b+3*m*n*n*c+n*n*n*d;
    }
    function render() {
      if (!size()) return;
      const small=width<680, amp=Math.min(height,800), move=muted()?0:1;
      ctx.clearRect(0,0,width,height);
      ctx.lineCap='round';
      const x0=-width*.18, x1=width*.21, x2=width*.74, x3=width*1.18;
      const span=small ? .7 : 1;
      for(let i=0;i<Math.min(count,small?5:6);i++){
        const v=bundles[i], p=phase+i*1.87;
        const waver=Math.sin(p+t*.16)*.018;
        const steer=scroll*.065+push*.035;
        const a = (v[0]+yOffset-shear*.6+Math.sin(p)*.025)*height;
        const b = (v[1]+yOffset-shear*.25+waver+steer)*height + (py*8+px*6)*move;
        const c = (v[2]+yOffset+shear*.25-waver-Math.sin(p+scroll*2)*.027+steer*.56)*height + (py*12-px*5)*move;
        const end=(v[3]+yOffset+shear*.6+Math.cos(p)*.025)*height;
        const strands=small?4:6;
        for(let j=0;j<strands;j++){
          const k=[0,-1,1,-2,2,3][j], power=v[5]*(j===0?.86:j<3?.42:.23);
          const space=amp*v[4]*span, drift=k*space;
          const ya=a+drift*.60, yb=b-drift*.36, yc=c+drift*1.21, yd=end+drift*.69;
          ctx.beginPath(); ctx.moveTo(x0,ya); ctx.bezierCurveTo(x1,yb,x2,yc,x3,yd);
          if(j===0){
            ctx.strokeStyle=ink(power*.11); ctx.lineWidth=small?5:7; ctx.stroke();
          }
          ctx.strokeStyle=ink(power); ctx.lineWidth=j===0?(small?1.05:1.22):.68; ctx.stroke();
          if(j!==0) continue;
          // Segments follow the cubic precisely. No particles flying over text.
          let pos=(p*.23 + (i%2 ? -.022:.027)*t + scroll*.04) % 1;
          if (pos<0) pos+=1;
          const dir=i%2?-1:1, extent=small?.065:.083;
          for(let n=0;n<9;n++){
            const u=pos-dir*extent*(9-n)/9, z=pos-dir*extent*(8-n)/9;
            if(u<0 || z<0 || u>1 || z>1) continue;
            const ux=point(x0,x1,x2,x3,u), uy=point(ya,yb,yc,yd,u), zx=point(x0,x1,x2,x3,z), zy=point(ya,yb,yc,yd,z);
            const bright=(n+1)/9, edge=.6+.4*Math.abs(u-.5)*2;
            ctx.beginPath();ctx.moveTo(ux,uy);ctx.lineTo(zx,zy);
            ctx.lineWidth=small?1.35:1.75;
            ctx.strokeStyle='rgba(255,96,101,'+(bright*bright*v[5]*edge*.8)+')';ctx.stroke();
          }
        }
      }
      host.dataset.rendered='1';
    }
    function tick(now) {
      raf=0;
      if(document.hidden || muted()) return;
      if(!last || now-last>=30) {
        const dt=last?Math.min((now-last)/1000,.07):.032; last=now;t+=dt;
        const ease=1-Math.exp(-dt*4.4); px+=(tx-px)*ease; py+=(ty-py)*ease;
        const pos=clamp(window.scrollY/Math.max(1,document.documentElement.scrollHeight-height),0,1);
        scroll+=(pos-scroll)*ease; push+=(destPush-push)*ease;
        if(now-stamp>100) destPush*=Math.exp(-dt*4);
        render();
      }
      raf=requestAnimationFrame(tick);
    }
    function sync() {
      if(raf) cancelAnimationFrame(raf); raf=0; last=0;
      if(document.hidden) return;
      if(muted()){px=py=tx=ty=push=destPush=0; scroll=0; t=0; render(); return;}
      render(); raf=requestAnimationFrame(tick);
    }
    window.addEventListener('scroll',()=>{
      const y=window.scrollY, diff=y-oldY; oldY=y; if(muted())return;
      destPush=clamp(destPush+diff/Math.max(height,400)*2,-1,1);stamp=performance.now();
    },{passive:true});
    window.addEventListener('pointermove', e=>{
      if(muted()||!fine.matches) return;
      tx=clamp(2*e.clientX/(width||1)-1,-1,1); ty=clamp(2*e.clientY/(height||1)-1,-1,1);
    },{passive:true});
    document.addEventListener('pointerleave',()=>{tx=ty=0;});
    if('ResizeObserver' in window)new ResizeObserver(()=>{if(muted() || !raf) sync();}).observe(host);
    else window.addEventListener('resize',sync,{passive:true});
    new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
    if(preference.addEventListener) preference.addEventListener('change',sync);
    else preference.addListener(sync);
    document.addEventListener('visibilitychange',sync);
    window.addEventListener('pageshow',sync);
    sync();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true}); else mount();
})();
